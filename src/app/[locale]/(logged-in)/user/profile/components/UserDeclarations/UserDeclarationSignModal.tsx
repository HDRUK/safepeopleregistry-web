"use client";

import downloadDeclaration from "@/app/actions/declarations/downloadDeclaration";
import downloadUserDeclarationSignature from "@/app/actions/declarations/downloadUserDeclarationSignature";
import DeclarationText from "@/components/DeclarationText";
import FileLink from "@/components/FileLink";
import FormModal from "@/components/FormModal";
import { Message } from "@/components/Message";
import { FileType } from "@/consts/files";
import { useAlertModal } from "@/context/AlertModalProvider/AlertModalProvider";
import { useStore } from "@/data/store";
import useFileUpload from "@/hooks/useFileUpload";
import useUserFileUpload from "@/hooks/useUserFileUpload";
import {
  DeclarationStatus,
  DeclarationType,
  DownloadedDeclarationFile,
  SignUserDeclarationPayload,
  getUserDeclarationQuery,
  postSignUserDeclarationQuery,
} from "@/services/declarations";
import { SIGNED_NAME_MISMATCH_ERROR } from "@/services/declarations/postSignUserDeclarationQuery";
import { formatDeclarationLongDate } from "@/utils/declarations";
import { downloadBlob, getAcceptAttribute } from "@/utils/file";
import CheckIcon from "@mui/icons-material/Check";
import {
  Box,
  Button,
  FormHelperText,
  FormLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";

const NAMESPACE_TRANSLATION = "UserDeclarationSignModal";
const SCAN_FILE_EXTENSIONS = ["pdf", "png", "jpg", "jpeg"];

export interface UserDeclarationSignModalProps {
  open: boolean;
  registryId: number;
  custodianId: number;
  onClose: () => void;
  onSigned?: () => void;
}

export default function UserDeclarationSignModal({
  open,
  registryId,
  custodianId,
  onClose,
  onSigned,
}: UserDeclarationSignModalProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { showAlert, hideAlert } = useAlertModal();
  const user = useStore(state => state.config.user);

  const [signedName, setSignedName] = useState("");
  const [nameError, setNameError] = useState<string>();

  const {
    data: declarationData,
    isLoading,
    isError,
    refetch,
  } = useQuery(getUserDeclarationQuery(registryId, custodianId));

  const { mutateAsync: sign, isPending: isSigning } = useMutation(
    postSignUserDeclarationQuery(registryId)
  );

  const {
    upload,
    file,
    isScanning,
    isScanComplete,
    isScanFailed,
    isSizeInvalid,
    isTypeInvalid,
    isUploading,
  } = useFileUpload("UserDeclarationUpload", {
    allowedExtensions: SCAN_FILE_EXTENSIONS,
  });

  const uploadFile = useUserFileUpload({
    fileType: FileType.USER_DECLARATION,
    user,
    upload,
  });

  const showError = (text: string) => {
    showAlert({
      severity: "error",
      text,
      confirmButtonText: t("okButton"),
      onConfirm: async () => {
        hideAlert();
      },
    });
  };

  const handleSign = async (payload: SignUserDeclarationPayload) => {
    try {
      await sign({ custodianId, payload });
    } catch (error) {
      if (
        payload.signed_name !== undefined &&
        (error as Error)?.message === SIGNED_NAME_MISMATCH_ERROR
      ) {
        setNameError(t("nameMismatch"));
      } else {
        showError(t("signError"));
      }

      return;
    }

    setSignedName("");
    await refetch();
    onSigned?.();

    showAlert({
      severity: "success",
      text: t("signSuccess"),
      confirmButtonText: t("okButton"),
      onConfirm: async () => {
        hideAlert();
      },
    });
  };

  // A scan can only be used to sign once it has passed its virus scan.
  const signedFileId = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (file?.id && isScanComplete && signedFileId.current !== file.id) {
      signedFileId.current = file.id;
      handleSign({ file_id: file.id });
    }
  }, [file?.id, isScanComplete]);

  const handleDownload = async (
    download: () => Promise<DownloadedDeclarationFile>
  ) => {
    try {
      const { blob, fileName } = await download();
      downloadBlob(blob, fileName);
    } catch {
      showError(t("downloadError"));
    }
  };

  const handleConfirmSignature = (e: FormEvent) => {
    e.preventDefault();

    if (!signedName.trim()) {
      setNameError(t("nameRequired"));
      return;
    }

    setNameError(undefined);
    handleSign({ signed_name: signedName.trim() });
  };

  const userDeclaration = declarationData?.data;
  const { custodian, projects, declaration, signature, status } =
    userDeclaration || {};
  const isPdf = declaration?.type === DeclarationType.PDF;

  const projectTitles = projects?.length
    ? projects.map(({ title }) => title).join(", ")
    : t("noProjects");

  const expiryText = (() => {
    if (!signature) return null;
    if (!signature.expires_at) return t("noExpiry");

    const date = formatDeclarationLongDate(signature.expires_at);

    return status === DeclarationStatus.EXPIRED
      ? t("expiredOn", { date })
      : t("expiresOn", { date });
  })();

  const downloadSignedButton = signature && (
    <Button
      variant="outlined"
      onClick={() =>
        handleDownload(() =>
          downloadUserDeclarationSignature(registryId, signature.id)
        )
      }>
      {t("downloadSigned")}
    </Button>
  );

  const downloadBlankButton = (
    <Button
      variant="outlined"
      onClick={() => handleDownload(() => downloadDeclaration(custodianId))}>
      {isPdf ? t("downloadDeclaration") : t("downloadDocument")}
    </Button>
  );

  return (
    <FormModal
      open={open}
      onClose={onClose}
      variant="content"
      isLoading={isLoading}
      heading={declaration && (isPdf ? t("pdfTitle") : t("embeddedTitle"))}
      sx={{ width: { md: 800 } }}>
      {isError && <Message severity="error">{t("loadError")}</Message>}
      {userDeclaration && (
        <Stack spacing={3}>
          <Box>
            <Typography>
              <Box component="span" sx={{ fontWeight: 600 }}>
                {t("dataCustodian")}
              </Box>{" "}
              {custodian?.name}
            </Typography>
            <Typography>
              <Box component="span" sx={{ fontWeight: 600 }}>
                {t("projects")}
              </Box>{" "}
              {projectTitles}
            </Typography>
          </Box>

          {isPdf ? (
            <Box>{downloadBlankButton}</Box>
          ) : (
            <Stack spacing={1}>
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                {downloadBlankButton}
              </Box>
              <DeclarationText
                text={declaration?.body}
                label={t("declarationAriaLabel")}
              />
            </Stack>
          )}

          <Stack spacing={1.5}>
            <Typography variant="h4" component="h3">
              {t("signatureHeading")}
            </Typography>
            {isPdf ? (
              <>
                <Typography>{t("pdfInstructions")}</Typography>
                <Box>
                  <FileLink
                    fileButtonText={t("uploadButton")}
                    fileNameText={file?.name}
                    accept={getAcceptAttribute(SCAN_FILE_EXTENSIONS)}
                    isScanning={isScanning}
                    isScanComplete={isScanComplete}
                    isScanFailed={isScanFailed}
                    isSizeInvalid={isSizeInvalid}
                    isTypeInvalid={isTypeInvalid}
                    isUploading={isUploading || isSigning}
                    onFileChange={(e: ChangeEvent<HTMLInputElement>) =>
                      uploadFile(e)
                    }
                    message=""
                    includeStatus
                  />
                  {signature && (
                    <Typography variant="small" component="p" sx={{ mt: 1 }}>
                      {t("uploaded", {
                        date: formatDeclarationLongDate(signature.signed_at),
                      })}
                    </Typography>
                  )}
                </Box>
                {expiryText && <Typography>{expiryText}</Typography>}
              </>
            ) : (
              <>
                <Typography>{t("embeddedInstructions")}</Typography>
                <Box
                  component="form"
                  noValidate
                  onSubmit={handleConfirmSignature}>
                  {/* Label above the field, as FormControlWrapper does: the theme doesn't support MUI's floating label. */}
                  <FormLabel
                    htmlFor="user-declaration-signed-name"
                    error={!!nameError}
                    sx={{ display: "block", pb: 0.5 }}>
                    {t("nameLabel")}
                  </FormLabel>
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}>
                    <TextField
                      id="user-declaration-signed-name"
                      value={signedName}
                      onChange={e => {
                        setSignedName(e.target.value);
                        setNameError(undefined);
                      }}
                      error={!!nameError}
                      autoComplete="name"
                      slotProps={{
                        htmlInput: {
                          "aria-describedby": nameError
                            ? "user-declaration-signed-name-error"
                            : undefined,
                        },
                      }}
                      sx={{ flex: "1 1 300px" }}
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      color="secondary"
                      startIcon={<CheckIcon />}
                      loading={isSigning}>
                      {t("confirmSignature")}
                    </Button>
                  </Box>
                  {/* Below the row, so an error never pushes the button out of line. */}
                  {nameError && (
                    <FormHelperText
                      id="user-declaration-signed-name-error"
                      error>
                      {nameError}
                    </FormHelperText>
                  )}
                </Box>
              </>
            )}
          </Stack>

          {signature && !isPdf && (
            <Box>
              <Typography sx={{ fontWeight: 600 }}>
                {t("signedOn", {
                  date: formatDeclarationLongDate(signature.signed_at),
                })}
              </Typography>
              {expiryText && <Typography>{expiryText}</Typography>}
            </Box>
          )}

          {signature && <Box>{downloadSignedButton}</Box>}

          <Box>
            <Button variant="contained" onClick={onClose}>
              {t("close")}
            </Button>
          </Box>
        </Stack>
      )}
    </FormModal>
  );
}
