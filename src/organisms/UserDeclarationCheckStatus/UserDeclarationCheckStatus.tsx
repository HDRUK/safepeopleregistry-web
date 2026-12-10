"use client";

import {
  DeclarationStatus,
  getCustodianRegistryDeclarationQuery,
} from "@/services/declarations";
import { formatDeclarationShortDate } from "@/utils/declarations";
import { Chip, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

const NAMESPACE_TRANSLATION = "UserDeclarationCheckStatus";

// The validation check the API creates when a Custodian turns on the
// "manual check" setting for its User declaration.
export const USER_DECLARATION_CHECK_NAME = "user_declaration_signed";

interface UserDeclarationCheckStatusProps {
  custodianId?: number;
  registryId?: number;
}

export function UserDeclarationCheckChip({
  custodianId,
  registryId,
}: UserDeclarationCheckStatusProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { data } = useQuery(
    getCustodianRegistryDeclarationQuery(custodianId, registryId)
  );

  const status = data?.data?.status;

  if (!status) return null;

  if (status === DeclarationStatus.SIGNED) {
    return <Chip size="small" color="success" label={t("chipSigned")} />;
  }

  return (
    <Chip
      size="small"
      color="warning"
      label={
        status === DeclarationStatus.EXPIRED
          ? t("chipExpired")
          : t("chipNotSigned")
      }
    />
  );
}

export default function UserDeclarationCheckStatus({
  custodianId,
  registryId,
}: UserDeclarationCheckStatusProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  // Shares the chip's query, so this doesn't make a second request.
  const { data } = useQuery(
    getCustodianRegistryDeclarationQuery(custodianId, registryId)
  );

  const { status, signature } = data?.data || {};

  if (!status) return null;

  const signed = formatDeclarationShortDate(signature?.signed_at);
  const expires = formatDeclarationShortDate(signature?.expires_at);

  let line = t("notSignedLine");

  if (signature && status === DeclarationStatus.EXPIRED) {
    line = t("expiredLine", { signed, expires });
  } else if (signature) {
    line = signature.expires_at
      ? t("signedLine", { signed, expires })
      : t("signedNoExpiryLine", { signed });
  }

  return (
    <Typography variant="small" component="p" color="textSecondary.main">
      {line}
    </Typography>
  );
}
