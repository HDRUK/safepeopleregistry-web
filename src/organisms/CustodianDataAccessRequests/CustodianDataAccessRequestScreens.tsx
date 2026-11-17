"use client";

import postDataAccessModuleCustodianSession from "@/app/actions/data_access_requests/postDataAccessModuleCustodianSession";
import postDataAccessModuleCustodianSettings from "@/app/actions/data_access_requests/postDataAccessModuleCustodianSettings";
import { useRouter } from "@/i18n/routing";
import { DataAccessModuleCustodianSession } from "@/services/data_access_requests";
import { custodianDataAccessRequestPath } from "@/utils/dataAccessModule";
import {
  DamEmbedProvider,
  TeamApplication,
  TeamApplications,
  teamScreenFor,
} from "@hdruk/data-access-module";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Alert, Button, Stack } from "@mui/material";
import { useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";

// Ask for a new token when the current one has less than this left.
const TOKEN_MARGIN_MS = 60_000;

const NAMESPACE_TRANSLATION = "CustodianDataAccessRequests";

export interface CustodianDataAccessRequestScreensProps {
  apiUrl: string;
  tenant: string;
  session: DataAccessModuleCustodianSession;
  uuid?: string;
}

/**
 * The DAM's custodian screens, embedded. Loaded only in the browser (see
 * CustodianDataAccessRequests), because the DAM package renders client-side
 * only. DAM links become SPR pages, so applications have their own URLs.
 */
export default function CustodianDataAccessRequestScreens({
  apiUrl,
  tenant,
  session,
  uuid,
}: CustodianDataAccessRequestScreensProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const router = useRouter();
  const current = useRef(session);
  const [opening, setOpening] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const getToken = useCallback(async () => {
    if (Date.parse(current.current.expires_at) - Date.now() > TOKEN_MARGIN_MS) {
      return current.current.token;
    }

    const response = await postDataAccessModuleCustodianSession();
    if (!response.ok || !response.data || typeof response.data === "string") {
      return null;
    }

    current.current = response.data;
    return response.data.token;
  }, []);

  const onNavigate = useCallback(
    (href: string) => {
      const screen = teamScreenFor(href);
      if (screen?.name === "teamApplication") {
        router.push(custodianDataAccessRequestPath(screen.uuid));
      } else if (screen?.name === "teamApplications") {
        router.push(custodianDataAccessRequestPath());
      }
    },
    [router]
  );

  const openSettings = async () => {
    setOpening(true);
    setSettingsError(null);

    try {
      const response = await postDataAccessModuleCustodianSettings();
      if (response.ok && response.data && typeof response.data !== "string") {
        window.open(response.data.url, "_blank", "noopener");
      } else {
        setSettingsError(
          typeof response.data === "string" && response.data
            ? response.data
            : t("settingsError")
        );
      }
    } catch {
      setSettingsError(t("settingsError"));
    } finally {
      setOpening(false);
    }
  };

  return (
    <Stack spacing={2}>
      {settingsError && <Alert severity="error">{settingsError}</Alert>}
      <DamEmbedProvider
        apiUrl={apiUrl}
        tenant={tenant}
        getToken={getToken}
        onNavigate={onNavigate}>
        {uuid ? (
          <TeamApplication teamId={session.team_id} uuid={uuid} />
        ) : (
          <TeamApplications
            teamId={session.team_id}
            title={t("title")}
            description={t("intro")}
            actions={
              session.settings ? (
                <Button
                  variant="outlined"
                  endIcon={<OpenInNewIcon />}
                  loading={opening}
                  onClick={openSettings}>
                  {t("settings")}
                </Button>
              ) : undefined
            }
          />
        )}
      </DamEmbedProvider>
    </Stack>
  );
}
