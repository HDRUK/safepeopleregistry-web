"use client";

import postDataAccessRequest from "@/app/actions/data_access_requests/postDataAccessRequest";
import { DataAccessRequestResponse } from "@/services/data_access_requests";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";

// The DAM's screens only render in the browser.
const DataAccessRequestScreens = dynamic(
  () => import("./DataAccessRequestScreens"),
  { ssr: false }
);

const NAMESPACE_TRANSLATION = "DataAccessRequest";

export interface DataAccessRequestProps {
  projectId: number;
}

/**
 * "Data Access Request" for a researcher's project: opens their requests for
 * it in the HDR UK Data Access Module, embedded in a dialog
 * (docs/INTEGRATIONS/DATA_ACCESS_MODULE.md). Shown only when the DAM is
 * configured.
 */
export default function DataAccessRequest({
  projectId,
}: DataAccessRequestProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<DataAccessRequestResponse | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_DAM_API_URL;
  const tenant = process.env.NEXT_PUBLIC_DAM_TENANT || "spr";

  // The researcher's requests for the project, or a message saying why not.
  const load = useCallback(async (): Promise<
    DataAccessRequestResponse | string
  > => {
    try {
      const response = await postDataAccessRequest(projectId);
      if (response.ok && response.data && typeof response.data !== "string") {
        return response.data;
      }
      return typeof response.data === "string" && response.data
        ? response.data
        : t("error");
    } catch {
      return t("error");
    }
  }, [projectId, t]);

  const handleOpen = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await load();
    if (typeof result === "string") {
      setError(result);
    } else {
      setOpened(result);
    }
    setLoading(false);
  }, [load]);

  const handleRefresh = useCallback(async () => {
    const result = await load();
    if (typeof result !== "string") {
      setOpened(result);
    }
  }, [load]);

  const handleClose = useCallback(() => setOpened(null), []);

  if (!apiUrl) {
    return null;
  }

  return (
    <Box sx={{ my: 2 }}>
      <Button
        variant="contained"
        fullWidth
        loading={loading}
        onClick={handleOpen}>
        {t("button")}
      </Button>
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
      <Dialog
        open={opened !== null}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        aria-labelledby="data-access-request-title">
        <DialogTitle
          id="data-access-request-title"
          sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box component="span" sx={{ flexGrow: 1 }}>
            {t("title")}
          </Box>
          <Button startIcon={<ArrowBackIcon />} onClick={handleClose}>
            {t("close")}
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {opened && (
            <DataAccessRequestScreens
              apiUrl={apiUrl}
              tenant={tenant}
              projectId={projectId}
              requests={opened}
              onRefresh={handleRefresh}
              onClose={handleClose}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
