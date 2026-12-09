"use client";

import { useFeatures } from "@/components/FeatureProvider";
import Guidance from "@/components/Guidance";
import Table from "@/components/Table";
import { useStore } from "@/data/store";
import { mockedUserDeclarationsGuidanceProps } from "@/mocks/data/cms";
import {
  PageBody,
  PageBodyContainer,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
} from "@/modules";
import {
  DeclarationStatus,
  getUserDeclarationsQuery,
  UserDeclaration,
} from "@/services/declarations";
import { formatDeclarationShortDate } from "@/utils/declarations";
import AddIcon from "@mui/icons-material/Add";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import { Box, Button, Chip, IconButton, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useMemo, useState } from "react";
import AddUserDeclarationModal from "./AddUserDeclarationModal";
import UserDeclarationSignModal from "./UserDeclarationSignModal";

const NAMESPACE_TRANSLATION = "UserDeclarations";

export default function UserDeclarations() {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const { isUserDeclarationsEnabled } = useFeatures();
  const registryId = useStore(state => state.config.user?.registry_id);

  const [openCustodianId, setOpenCustodianId] = useState<number>();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const {
    data: declarationsData,
    refetch,
    ...queryState
  } = useQuery({
    ...getUserDeclarationsQuery(registryId),
    enabled: !!registryId && !!isUserDeclarationsEnabled,
  });

  const rows = declarationsData?.data || [];

  const columns: ColumnDef<UserDeclaration>[] = useMemo(
    () => [
      {
        id: "custodian",
        header: t("columnCustodian"),
        accessorFn: row => row.custodian.name,
      },
      {
        id: "projects",
        header: t("columnProjects"),
        accessorFn: row =>
          row.projects.length
            ? row.projects.map(({ title }) => title).join(", ")
            : t("noProjects"),
      },
      {
        id: "signature",
        header: t("columnSignature"),
        cell: ({ row: { original } }) => {
          const { status, signature } = original;

          if (status === DeclarationStatus.SIGNED) {
            return (
              <Chip
                color="success"
                size="small"
                label={t("statusSigned", {
                  date: formatDeclarationShortDate(signature?.signed_at),
                })}
              />
            );
          }

          if (status === DeclarationStatus.EXPIRED) {
            return (
              <Chip
                color="warning"
                size="small"
                label={t("statusExpired", {
                  date: formatDeclarationShortDate(signature?.expires_at),
                })}
              />
            );
          }

          return (
            <Chip
              color="warning"
              size="small"
              label={t("statusNeedsSignature")}
            />
          );
        },
      },
      {
        id: "actions",
        header: t("columnActions"),
        cell: ({ row: { original } }) => {
          const isSigned = original.status === DeclarationStatus.SIGNED;

          return (
            <IconButton
              size="small"
              color={isSigned ? "default" : "primary"}
              aria-label={t(isSigned ? "viewAction" : "signAction", {
                custodian: original.custodian.name,
              })}
              onClick={() => setOpenCustodianId(original.custodian.id)}>
              <DrawOutlinedIcon />
            </IconButton>
          );
        },
      },
    ],
    [t]
  );

  if (!isUserDeclarationsEnabled) {
    notFound();
  }

  return (
    <PageBodyContainer heading={t("pageTitle")}>
      <PageColumns>
        <PageColumnBody size={{ lg: 8 }}>
          <PageBody heading={t("heading")}>
            <Typography>{t("intro")}</Typography>
            <Box sx={{ display: "flex", justifyContent: "flex-end", my: 3 }}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setIsAddOpen(true)}>
                {t("addButton")}
              </Button>
            </Box>
            <Table
              data={rows}
              columns={columns}
              queryState={queryState}
              noResultsMessage={t("noResults")}
              errorMessage={t("getError")}
            />
          </PageBody>
        </PageColumnBody>
        <PageColumnDetails size={{ lg: 4 }}>
          <Guidance
            {...mockedUserDeclarationsGuidanceProps}
            isCollapsible={false}
            infoWidth="100%"
          />
        </PageColumnDetails>
      </PageColumns>

      {isAddOpen && (
        <AddUserDeclarationModal
          open
          excludeCustodianIds={rows.map(({ custodian }) => custodian.id)}
          onClose={() => setIsAddOpen(false)}
          onContinue={custodianId => {
            setIsAddOpen(false);
            setOpenCustodianId(custodianId);
          }}
        />
      )}

      {registryId && openCustodianId && (
        <UserDeclarationSignModal
          open
          registryId={registryId}
          custodianId={openCustodianId}
          onClose={() => setOpenCustodianId(undefined)}
          onSigned={() => refetch()}
        />
      )}
    </PageBodyContainer>
  );
}
