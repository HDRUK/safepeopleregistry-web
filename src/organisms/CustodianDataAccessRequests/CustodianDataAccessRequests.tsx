"use client";

import postDataAccessModuleCustodianSession from "@/app/actions/data_access_requests/postDataAccessModuleCustodianSession";
import { DataAccessModuleCustodianSession } from "@/services/data_access_requests";
import { Alert, CircularProgress } from "@mui/material";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The DAM's screens only render in the browser.
const CustodianDataAccessRequestScreens = dynamic(
  () => import("./CustodianDataAccessRequestScreens"),
  { ssr: false }
);

const NAMESPACE_TRANSLATION = "CustodianDataAccessRequests";

export interface CustodianDataAccessRequestsProps {
  /** One application; otherwise the custodian's queue. */
  uuid?: string;
}

/**
 * The signed-in custodian user's data access requests, reviewed and decided
 * in the HDR UK Data Access Module, embedded
 * (docs/INTEGRATIONS/DATA_ACCESS_MODULE.md). What they may do there follows
 * their SPR permissions.
 */
export default function CustodianDataAccessRequests({
  uuid,
}: CustodianDataAccessRequestsProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const [session, setSession] =
    useState<DataAccessModuleCustodianSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_DAM_API_URL;
  const tenant = process.env.NEXT_PUBLIC_DAM_TENANT || "spr";

  useEffect(() => {
    if (!apiUrl) return undefined;

    let cancelled = false;
    postDataAccessModuleCustodianSession()
      .then(response => {
        if (cancelled) return;
        if (response.ok && response.data && typeof response.data !== "string") {
          setSession(response.data);
        } else {
          setError(
            typeof response.data === "string" && response.data
              ? response.data
              : t("error")
          );
        }
      })
      .catch(() => {
        if (!cancelled) setError(t("error"));
      });

    return () => {
      cancelled = true;
    };
  }, [apiUrl, t]);

  if (!apiUrl) return <Alert severity="info">{t("unavailable")}</Alert>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!session) return <CircularProgress aria-label={t("loading")} />;

  return (
    <CustodianDataAccessRequestScreens
      apiUrl={apiUrl}
      tenant={tenant}
      session={session}
      uuid={uuid}
    />
  );
}
