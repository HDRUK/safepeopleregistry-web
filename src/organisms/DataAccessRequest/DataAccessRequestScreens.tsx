"use client";

import postDataAccessModuleSession from "@/app/actions/data_access_requests/postDataAccessModuleSession";
import postDataAccessRequestApplication from "@/app/actions/data_access_requests/postDataAccessRequestApplication";
import {
  DataAccessModuleSession,
  DataAccessRequestResponse,
} from "@/services/data_access_requests";
import {
  DamEmbedProvider,
  DarApplicationForm,
  MyApplications,
  screenFor,
} from "@hdruk/data-access-module";
import { Alert, Button, Stack } from "@mui/material";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

// Ask for a new token when the current one has less than this left.
const TOKEN_MARGIN_MS = 60_000;

const NAMESPACE_TRANSLATION = "DataAccessRequest";

export interface DataAccessRequestScreensProps {
  apiUrl: string;
  tenant: string;
  projectId: number;
  requests: DataAccessRequestResponse;
  /** Fetch `requests` again, e.g. after one is withdrawn. */
  onRefresh: () => void;
  onClose: () => void;
}

/**
 * The DAM's screens for a project, embedded: the researcher's requests for
 * it, and the application form. Opens straight into the request when exactly
 * one is in progress. Loaded only in the browser (see DataAccessRequest),
 * because the DAM package renders client-side only.
 */
export default function DataAccessRequestScreens({
  apiUrl,
  tenant,
  projectId,
  requests,
  onRefresh,
  onClose,
}: DataAccessRequestScreensProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  // An application's uuid, or null for the project's list.
  const [uuid, setUuid] = useState<string | null>(() =>
    requests.in_progress.length === 1 ? requests.in_progress[0] : null
  );
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const current = useRef<DataAccessModuleSession>(requests);
  useEffect(() => {
    current.current = requests;
  }, [requests]);

  const getToken = useCallback(async () => {
    if (Date.parse(current.current.expires_at) - Date.now() > TOKEN_MARGIN_MS) {
      return current.current.token;
    }

    const response = await postDataAccessModuleSession();
    if (!response.ok || !response.data || typeof response.data === "string") {
      return null;
    }

    current.current = response.data;
    return response.data.token;
  }, []);

  // DAM links: an application opens here; the applications list (the form's
  // "Back to my applications", or after submitting) shows this project's
  // list, checked again in case something changed; anything else closes.
  const onNavigate = useCallback(
    (href: string) => {
      const screen = screenFor(href);
      if (screen?.name === "application") {
        setUuid(screen.uuid);
      } else if (screen?.name === "applications") {
        setUuid(null);
        setStartError(null);
        onRefresh();
      } else {
        onClose();
      }
    },
    [onClose, onRefresh]
  );

  const start = async () => {
    setStarting(true);
    setStartError(null);

    try {
      const response = await postDataAccessRequestApplication(projectId);
      if (response.ok && response.data && typeof response.data !== "string") {
        setUuid(response.data.application_uuid);
        onRefresh();
      } else {
        setStartError(
          typeof response.data === "string" && response.data
            ? response.data
            : t("startError")
        );
      }
    } catch {
      setStartError(t("startError"));
    } finally {
      setStarting(false);
    }
  };

  return (
    <DamEmbedProvider
      apiUrl={apiUrl}
      tenant={tenant}
      getToken={getToken}
      onNavigate={onNavigate}>
      {uuid ? (
        <DarApplicationForm key={uuid} uuid={uuid} />
      ) : (
        <Stack spacing={2}>
          {startError && <Alert severity="error">{startError}</Alert>}
          <MyApplications
            datasetIds={requests.dataset_ids}
            title={t("listTitle")}
            description={t("listIntro")}
            actions={
              requests.in_progress.length === 0 ? (
                <Button loading={starting} onClick={start}>
                  {t("start")}
                </Button>
              ) : undefined
            }
            onChange={onRefresh}
          />
        </Stack>
      )}
    </DamEmbedProvider>
  );
}
