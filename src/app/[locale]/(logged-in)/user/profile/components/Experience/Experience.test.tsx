import downloadFile from "@/app/actions/files/downloadFile";
import { FileType } from "@/consts/files";
import { mockedFile } from "@/mocks/data/file";
import { mockedUser } from "@/mocks/data/user";
import { downloadBlob } from "@/utils/file";
import { fireEvent, render, screen, waitFor } from "@/utils/testUtils";
import { mockUseStore } from "jest.setup";
import Experience from "./Experience";

jest.mock("@/app/actions/files/downloadFile");
jest.mock("@/utils/file", () => ({
  ...jest.requireActual("@/utils/file"),
  downloadBlob: jest.fn(),
}));

const mockedDownloadFile = jest.mocked(downloadFile);
const mockedDownloadBlob = jest.mocked(downloadBlob);

const renderWithFiles = (files: ReturnType<typeof mockedFile>[]) => {
  const user = mockedUser();

  mockUseStore({
    config: {
      user: { ...user, registry: { ...user.registry, files } },
    },
  });

  return render(<Experience />);
};

describe("<Experience /> CV download", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("disables the download link when the user has no CV", () => {
    renderWithFiles([]);

    expect(screen.getByTestId("download-file")).toBeDisabled();
  });

  it("lets the user download their own CV", async () => {
    const blob = new Blob(["cv"], { type: "application/pdf" });
    mockedDownloadFile.mockResolvedValue({
      blob,
      fileName: "my_cv.pdf",
      contentType: "application/pdf",
    });

    renderWithFiles([mockedFile({ id: 42, type: FileType.CV })]);

    const link = screen.getByTestId("download-file");
    expect(link).toBeEnabled();

    fireEvent.click(link);

    await waitFor(() => {
      expect(mockedDownloadFile).toHaveBeenCalledWith(42);
      expect(mockedDownloadBlob).toHaveBeenCalledWith(blob, "my_cv.pdf");
    });
  });

  it("tells the user when their CV could not be downloaded", async () => {
    mockedDownloadFile.mockRejectedValue(new Error("Failed to download file"));

    renderWithFiles([mockedFile({ id: 42, type: FileType.CV })]);

    fireEvent.click(screen.getByTestId("download-file"));

    expect(
      await screen.findByText(/An error occurred while downloading your CV/)
    ).toBeInTheDocument();
    expect(mockedDownloadBlob).not.toHaveBeenCalled();
  });
});
