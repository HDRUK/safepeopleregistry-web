import getCustodianDeclaration from "@/app/actions/declarations/getCustodianDeclaration";
import putCustodianDeclaration from "@/app/actions/declarations/putCustodianDeclaration";
import getFile from "@/app/actions/files/getFile";
import postFile from "@/app/actions/files/postFile";
import { useFeatures } from "@/components/FeatureProvider";
import { FileStatus } from "@/consts/files";
import useIsCustodianAdmin from "@/hooks/useIsCustodianAdmin";
import {
  mockedCustodianDeclaration,
  mockedDeclarationVersion,
} from "@/mocks/data/declarations";
import { mockedFile } from "@/mocks/data/file";
import {
  CustodianDeclaration,
  DeclarationType,
} from "@/services/declarations/types";
import {
  act,
  commonAccessibilityTests,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@/utils/testUtils";
import UserDeclarationsConfig from "./UserDeclarationsConfig";

jest.mock("@/app/actions/declarations/getCustodianDeclaration");
jest.mock("@/app/actions/declarations/putCustodianDeclaration");
jest.mock("@/app/actions/declarations/downloadDeclaration");
jest.mock("@/app/actions/files/postFile");
jest.mock("@/app/actions/files/getFile");
jest.mock("@/hooks/useIsCustodianAdmin");
jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

// jest.setup mocks next/navigation without notFound.
const notFound = jest.fn();
jest.requireMock("next/navigation").notFound = notFound;

const CUSTODIAN_ID = 1;

const PDF_DECLARATION = mockedCustodianDeclaration({
  validity_months: null,
  current_version: mockedDeclarationVersion({
    type: DeclarationType.PDF,
    body: null,
    file: { id: 44, name: "our-declaration.pdf" },
    created_at: "2026-01-10T09:00:00.000000Z",
  }),
});

const renderConfig = ({
  declaration = null as CustodianDeclaration | null,
  isAdmin = true,
  enabled = true,
} = {}) => {
  (useFeatures as jest.Mock).mockReturnValue({
    isUserDeclarationsEnabled: enabled,
  });
  (useIsCustodianAdmin as jest.Mock).mockReturnValue(isAdmin);
  (getCustodianDeclaration as jest.Mock).mockResolvedValue({
    data: declaration,
  });
  (putCustodianDeclaration as jest.Mock).mockResolvedValue({
    data: declaration,
  });

  return render(<UserDeclarationsConfig />);
};

const savedPayload = () =>
  (putCustodianDeclaration as jest.Mock).mock.calls[0][1];

describe("<UserDeclarationsConfig />", () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it("leaves the Guidance panel to the Configuration page", async () => {
    renderConfig();

    await screen.findByRole("heading", { name: "User declarations" });
    expect(
      screen.queryByRole("heading", { name: "Guidance" })
    ).not.toBeInTheDocument();
  });

  it("is not available when the feature flag is off", () => {
    renderConfig({ enabled: false });

    expect(notFound).toHaveBeenCalled();
  });

  it("won't save an embedded declaration without its text", async () => {
    const { user } = renderConfig();

    await user.click(await screen.findByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Enter your User declaration before saving")
    ).toBeInTheDocument();
    expect(putCustodianDeclaration).not.toHaveBeenCalled();
  });

  it("won't save a PDF declaration until a PDF is uploaded", async () => {
    const { user } = renderConfig();

    await user.click(
      await screen.findByRole("radio", {
        name: "PDF signature (requires user to download and scan)",
      })
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Upload a PDF declaration before saving")
    ).toBeInTheDocument();
    expect(putCustodianDeclaration).not.toHaveBeenCalled();
  });

  it("won't save a PDF that is still being virus scanned", async () => {
    const pendingFile = mockedFile({
      id: 72,
      name: "scanning.pdf",
      status: FileStatus.PENDING,
    });
    (postFile as jest.Mock).mockResolvedValue({ data: pendingFile });
    (getFile as jest.Mock).mockResolvedValue({ data: pendingFile });

    const { user } = renderConfig();

    await user.click(
      await screen.findByRole("radio", {
        name: "PDF signature (requires user to download and scan)",
      })
    );
    fireEvent.change(screen.getByLabelText("File input"), {
      target: {
        files: [
          new window.File(["pdf"], "scanning.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });
    await user.click(await screen.findByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Upload a PDF declaration before saving")
    ).toBeInTheDocument();
    expect(putCustodianDeclaration).not.toHaveBeenCalled();
  });

  it("won't re-save the old PDF while its replacement is still being virus scanned", async () => {
    const pendingFile = mockedFile({
      id: 73,
      name: "replacement.pdf",
      status: FileStatus.PENDING,
    });
    (postFile as jest.Mock).mockResolvedValue({ data: pendingFile });
    (getFile as jest.Mock).mockResolvedValue({ data: pendingFile });

    const { user } = renderConfig({ declaration: PDF_DECLARATION });
    await screen.findByRole("button", { name: "our-declaration.pdf" });

    fireEvent.change(screen.getByLabelText("File input"), {
      target: {
        files: [
          new window.File(["pdf"], "replacement.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });
    await user.click(await screen.findByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Upload a PDF declaration before saving")
    ).toBeInTheDocument();
    expect(putCustodianDeclaration).not.toHaveBeenCalled();
  });

  it("keeps the saved PDF if its replacement fails the virus scan", async () => {
    jest.useFakeTimers({ advanceTimers: true });
    const pendingFile = mockedFile({
      id: 74,
      name: "infected.pdf",
      status: FileStatus.PENDING,
    });
    (postFile as jest.Mock).mockResolvedValue({ data: pendingFile });
    (getFile as jest.Mock)
      .mockResolvedValueOnce({ data: pendingFile })
      .mockResolvedValue({
        data: { ...pendingFile, status: FileStatus.FAILED },
      });

    const { user } = renderConfig({ declaration: PDF_DECLARATION });
    await screen.findByRole("button", { name: "our-declaration.pdf" });

    fireEvent.change(screen.getByLabelText("File input"), {
      target: {
        files: [
          new window.File(["pdf"], "infected.pdf", { type: "application/pdf" }),
        ],
      },
    });
    await waitFor(() => expect(postFile).toHaveBeenCalled());
    await user.click(await screen.findByRole("button", { name: "Close" }));
    await act(() => jest.advanceTimersByTimeAsync(2000));
    await waitFor(() =>
      expect(getFile).toHaveBeenLastCalledWith(74, expect.anything())
    );

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(savedPayload()).toEqual(
        expect.objectContaining({ type: DeclarationType.PDF, file_id: 44 })
      );
    });
  });

  it("can't be changed by a Custodian user who isn't an admin", async () => {
    renderConfig({
      isAdmin: false,
      declaration: mockedCustodianDeclaration(),
    });

    expect(
      await screen.findByRole("radio", {
        name: "Embedded with digital signature",
      })
    ).toBeDisabled();
    expect(
      screen.getByRole("textbox", { name: "User declaration" })
    ).toBeDisabled();
    expect(
      screen.getByRole("checkbox", {
        name: "Add manual check to ensure this is part of your user validation",
      })
    ).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: "Save" })
    ).not.toBeInTheDocument();
  });

  it("loads and saves an embedded declaration", async () => {
    const { user } = renderConfig({
      declaration: mockedCustodianDeclaration({
        validity_months: 24,
        requires_manual_check: false,
        current_version: mockedDeclarationVersion({
          type: DeclarationType.EMBEDDED,
          body: "Existing text",
        }),
      }),
    });

    const textbox = await screen.findByRole("textbox", {
      name: "User declaration",
    });
    await waitFor(() => expect(textbox).toHaveValue("Existing text"));
    expect(
      screen.getByText("Copy and paste your User declaration in the box above")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", {
        name: "Length of validity before requiring user to sign again",
      })
    ).toHaveTextContent("2 years");

    await user.clear(textbox);
    await user.type(textbox, "New text");
    await user.click(
      screen.getByRole("combobox", {
        name: "Length of validity before requiring user to sign again",
      })
    );
    await user.click(
      await screen.findByRole("option", { name: "Indefinite (no expiry)" })
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: "Add manual check to ensure this is part of your user validation",
      })
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(putCustodianDeclaration).toHaveBeenCalledWith(
        CUSTODIAN_ID,
        {
          type: DeclarationType.EMBEDDED,
          body: "New text",
          validity_months: null,
          requires_manual_check: true,
        },
        expect.anything()
      );
    });
    expect(
      await screen.findByText("User declaration settings saved")
    ).toBeInTheDocument();
  });

  it("shows the current PDF and keeps it when saving", async () => {
    const { user } = renderConfig({ declaration: PDF_DECLARATION });

    expect(
      await screen.findByRole("button", { name: "our-declaration.pdf" })
    ).toBeInTheDocument();
    expect(screen.getByText("Last uploaded: 10 Jan 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(savedPayload()).toEqual({
        type: DeclarationType.PDF,
        file_id: 44,
        validity_months: null,
        requires_manual_check: false,
      });
    });
  });

  it("saves a newly uploaded PDF once it has passed its virus scan", async () => {
    jest.useFakeTimers({ advanceTimers: true });

    const pendingFile = mockedFile({
      id: 71,
      name: "new-declaration.pdf",
      status: FileStatus.PENDING,
    });
    (postFile as jest.Mock).mockResolvedValue({ data: pendingFile });
    (getFile as jest.Mock)
      .mockResolvedValueOnce({ data: pendingFile })
      .mockResolvedValue({
        data: { ...pendingFile, status: FileStatus.PROCESSED },
      });

    const { user } = renderConfig({ declaration: PDF_DECLARATION });

    await screen.findByRole("button", { name: "our-declaration.pdf" });

    fireEvent.change(screen.getByLabelText("File input"), {
      target: {
        files: [
          new window.File(["pdf"], "new-declaration.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });

    await waitFor(() => expect(postFile).toHaveBeenCalled());

    const formData = (postFile as jest.Mock).mock.calls[0][0] as FormData;
    expect(formData.get("file_type")).toBe("custodian_declaration");
    expect(formData.get("custodian_id")).toBe(`${CUSTODIAN_ID}`);

    // Dismiss the upload's own success alert.
    await user.click(await screen.findByRole("button", { name: "Close" }));

    await act(() => jest.advanceTimersByTimeAsync(2000));
    await screen.findByText("new-declaration.pdf");

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(savedPayload()).toEqual(
        expect.objectContaining({ type: DeclarationType.PDF, file_id: 71 })
      );
    });
  });

  it("has no accessibility violations", async () => {
    const rendered = renderConfig({
      declaration: mockedCustodianDeclaration(),
    });

    await screen.findByRole("textbox", { name: "User declaration" });

    await commonAccessibilityTests(rendered);
  });
});
