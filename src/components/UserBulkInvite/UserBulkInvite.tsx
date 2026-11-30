import { Box } from "@mui/material";
import { ChangeEvent, useCallback } from "react";
import FileLink from "../FileLink";
import { FileType } from "../../consts/files";
import useFileUpload from "../../hooks/useFileUpload";
import { getAcceptAttribute, getFileFromEvent } from "../../utils/file";

const CSV_FILE_EXTENSIONS = ["csv"];

interface UserBulkInviteProps {
  organisation_id: number;
}

export default function UserBulkInvite({
  organisation_id,
}: UserBulkInviteProps) {
  const {
    upload,
    isScanComplete,
    isScanFailed,
    isScanning,
    isSizeInvalid,
    isTypeInvalid,
    isUploading,
  } = useFileUpload("bulkInviteUploadError", {
    allowedExtensions: CSV_FILE_EXTENSIONS,
  });

  const handleFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = getFileFromEvent(e);

      if (file) {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("file_type", FileType.RESEARCHER_LIST);
        formData.append("organisation_id", `${organisation_id}`);

        upload(formData);
      }
    },
    []
  );

  return (
    <Box>
      <Box sx={{ minWidth: "210px", maxWidth: "210px" }}>
        <FileLink
          accept={getAcceptAttribute(CSV_FILE_EXTENSIONS)}
          fileTypesText='File type: CSV file with 3 columns labelled "firstname", "lastname", and "email". You can add an optional 4th column labelled "end_date" (YYYY-MM-DD or DD/MM/YYYY) for users whose end date you know; their affiliation will end automatically on that date.'
          includeStatus={false}
          fileButtonText="Bulk upload users"
          fileButtonVariant="contained"
          isSizeInvalid={isSizeInvalid}
          isTypeInvalid={isTypeInvalid}
          isScanning={isScanning}
          isScanComplete={isScanComplete}
          isScanFailed={isScanFailed}
          isUploading={isUploading}
          onFileChange={handleFileChange}
        />
      </Box>
    </Box>
  );
}
