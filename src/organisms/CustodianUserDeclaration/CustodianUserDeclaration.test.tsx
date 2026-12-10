import downloadCustodianDeclarationSignature from "@/app/actions/declarations/downloadCustodianDeclarationSignature";
import getCustodianRegistryDeclaration from "@/app/actions/declarations/getCustodianRegistryDeclaration";
import { useFeatures } from "@/components/FeatureProvider";
import {
  mockedCustodianRegistryDeclaration,
  mockedDeclarationSignature,
  mockedDeclarationVersion,
} from "@/mocks/data/declarations";
import {
  CustodianRegistryDeclaration,
  DeclarationSignatureMethod,
  DeclarationStatus,
  DeclarationType,
} from "@/services/declarations/types";
import { downloadBlob } from "@/utils/file";
import {
  commonAccessibilityTests,
  render,
  screen,
  waitFor,
} from "@/utils/testUtils";
import CustodianUserDeclaration from "./CustodianUserDeclaration";

jest.mock("@/app/actions/declarations/getCustodianRegistryDeclaration");
jest.mock("@/app/actions/declarations/downloadCustodianDeclarationSignature");
jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));
jest.mock("@/utils/file", () => ({
  ...jest.requireActual("@/utils/file"),
  downloadBlob: jest.fn(),
}));

// jest.setup mocks next/navigation without notFound.
const notFound = jest.fn();
jest.requireMock("next/navigation").notFound = notFound;

const CUSTODIAN_ID = 1;
const REGISTRY_ID = 9;

const SIGNED_VERSION = mockedDeclarationVersion({
  type: DeclarationType.EMBEDDED,
  body: "Version one text.\nSecond line.",
});

const renderDeclaration = (
  declaration: Partial<CustodianRegistryDeclaration>,
  enabled = true
) => {
  (useFeatures as jest.Mock).mockReturnValue({
    isUserDeclarationsEnabled: enabled,
  });
  (getCustodianRegistryDeclaration as jest.Mock).mockResolvedValue({
    data: mockedCustodianRegistryDeclaration(declaration),
  });

  return render(<CustodianUserDeclaration registryId={REGISTRY_ID} />);
};

describe("<CustodianUserDeclaration />", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("is not available when the feature flag is off", () => {
    renderDeclaration({}, false);

    expect(notFound).toHaveBeenCalled();
  });

  it("warns when the signature record fails its integrity check", async () => {
    renderDeclaration({ seal_valid: false });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /failed its integrity check/
    );
  });

  it("doesn't warn when the signature record is intact", async () => {
    renderDeclaration({ seal_valid: true });

    await screen.findByText("Signed 12 March 2026");

    expect(
      screen.queryByText(/failed its integrity check/)
    ).not.toBeInTheDocument();
  });

  it("says when the user hasn't signed", async () => {
    renderDeclaration({
      status: DeclarationStatus.NOT_SIGNED,
      signature: null,
      seal_valid: null,
    });

    expect(
      await screen.findByText(
        "The user has not yet signed the User declaration"
      )
    ).toBeInTheDocument();
  });

  it("says when the user's signature has expired", async () => {
    renderDeclaration({
      status: DeclarationStatus.EXPIRED,
      signature: mockedDeclarationSignature({
        status: DeclarationStatus.EXPIRED,
        signed_at: "2024-01-05T10:00:00.000000Z",
        expires_at: "2025-01-05T10:00:00.000000Z",
      }),
    });

    expect(
      await screen.findByText(/User declaration expired on 5 January 2025/)
    ).toBeInTheDocument();
  });

  it("shows the version the user signed with when it was signed and expires", async () => {
    renderDeclaration({
      declaration: mockedDeclarationVersion({ body: "A newer version." }),
      signature: mockedDeclarationSignature({
        version: SIGNED_VERSION,
        signed_at: "2026-03-12T10:00:00.000000Z",
        expires_at: "2028-03-12T10:00:00.000000Z",
      }),
    });

    expect(
      await screen.findByLabelText("Signed User declaration text")
    ).toHaveTextContent("Version one text. Second line.");
    expect(screen.queryByText("A newer version.")).not.toBeInTheDocument();
    expect(screen.getByText("Signed 12 March 2026")).toBeInTheDocument();
    expect(screen.getByText("Expires 12 March 2028")).toBeInTheDocument();
  });

  it("lets the custodian download a signed PDF", async () => {
    const blob = new Blob(["scan"]);
    (downloadCustodianDeclarationSignature as jest.Mock).mockResolvedValue({
      blob,
      fileName: "scan.pdf",
    });

    const { user } = renderDeclaration({
      declaration: mockedDeclarationVersion({
        type: DeclarationType.PDF,
        body: null,
      }),
      signature: mockedDeclarationSignature({
        id: 61,
        method: DeclarationSignatureMethod.UPLOAD,
        signed_name: null,
        version: mockedDeclarationVersion({
          type: DeclarationType.PDF,
          body: null,
        }),
        file: { id: 3, name: "scan.pdf" },
        expires_at: null,
      }),
    });

    await user.click(
      await screen.findByRole("button", {
        name: "Download the signed User declaration",
      })
    );

    expect(screen.getByText("Does not expire")).toBeInTheDocument();
    await waitFor(() => {
      expect(downloadCustodianDeclarationSignature).toHaveBeenCalledWith(
        CUSTODIAN_ID,
        61
      );
      expect(downloadBlob).toHaveBeenCalledWith(blob, "scan.pdf");
    });
  });

  it("lets the custodian download the certificate of a typed signature alongside the text", async () => {
    const blob = new Blob(["%PDF"]);
    (downloadCustodianDeclarationSignature as jest.Mock).mockResolvedValue({
      blob,
      fileName: "user-declaration-certificate-62.pdf",
    });

    const { user } = renderDeclaration({
      declaration: SIGNED_VERSION,
      signature: mockedDeclarationSignature({
        id: 62,
        method: DeclarationSignatureMethod.TYPED,
        signed_name: "Jane Doe",
        version: SIGNED_VERSION,
        file: null,
      }),
    });

    expect(
      await screen.findByLabelText("Signed User declaration text")
    ).toHaveTextContent("Version one text. Second line.");
    await user.click(
      screen.getByRole("button", {
        name: "Download the signed User declaration",
      })
    );

    await waitFor(() => {
      expect(downloadCustodianDeclarationSignature).toHaveBeenCalledWith(
        CUSTODIAN_ID,
        62
      );
      expect(downloadBlob).toHaveBeenCalledWith(
        blob,
        "user-declaration-certificate-62.pdf"
      );
    });
  });

  it("has no accessibility violations", async () => {
    const rendered = renderDeclaration({});

    await screen.findByText("Signed 12 March 2026");

    await commonAccessibilityTests(rendered);
  });
});
