"use client";

import { ActionMenu, ActionMenuItem } from "@/components/ActionMenu";
import FormModal from "@/components/FormModal";
import Guidance from "@/components/Guidance";
import { Message, MessageTitle } from "@/components/Message";
import ProfileNavigationFooter from "@/components/ProfileNavigationFooter";
import { Status } from "@/consts/application";
import { HeadingLevel } from "@/consts/header";
import { COMPLETE_AFFILIATION_PARAM } from "@/consts/user";
import { useAlertModal } from "@/context/AlertModalProvider/AlertModalProvider";
import { useStore } from "@/data/store";
import AffiliationEndDateModal from "@/organisms/AffiliationEndDateModal";
import useQueryAlerts from "@/hooks/useQueryAlerts";
import useQueryConfirmAlerts from "@/hooks/useQueryConfirmAlerts";
import useRemoveSearchParam from "@/hooks/useRemoveSearchParam";
import useSubmitAffiliation from "@/hooks/useSubmitAffiliation";
import { mockedResearcherAffiliationsGuidance } from "@/mocks/data/cms";
import {
  AffiliationsTable,
  PageBody,
  PageBodyContainer,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
  PageSection,
} from "@/modules";
import {
  deleteAffiliationQuery,
  getAffiliationResendVerificationQuery,
  useIncompleteAffiliations,
  usePaginatedAffiliations,
} from "@/services/affiliations";
import { PostAffiliationPayload } from "@/services/affiliations/types";
import { EntityType } from "@/types/api";
import { ResearcherAffiliation } from "@/types/application";
import { QueryState } from "@/types/form";
import {
  canRecordAffiliationEndDate,
  isAffiliationEditable,
  isAffiliationEnded,
} from "@/utils/affiliations";
import { getOrganisationConflictErrorKey } from "@/utils/organisationConflictError";
import { renderErrorToString } from "@/utils/translations";
import AddIcon from "@mui/icons-material/Add";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EmailIcon from "@mui/icons-material/Email";
import { Button, CircularProgress, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { CellContext } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import AffiliationsForm from "../AffiliationsForm";

const NAMESPACE_TRANSLATION_PROFILE = "Profile";
const NAMESPACE_TRANSLATION_AFFILIATIONS = "Affiliations";
const NAMESPACE_TRANSLATION_APPLICATION = "Application";

type AffiliationsPageProps = {
  queryState: QueryState<ResearcherAffiliation>;
};

export default function AffiliationsPage({
  queryState,
}: AffiliationsPageProps) {
  const tProfile = useTranslations(NAMESPACE_TRANSLATION_PROFILE);
  const t = useTranslations(NAMESPACE_TRANSLATION_AFFILIATIONS);
  const tApplication = useTranslations(NAMESPACE_TRANSLATION_APPLICATION);
  const router = useRouter();
  const { showAlert, hideAlert } = useAlertModal();
  useRemoveSearchParam("verify");
  useRemoveSearchParam(COMPLETE_AFFILIATION_PARAM);

  const searchParams = useSearchParams();
  const linkedAffiliationId = useRef(
    Number(searchParams.get(COMPLETE_AFFILIATION_PARAM))
  );

  const [open, setOpen] = useState(false);
  const [selectedAffiliation, setSelectedAffiliation] = useState<
    ResearcherAffiliation | undefined
  >(undefined);
  // A left affiliation cannot be made current again: it prefills a new one instead.
  const [prefillAffiliation, setPrefillAffiliation] = useState<
    Partial<ResearcherAffiliation> | undefined
  >(undefined);
  const [endDateAffiliation, setEndDateAffiliation] = useState<
    ResearcherAffiliation | undefined
  >(undefined);

  const { user, routes } = useStore(state => ({
    user: state.getUser(),
    routes: state.getApplication().routes,
  }));

  const {
    data: affiliationsData,
    last_page,
    total,
    setPage,
    refetch,
    ...getAffiliationsQueryState
  } = usePaginatedAffiliations(user?.registry_id);

  const {
    incompleteAffiliations,
    unverifiedAffiliations,
    refetch: refetchIncompleteAffiliations,
  } = useIncompleteAffiliations(user?.registry_id);

  useEffect(() => {
    const linkedAffiliation = incompleteAffiliations.find(
      ({ id }) => id === linkedAffiliationId.current
    );
    if (!linkedAffiliation) return;

    linkedAffiliationId.current = 0;
    setSelectedAffiliation(linkedAffiliation);
    setOpen(true);
  }, [incompleteAffiliations]);

  const { mutateAsync: deleteAffiliation, ...restDeleteState } = useMutation(
    deleteAffiliationQuery()
  );

  const { mutateAsync: resendVerification, ...resendQueryState } = useMutation(
    getAffiliationResendVerificationQuery()
  );

  const {
    submitAffiliation,
    queryState: combinedQueryState,
    postAffiliationQueryState,
    putAffiliationQueryState,
    inviteQueryState,
    mutateOrganisationInvite,
  } = useSubmitAffiliation({
    user,
    onOrganisationInviteError: (error: unknown) => {
      const conflictErrorKey = getOrganisationConflictErrorKey(error);

      showAlert({
        severity: "error",
        text: conflictErrorKey
          ? renderErrorToString(tApplication, conflictErrorKey)
          : renderErrorToString(tProfile, "affiliationActionError"),
        confirmButtonText: tProfile("affiliationActionErrorButton"),
        onConfirm: async () => {
          hideAlert();
        },
      });
    },
  });

  const isEdit = !!selectedAffiliation;
  const mutationState = isEdit
    ? putAffiliationQueryState
    : postAffiliationQueryState;
  const vars = mutationState.variables as
    | { current_employer?: boolean; email?: string }
    | undefined;
  const isVerification = !isEdit && !!vars?.current_employer;

  useQueryAlerts(mutationState, {
    onSuccess: () => {
      setOpen(false);
      setSelectedAffiliation(undefined);
      setPrefillAffiliation(undefined);
    },
    successAlertProps: {
      ...(isVerification && {
        title: tProfile("affiliationActionVerificationTitle"),
      }),
      confirmButtonText: tProfile(
        isVerification
          ? "affiliationActionVerificationButton"
          : "affiliationActionSuccessButton"
      ),
      text: isEdit
        ? tProfile("putAffiliationSuccess")
        : isVerification
          ? tProfile("postAffiliationVerification", {
              email: vars?.email ?? "",
            })
          : tProfile("postAffiliationSuccess"),
    },
    ...(isVerification && { successAlertType: "info" }),
    errorAlertProps: {
      text: renderErrorToString(tProfile, "affiliationActionError"),
      confirmButtonText: tProfile("affiliationActionErrorButton"),
    },
  });

  const verifiedOrganisationName =
    queryState.data?.organisation?.organisation_name;

  useQueryAlerts(queryState, {
    successAlertProps: {
      title: tProfile("affiliationRequestSentTitle"),
      confirmButtonText: tProfile("affiliationRequestSentButton"),
      text: tProfile("affiliationRequestSentDescription", {
        organisationName: verifiedOrganisationName,
      }),
      onConfirm: async () => {
        router.replace(routes.profileResearcherAffiliations.path);

        hideAlert();
      },
    },
    errorAlertProps: {
      text: renderErrorToString(
        tProfile,
        "affiliationRequestSentErrorDescription"
      ),
      confirmButtonText: tProfile("affiliationRequestSentErrorButton"),
      onConfirm: async () => {
        hideAlert();
      },
    },
    enabled: !!verifiedOrganisationName,
  });

  useQueryAlerts(resendQueryState, {
    successAlertProps: {
      text: tProfile("resendAffiliationSuccess"),
    },
    errorAlertProps: {
      text: tProfile("resendAffiliationError"),
    },
  });

  const showConfirmDelete = useQueryConfirmAlerts(restDeleteState, {
    onSuccess: () => {
      refetch();
      refetchIncompleteAffiliations();
    },
    confirmAlertProps: {
      text: tProfile("affiliationsDeleteConfirmMessage"),
      onConfirm: async id => {
        await deleteAffiliation(id as number);
      },
    },
    successAlertProps: {
      text: tProfile("affiliationsDeleteSuccessMessage"),
    },
    errorAlertProps: {
      text: renderErrorToString(tProfile, "affiliationsDeleteErrorMessage"),
    },
  });

  const handleResendInvite = async (affiliation: ResearcherAffiliation) => {
    await mutateOrganisationInvite(affiliation?.organisation_id as number);

    showAlert({
      severity: "success",
      text: tProfile("resendInviteSuccess"),
      onConfirm: async () => {
        hideAlert();
      },
    });
  };

  const handleResendAffiliationEmail = async (
    affiliation: ResearcherAffiliation
  ) => {
    try {
      await resendVerification(affiliation.id);
    } catch {
      // Error surfaced via useQueryAlerts(resendQueryState)
    }
  };

  const renderActionMenuCell = useCallback(
    (info: CellContext<ResearcherAffiliation, unknown>) => {
      const affiliation = info.row.original;
      const status = affiliation.registryAffiliationState;
      const affiliationStatus = affiliation.model_state.state.slug;
      return (
        <ActionMenu>
          {isAffiliationEditable(affiliation) && (
            <ActionMenuItem
              onClick={() => {
                setSelectedAffiliation(affiliation);
                setPrefillAffiliation(undefined);
                setOpen(true);
              }}
              sx={{ color: "secondary.main" }}
              icon={<CreateOutlinedIcon sx={{ color: "secondary.main" }} />}>
              {tProfile("viewOrEdit")}
            </ActionMenuItem>
          )}
          {isAffiliationEnded(affiliation) && (
            <ActionMenuItem
              onClick={() => {
                setSelectedAffiliation(undefined);
                setPrefillAffiliation({
                  organisation_id: affiliation.organisation_id,
                  relationship: affiliation.relationship,
                  role: affiliation.role,
                  member_id: affiliation.member_id,
                  email: affiliation.email,
                });
                setOpen(true);
              }}
              sx={{ color: "secondary.main" }}
              icon={<AddIcon sx={{ color: "secondary.main" }} />}>
              {tProfile("addAsNewAffiliation")}
            </ActionMenuItem>
          )}
          {canRecordAffiliationEndDate(affiliation) && (
            <ActionMenuItem
              onClick={() => setEndDateAffiliation(affiliation)}
              sx={{ color: "secondary.main" }}
              icon={<EventBusyOutlinedIcon sx={{ color: "secondary.main" }} />}>
              {tProfile("recordEndDate")}
            </ActionMenuItem>
          )}
          {status === Status.AFFILIATION_EMAIL_VERIFY && (
            <ActionMenuItem
              disabled={inviteQueryState.isLoading}
              onClick={() => {
                setSelectedAffiliation(affiliation);
                handleResendInvite(affiliation);
              }}
              sx={{ color: "secondary.main" }}
              icon={
                inviteQueryState.isLoading ? (
                  <CircularProgress size={20} />
                ) : (
                  <EmailIcon sx={{ color: "secondary.main" }} />
                )
              }>
              {tProfile("reinviteOrganisation")}
            </ActionMenuItem>
          )}
          {affiliationStatus === Status.AFFILIATION_EMAIL_VERIFY && (
            <ActionMenuItem
              disabled={inviteQueryState.isLoading}
              onClick={() => {
                setSelectedAffiliation(affiliation);
                handleResendAffiliationEmail(affiliation);
              }}
              sx={{ color: "secondary.main" }}
              icon={
                inviteQueryState.isLoading ? (
                  <CircularProgress size={20} />
                ) : (
                  <EmailIcon sx={{ color: "secondary.main" }} />
                )
              }>
              {tProfile("resendVerification")}
            </ActionMenuItem>
          )}
          {isAffiliationEditable(affiliation) && (
            <ActionMenuItem
              onClick={() => showConfirmDelete(affiliation.id)}
              sx={{ color: "error.main" }}
              icon={<DeleteOutlineOutlinedIcon sx={{ color: "error.main" }} />}>
              {tProfile("delete")}
            </ActionMenuItem>
          )}
        </ActionMenu>
      );
    },
    [inviteQueryState]
  );

  const extraColumns = [
    {
      accessorKey: "action",
      header: "",
      cell: renderActionMenuCell,
    },
  ];

  const handleDetailsSubmit = useCallback(
    async (fields: PostAffiliationPayload) => {
      const saved = await submitAffiliation(fields, selectedAffiliation?.id);

      if (saved) {
        refetch();
        refetchIncompleteAffiliations();
      }
    },
    [selectedAffiliation, submitAffiliation]
  );

  return (
    <PageBodyContainer heading={tProfile("affiliationsTitle")}>
      <PageColumns>
        <PageColumnBody size={{ lg: 8 }}>
          <PageBody>
            <PageSection>
              <FormModal
                open={open}
                isDismissable
                onClose={() => {
                  setOpen(false);
                  setPrefillAffiliation(undefined);
                }}
                heading={
                  selectedAffiliation
                    ? tProfile("editAffiliationForm")
                    : tProfile("addAffiliationSelectOrganisationForm")
                }>
                <AffiliationsForm
                  entityId={user.id}
                  entityType={EntityType.USER}
                  onClose={() => {
                    setOpen(false);
                    setSelectedAffiliation(undefined);
                    setPrefillAffiliation(undefined);
                  }}
                  onSubmit={handleDetailsSubmit}
                  queryState={combinedQueryState}
                  initialValues={selectedAffiliation ?? prefillAffiliation}
                />
              </FormModal>
              <AffiliationEndDateModal
                open={!!endDateAffiliation}
                affiliation={endDateAffiliation}
                entityType={EntityType.USER}
                onClose={() => setEndDateAffiliation(undefined)}
                onSuccess={() => refetch()}
              />
              {incompleteAffiliations.length > 0 && (
                <Message
                  severity="warning"
                  sx={{
                    mb: 2,
                    "& .MuiAlert-action": { alignItems: "center", pt: 0 },
                  }}
                  action={
                    <Button
                      color="warning"
                      size="small"
                      onClick={() => {
                        setSelectedAffiliation(incompleteAffiliations[0]);
                        setPrefillAffiliation(undefined);
                        setOpen(true);
                      }}>
                      {tProfile("completeAffiliationButton")}
                    </Button>
                  }>
                  <MessageTitle>
                    {tProfile("completeAffiliationWarningTitle")}
                  </MessageTitle>
                  {tProfile("completeAffiliationWarning", {
                    organisationName:
                      incompleteAffiliations[0].organisation
                        ?.organisation_name ?? "",
                  })}
                  {incompleteAffiliations.length > 1 &&
                    ` ${tProfile("otherAffiliationsAlsoNeedThis", {
                      count: incompleteAffiliations.length - 1,
                    })}`}
                </Message>
              )}
              {unverifiedAffiliations.length > 0 && (
                <Message
                  severity="warning"
                  sx={{
                    mb: 2,
                    "& .MuiAlert-action": { alignItems: "center", pt: 0 },
                  }}
                  action={
                    <Button
                      color="warning"
                      size="small"
                      disabled={resendQueryState.isPending}
                      onClick={() =>
                        handleResendAffiliationEmail(unverifiedAffiliations[0])
                      }>
                      {tProfile("resendVerification")}
                    </Button>
                  }>
                  <MessageTitle>
                    {tProfile("completeAffiliationWarningTitle")}
                  </MessageTitle>
                  {tProfile("verifyAffiliationEmailWarning", {
                    organisationName:
                      unverifiedAffiliations[0].organisation
                        ?.organisation_name ?? "",
                  })}
                  {unverifiedAffiliations.length > 1 &&
                    ` ${tProfile("otherAffiliationsAlsoNeedThis", {
                      count: unverifiedAffiliations.length - 1,
                    })}`}
                </Message>
              )}
              <Typography sx={{ mb: 2 }}>
                {tProfile("affiliationsDescription")}
              </Typography>
              {affiliationsData && (
                <AffiliationsTable
                  t={t}
                  extraColumns={extraColumns}
                  data={affiliationsData}
                  queryState={getAffiliationsQueryState}
                  last_page={last_page}
                  total={total}
                  setPage={setPage}
                />
              )}
            </PageSection>

            <div>
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedAffiliation(undefined);
                  setPrefillAffiliation(undefined);
                  setOpen(true);
                }}>
                {tProfile("addAffiliation")}
              </Button>
            </div>

            <ProfileNavigationFooter
              previousHref={routes.profileResearcherExperience.path}
              nextHref={routes.profileResearcherTraining.path}
              nextStepText={tProfile("training")}
              isLoading={combinedQueryState.isLoading}
            />
          </PageBody>
        </PageColumnBody>
        <PageColumnDetails size={{ lg: 4 }}>
          <Guidance
            {...mockedResearcherAffiliationsGuidance}
            isCollapsible={false}
            infoWidth="100%"
            headingComponent={HeadingLevel.H2}
          />
        </PageColumnDetails>
      </PageColumns>
    </PageBodyContainer>
  );
}
