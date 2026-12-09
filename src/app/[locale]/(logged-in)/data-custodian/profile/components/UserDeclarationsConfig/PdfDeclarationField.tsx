"use client";

import downloadDeclaration from "@/app/actions/declarations/downloadDeclaration";
import FileLink from "@/components/FileLink";
import { FileType } from "@/consts/files";
import { useAlertModal } from "@/context/AlertModalProvider/AlertModalProvider";
import useFileUpload from "@/hooks/useFileUpload";
import { DeclarationVersion } from "@/services/declarations";
import { EntityType } from "@/types/api";
import { formatDeclarationShortDate } from "@/utils/declarations";
import {
  downloadBlob,
  getAcceptAttribute,
  getFileFromEvent,
  resetFileFromEvent,
} from "@/utils/file";
import {
  FormHelperText,
  FormLabel,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslations } from "next-intl";
import { ChangeEvent, useEffect } from "react";
import { useFormContext } from "react-hook-form";

const NAMESPACE_TRANSLATION = "CustodianDeclarationConfig";
const PDF_EXTENSIONS = ["pdf"];

interface PdfDeclarationFieldProps {
  custodianId: number;
  savedVersion?: DeclarationVersion | null;
  readOnly?: boolean;
}

export default function PdfDeclarationField({
  custodianId,
  savedVersion,
  readOnly,
}: PdfDeclarationFieldProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { showAlert, hideAlert } = useAlertModal();
  const {
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const {
    upload,
    file,
    isScanning,
    isScanComplete,
    isScanFailed,
    isSizeInvalid,
    isTypeInvalid,
    isUploading,
  } = useFileUpload("CustodianDeclarationUpload", {
    allowedExtensions: PDF_EXTENSIONS,
  });

  const savedFileId = savedVersion?.file?.id ?? null;

  // The API only accepts a PDF that has passed its virus scan. While a replacement uploads
  // or scans, no PDF is selected, so Save can't quietly re-save the old one. If the
  // replacement fails its scan, the saved PDF is selected again.
  useEffect(() => {
    if (isUploading || isScanning) {
      setValue("file_id", null, { shouldDirty: true });
    } else if (isScanFailed) {
      setValue("file_id", savedFileId, { shouldDirty: true });
    } else if (file?.id && isScanComplete) {
      setValue("file_id", file.id, { shouldDirty: true });
      clearErrors("file_id");
    }
  }, [file?.id, isUploading, isScanning, isScanComplete, isScanFailed]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileFromEvent = getFileFromEvent(e);

    if (!fileFromEvent) return;

    const formData = new FormData();
    formData.append("file", fileFromEvent);
    formData.append("file_type", FileType.CUSTODIAN_DECLARATION);
    formData.append("entity_type", EntityType.CUSTODIAN);
    formData.append("custodian_id", `${custodianId}`);

    await upload(formData);
    resetFileFromEvent(e);
  };

  const handleDownloadSaved = async () => {
    try {
      const { blob, fileName } = await downloadDeclaration(custodianId);
      downloadBlob(blob, fileName);
    } catch {
      showAlert({
        severity: "error",
        text: t("downloadError"),
        confirmButtonText: t("okButton"),
        onConfirm: async () => {
          hideAlert();
        },
      });
    }
  };

  const savedFile = savedVersion?.file;
  const lastUploaded = file
    ? file.created_at
    : savedFile && savedVersion?.created_at;
  const error = errors.file_id?.message as string | undefined;

  return (
    <Stack spacing={1} alignItems="flex-start">
      <FormLabel component="p">{t("pdfLabel")}</FormLabel>
      {!file && savedFile && (
        <Link component="button" type="button" onClick={handleDownloadSaved}>
          {savedFile.name}
        </Link>
      )}
      {!readOnly && (
        <FileLink
          fileButtonText={t("uploadButton")}
          fileNameText={file?.name}
          accept={getAcceptAttribute(PDF_EXTENSIONS)}
          isScanning={isScanning}
          isScanComplete={isScanComplete}
          isScanFailed={isScanFailed}
          isSizeInvalid={isSizeInvalid}
          isTypeInvalid={isTypeInvalid}
          isUploading={isUploading}
          onFileChange={handleFileChange}
          message=""
          includeStatus
        />
      )}
      {lastUploaded && (
        <Typography>
          {t("lastUploaded", {
            date: formatDeclarationShortDate(lastUploaded),
          })}
        </Typography>
      )}
      {error && <FormHelperText error>{error}</FormHelperText>}
    </Stack>
  );
}
