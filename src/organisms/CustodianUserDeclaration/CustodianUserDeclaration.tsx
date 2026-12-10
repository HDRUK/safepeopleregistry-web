"use client";

import downloadCustodianDeclarationSignature from "@/app/actions/declarations/downloadCustodianDeclarationSignature";
import DeclarationText from "@/components/DeclarationText";
import { useFeatures } from "@/components/FeatureProvider";
import LoadingWrapper from "@/components/LoadingWrapper";
import { Message } from "@/components/Message";
import { useAlertModal } from "@/context/AlertModalProvider/AlertModalProvider";
import { useStore } from "@/data/store";
import {
  DeclarationStatus,
  DeclarationType,
  getCustodianRegistryDeclarationQuery,
} from "@/services/declarations";
import { formatDeclarationLongDate } from "@/utils/declarations";
import { downloadBlob } from "@/utils/file";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";

const NAMESPACE_TRANSLATION = "CustodianUserDeclaration";

interface CustodianUserDeclarationProps {
  registryId: number;
}

export default function CustodianUserDeclaration({
  registryId,
}: CustodianUserDeclarationProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { isUserDeclarationsEnabled } = useFeatures();
  const { showAlert, hideAlert } = useAlertModal();
  const custodianId = useStore(state => state.getCustodian()?.id);

  const { data, isLoading, isError } = useQuery({
    ...getCustodianRegistryDeclarationQuery(custodianId, registryId),
    enabled: !!custodianId && !!registryId && !!isUserDeclarationsEnabled,
  });

  if (!isUserDeclarationsEnabled) {
    notFound();
  }

  const { status, declaration, signature, seal_valid } = data?.data || {};

  const handleDownload = async () => {
    if (!signature || !custodianId) return;

    try {
      const { blob, fileName } = await downloadCustodianDeclarationSignature(
        custodianId,
        signature.id
      );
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

  const renderContent = () => {
    if (!signature) {
      return (
        <Typography>
          {declaration ? t("notSigned") : t("notConfigured")}
        </Typography>
      );
    }

    // Show the version the user actually signed, not the current one.
    const signedVersion = signature.version || declaration;
    const isPdf = signedVersion?.type === DeclarationType.PDF;

    return (
      <Stack spacing={3} alignItems="flex-start">
        {status === DeclarationStatus.EXPIRED && (
          <Message severity="warning" sx={{ width: "100%" }}>
            {t("expired", {
              date: formatDeclarationLongDate(signature.expires_at),
            })}
          </Message>
        )}
        {!isPdf && (
          <DeclarationText
            text={signedVersion?.body}
            label={t("declarationAriaLabel")}
            maxHeight={600}
            sx={{ width: "100%" }}
          />
        )}
        {/* The user's scan (PDF) or the certificate of signing (typed). */}
        <Button variant="outlined" onClick={handleDownload}>
          {t("downloadSigned")}
        </Button>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>
            {t("signed", {
              date: formatDeclarationLongDate(signature.signed_at),
            })}
          </Typography>
          <Typography>
            {signature.expires_at
              ? t("expires", {
                  date: formatDeclarationLongDate(signature.expires_at),
                })
              : t("noExpiry")}
          </Typography>
        </Box>
      </Stack>
    );
  };

  return (
    <LoadingWrapper variant="basic" loading={isLoading}>
      <Stack spacing={3}>
        {isError && <Message severity="error">{t("loadError")}</Message>}
        {seal_valid === false && (
          <Message severity="error">{t("sealInvalid")}</Message>
        )}
        {data?.data && renderContent()}
      </Stack>
    </LoadingWrapper>
  );
}
