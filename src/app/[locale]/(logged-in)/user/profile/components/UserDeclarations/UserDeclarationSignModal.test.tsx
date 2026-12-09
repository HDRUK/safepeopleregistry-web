import downloadDeclaration from "@/app/actions/declarations/downloadDeclaration";
import downloadUserDeclarationSignature from "@/app/actions/declarations/downloadUserDeclarationSignature";
import getUserDeclaration from "@/app/actions/declarations/getUserDeclaration";
import postSignUserDeclaration from "@/app/actions/declarations/postSignUserDeclaration";
import getFile from "@/app/actions/files/getFile";
import postFile from "@/app/actions/files/postFile";
import { FileStatus } from "@/consts/files";
import {
  mockedDeclarationSignature,
  mockedDeclarationVersion,
  mockedUserDeclaration,
} from "@/mocks/data/declarations";
import { mockedFile } from "@/mocks/data/file";
import {
  DeclarationSignatureMethod,
  DeclarationStatus,
  DeclarationType,
  UserDeclaration,
} from "@/services/declarations/types";
import { downloadBlob } from "@/utils/file";
import {
  act,
  commonAccessibilityTests,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@/utils/testUtils";
import UserDeclarationSignModal from "./UserDeclarationSignModal";

jest.mock("@/app/actions/declarations/getUserDeclaration");
jest.mock("@/app/actions/declarations/postSignUserDeclaration");
jest.mock("@/app/actions/declarations/downloadDeclaration");
jest.mock("@/app/actions/declarations/downloadUserDeclarationSignature");
jest.mock("@/app/actions/files/postFile");
jest.mock("@/app/actions/files/getFile");
jest.mock("@/utils/file", () => ({
  ...jest.requireActual("@/utils/file"),
  downloadBlob: jest.fn(),
}));

const REGISTRY_ID = 1;
const CUSTODIAN_ID = 7;

const UNSIGNED_EMBEDDED = mockedUserDeclaration({
  custodian: { id: CUSTODIAN_ID, name: "Alpha Data Custodian" },
  projects: [{ id: 1, title: "Project One" }],
  declaration: mockedDeclarationVersion({
    type: DeclarationType.EMBEDDED,
    body: "First line of the declaration.\nSecond line <b>not bold</b>.",
  }),
});

const renderModal = (declaration: UserDeclaration, onSigned = jest.fn()) => {
  (getUserDeclaration as jest.Mock).mockResolvedValue({ data: declaration });

  const rendered = render(
    <UserDeclarationSignModal
      open
      registryId={REGISTRY_ID}
      custodianId={CUSTODIAN_ID}
      onClose={jest.fn()}
      onSigned={onSigned}
    />
  );

  return { ...rendered, onSigned };
};

describe("<UserDeclarationSignModal />", () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  describe("embedded declarations", () => {
    it("won't sign without a name", async () => {
      const { user } = renderModal(UNSIGNED_EMBEDDED);

      await user.click(
        await screen.findByRole("button", { name: "Confirm signature" })
      );

      expect(
        screen.getByText("Type your full name to sign this declaration.")
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Type your name")).toHaveAttribute(
        "aria-invalid",
        "true"
      );
      expect(postSignUserDeclaration).not.toHaveBeenCalled();
    });

    it("treats a name of only spaces as empty", async () => {
      const { user } = renderModal(UNSIGNED_EMBEDDED);

      await user.type(await screen.findByLabelText("Type your name"), "   ");
      await user.click(
        screen.getByRole("button", { name: "Confirm signature" })
      );

      expect(
        screen.getByText("Type your full name to sign this declaration.")
      ).toBeInTheDocument();
      expect(postSignUserDeclaration).not.toHaveBeenCalled();
    });

    it("shows a name the API rejects as a field error", async () => {
      (postSignUserDeclaration as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        message: "The name does not match",
        data: null,
      });
      const { user, onSigned } = renderModal(UNSIGNED_EMBEDDED);

      await user.type(
        await screen.findByLabelText("Type your name"),
        "John Smith"
      );
      await user.click(
        screen.getByRole("button", { name: "Confirm signature" })
      );

      expect(
        await screen.findByText(
          /The name you typed does not match the name on your profile/
        )
      ).toBeInTheDocument();
      // The error sits below the row, so it must still be announced with the field.
      expect(
        screen.getByLabelText("Type your name")
      ).toHaveAccessibleDescription(
        /The name you typed does not match the name on your profile/
      );
      expect(onSigned).not.toHaveBeenCalled();
    });

    it("shows the declaration as plain text, keeping its lines", async () => {
      renderModal(UNSIGNED_EMBEDDED);

      const body = await screen.findByLabelText("User declaration text");

      expect(body).toHaveTextContent(
        "First line of the declaration. Second line <b>not bold</b>."
      );
      expect(body.querySelector("b")).toBeNull();
      expect(body).toHaveStyle({ whiteSpace: "pre-wrap" });
    });

    it("shows the custodian and the projects", async () => {
      renderModal(UNSIGNED_EMBEDDED);

      expect(
        await screen.findByText("Alpha Data Custodian")
      ).toBeInTheDocument();
      expect(screen.getByText("Project One")).toBeInTheDocument();
    });

    it("signs with the typed name", async () => {
      (postSignUserDeclaration as jest.Mock).mockResolvedValue({
        ok: true,
        status: 201,
        message: "success",
        data: mockedDeclarationSignature(),
      });
      const { user, onSigned } = renderModal(UNSIGNED_EMBEDDED);

      await user.type(
        await screen.findByLabelText("Type your name"),
        "Jane Doe"
      );
      await user.click(
        screen.getByRole("button", { name: "Confirm signature" })
      );

      await waitFor(() => {
        expect(postSignUserDeclaration).toHaveBeenCalledWith(
          REGISTRY_ID,
          CUSTODIAN_ID,
          { signed_name: "Jane Doe" },
          expect.anything()
        );
      });
      expect(
        await screen.findByText("User declaration signed")
      ).toBeInTheDocument();
      expect(onSigned).toHaveBeenCalled();
    });

    it("downloads the blank declaration", async () => {
      const blob = new Blob(["pdf"]);
      (downloadDeclaration as jest.Mock).mockResolvedValue({
        blob,
        fileName: "declaration.pdf",
      });
      const { user } = renderModal(UNSIGNED_EMBEDDED);

      await user.click(
        await screen.findByRole("button", { name: "Download this document" })
      );

      await waitFor(() => {
        expect(downloadDeclaration).toHaveBeenCalledWith(CUSTODIAN_ID);
        expect(downloadBlob).toHaveBeenCalledWith(blob, "declaration.pdf");
      });
    });

    it("shows when it was signed and lets the user download their copy", async () => {
      const blob = new Blob(["pdf"]);
      (downloadUserDeclarationSignature as jest.Mock).mockResolvedValue({
        blob,
        fileName: "certificate.pdf",
      });
      const { user } = renderModal({
        ...UNSIGNED_EMBEDDED,
        status: DeclarationStatus.SIGNED,
        signature: mockedDeclarationSignature({
          id: 99,
          signed_at: "2026-03-12T10:00:00.000000Z",
          expires_at: "2028-03-12T10:00:00.000000Z",
        }),
      });

      expect(await screen.findByText("Signed 12 March 2026")).toBeVisible();
      expect(
        screen.getByText("This user declaration expires on 12 March 2028")
      ).toBeVisible();

      await user.click(
        screen.getByRole("button", { name: "Download your signed copy" })
      );

      await waitFor(() => {
        expect(downloadUserDeclarationSignature).toHaveBeenCalledWith(
          REGISTRY_ID,
          99
        );
        expect(downloadBlob).toHaveBeenCalledWith(blob, "certificate.pdf");
      });
    });

    it("has no accessibility violations", async () => {
      const rendered = renderModal(UNSIGNED_EMBEDDED);

      await screen.findByLabelText("Type your name");

      await commonAccessibilityTests(rendered);
    });
  });

  describe("pdf declarations", () => {
    const UNSIGNED_PDF = mockedUserDeclaration({
      custodian: { id: CUSTODIAN_ID, name: "Alpha Data Custodian" },
      declaration: mockedDeclarationVersion({
        type: DeclarationType.PDF,
        body: null,
        file: { id: 5, name: "declaration.pdf" },
      }),
    });

    it("says when a signed declaration never expires", async () => {
      renderModal({
        ...UNSIGNED_PDF,
        status: DeclarationStatus.SIGNED,
        signature: mockedDeclarationSignature({
          method: DeclarationSignatureMethod.UPLOAD,
          signed_at: "2026-03-12T10:00:00.000000Z",
          expires_at: null,
        }),
      });

      expect(
        await screen.findByText("Read and upload signed user declaration")
      ).toBeInTheDocument();
      expect(screen.getByText("Uploaded 12 March 2026")).toBeInTheDocument();
      expect(
        screen.getByText("This user declaration does not expire")
      ).toBeInTheDocument();
    });

    it("signs with the uploaded scan once it has passed its virus scan", async () => {
      jest.useFakeTimers({ advanceTimers: true });

      const pendingFile = mockedFile({
        id: 31,
        name: "signed.pdf",
        status: FileStatus.PENDING,
      });
      (postFile as jest.Mock).mockResolvedValue({ data: pendingFile });
      (getFile as jest.Mock)
        .mockResolvedValueOnce({ data: pendingFile })
        .mockResolvedValue({
          data: { ...pendingFile, status: FileStatus.PROCESSED },
        });
      (postSignUserDeclaration as jest.Mock).mockResolvedValue({
        ok: true,
        status: 201,
        message: "success",
        data: mockedDeclarationSignature(),
      });

      renderModal(UNSIGNED_PDF);

      expect(
        await screen.findByRole("button", {
          name: "Download the User declaration",
        })
      ).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText("File input"), {
        target: {
          files: [
            new window.File(["scan"], "signed.pdf", {
              type: "application/pdf",
            }),
          ],
        },
      });

      await waitFor(() => {
        expect(postFile).toHaveBeenCalled();
      });

      const formData = (postFile as jest.Mock).mock.calls[0][0] as FormData;
      expect(formData.get("file_type")).toBe("user_declaration");
      expect(formData.get("registry_id")).toBe(`${REGISTRY_ID}`);
      expect(postSignUserDeclaration).not.toHaveBeenCalled();

      await act(() => jest.advanceTimersByTimeAsync(2000));

      await waitFor(() => {
        expect(postSignUserDeclaration).toHaveBeenCalledWith(
          REGISTRY_ID,
          CUSTODIAN_ID,
          { file_id: 31 },
          expect.anything()
        );
      });
    });
  });
});
