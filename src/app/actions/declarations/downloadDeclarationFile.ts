import { DownloadedDeclarationFile } from "@/services/declarations/types";
import { getRequest } from "@/services/requests";
import { getFileNameFromContentDisposition } from "@/utils/file";

// Internal helper for the declaration download server actions. It is not a
// server action itself, so callers can't point it at an arbitrary URL.
export default async function downloadDeclarationFile(
  path: string,
  fallbackFileName: string
): Promise<DownloadedDeclarationFile> {
  const response = (await getRequest(path)) as Response;

  if (!response.ok) {
    throw new Error("downloadDeclarationError");
  }

  const blob = await response.blob();

  return {
    blob,
    fileName:
      getFileNameFromContentDisposition(
        response.headers.get("Content-Disposition")
      ) || fallbackFileName,
    contentType:
      response.headers.get("Content-Type") || "application/octet-stream",
  };
}
