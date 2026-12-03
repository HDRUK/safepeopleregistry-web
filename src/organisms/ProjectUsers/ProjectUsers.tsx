"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import ListIcon from "@mui/icons-material/List";
import ViewColumnIconOutlined from "@mui/icons-material/ViewColumnOutlined";
import { Button } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import {
  ProjectAllUser,
  CustodianProjectUser,
  WithPaginatedQueryParms,
  WithRoutes,
} from "@/types/application";
import { Status } from "@/consts/application";
import { sortStatusArray } from "@/utils/application";
import ButtonToggle from "../../components/ButtonToggle";
import ErrorMessage from "../../components/ErrorMessage";
import Results from "../../components/Results";
import { SEARCH_PAGE_MAX_PER_PAGE } from "../../consts/search";
import useProjectEntity from "../../hooks/useProjectEntity";
import useQueryAlerts from "../../hooks/useQueryAlerts";
import { KanbanBoardHelperProps } from "../../modules/KanbanBoard";
import PageSection from "../../modules/PageSection";
import ProjectUsersFilters, {
  ProjectUsersFilterKeys,
} from "../../modules/ProjectUsersFilters";
import {
  putCustodianProjectUserQuery,
  usePaginatedCustodianProjectUsers,
} from "../../services/custodian_approvals";
import { EntityType } from "../../types/api";
import ProjectUsersBoard from "../ProjectUsersBoard";
import ProjectUsersList from "../ProjectUsersList";
import ProjectsAddUserModal from "../ProjectsAddUserModal";
import ProjectUsersActions from "./ProjectUsersActions";

const NAMESPACE_TRANSLATIONS_PROJECT_USERS = "Projects.Users";
const NAMESPACE_TRANSLATIONS_STATUS = "Application.Status";

const PROJECT_USER_FILTER_STATES = [
  Status.AFFILIATION_INFO_REQUIRED,
  Status.AFFILIATION_EMAIL_VERIFY,
];

type ProjectUsersListProps = WithPaginatedQueryParms<
  WithRoutes<{
    custodianId: number;
    projectId?: number;
    variant: EntityType;
    readOnly?: boolean;
  }>
>;

export default function ProjectUsers({
  custodianId,
  projectId,
  routes,
  variant,
  paginatedQueryParams,
  readOnly = false,
}: ProjectUsersListProps) {
  const t = useTranslations(NAMESPACE_TRANSLATIONS_PROJECT_USERS);
  const tStatus = useTranslations(NAMESPACE_TRANSLATIONS_STATUS);
  const queryClient = useQueryClient();
  const [invitedUsers, setInvitedUsers] = useState<ProjectAllUser[]>([]);

  const [showListView, setShowListView] = useState(
    readOnly || variant !== EntityType.CUSTODIAN
  );

  const [rollbackVersion, setRollbackVersion] = useState(0);

  const [showAddModal, setShowAddModal] = useState(false);

  const {
    query: {
      data: custodianProjectUsers,
      page,
      last_page,
      total,
      setPage,
      updateQueryParams,
      resetQueryParams,
      handleSortToggle,
      handleFieldToggle,
      refetch,
      queryParams,
      ...queryState
    },
    states,
    helpers: { isTransitionAllowed, itemsByTransitions, getAllowedTransitions },
  } = useProjectEntity({
    usePaginatedQuery: () =>
      usePaginatedCustodianProjectUsers(custodianId, {
        defaultQueryParams: {
          project_id: projectId,
        },
      }),
    variant: EntityType.USER,
  });

  const {
    mutateAsync: changeValidationStatus,
    ...updateValidationMutationState
  } = useMutation(putCustodianProjectUserQuery(custodianId));

  const { isError, isSuccess, reset } = updateValidationMutationState;

  useQueryAlerts(updateValidationMutationState, {
    successAlertProps: {
      onConfirm: async () => {
        queryClient.invalidateQueries({
          queryKey: ["getPaginatedCustodianProjectUsers", custodianId],
        });

        refetch();
      },
    },
    showOnlyError: !showListView,
  });

  const handleUpdateSafePeople = useCallback(
    async (id: number, status: string) => {
      try {
        await changeValidationStatus({
          params: {
            projectUserId: id,
          },
          payload: {
            status,
            comment: "status change",
          },
        });
      } catch {
        setRollbackVersion(Date.now());
      }
    },
    [showListView]
  );

  const handleInvite = (user: ProjectAllUser) => {
    setInvitedUsers([user, ...invitedUsers]);
  };

  useEffect(() => {
    updateQueryParams({
      per_page: !showListView
        ? SEARCH_PAGE_MAX_PER_PAGE
        : paginatedQueryParams.perPage,
    });

    refetch();
  }, [showListView, paginatedQueryParams]);

  const filterProps = {
    resetQueryParams,
    updateQueryParams,
    handleSortToggle,
    handleFieldToggle,
    queryParams,
    isTransitionAllowed,
  };

  const rewriteTransitions = (
    props: KanbanBoardHelperProps<CustodianProjectUser>
  ) => {
    const { slug } = props.data.model_state.state;

    let allowedTransitions = getAllowedTransitions(slug);

    if (slug === Status.INVITED) {
      allowedTransitions = [];
    }

    return allowedTransitions;
  };

  const updateQueryState = { isError, isSuccess, reset };

  const commonProps = useMemo(
    () => ({
      data: custodianProjectUsers,
      routes,
      itemsByTransitions,
      onMove: handleUpdateSafePeople,
      onDragEnd: handleUpdateSafePeople,
      actions: readOnly
        ? undefined
        : (props: KanbanBoardHelperProps<CustodianProjectUser>) => {
            return (
              <ProjectUsersActions
                onDelete={() => refetch()}
                onPrimaryContactChange={() => refetch()}
                t={t}
                tStatus={tStatus}
                onMoveClick={async (id, status) => {
                  handleUpdateSafePeople(id, status);
                }}
                allowedTransitions={rewriteTransitions(props)}
                {...props}
              />
            );
          },
      getAllowedTransitions,
      updateQueryState,
    }),
    [
      showListView,
      custodianProjectUsers,
      itemsByTransitions,
      routes,
      t,
      readOnly,
    ]
  );

  const listComponent = !showListView ? (
    <ProjectUsersBoard
      options={{
        isTransitionAllowed,
      }}
      rollbackVersion={rollbackVersion}
      {...commonProps}
    />
  ) : (
    <ProjectUsersList
      {...commonProps}
      total={total}
      last_page={last_page}
      page={page}
      setPage={setPage}
      isPaginated
      variant={variant}
      t={t}
      includeColumns={[
        "name",
        "projectRole",
        "projectName",
        "organisationName",
        "organisationStatus",
        "affiliationStatus",
        "status",
      ]}
    />
  );

  const searchedName = String(queryParams["name[]"] ?? "").trim();
  const isFilteredByStatus = !!queryParams.filter;

  const addMemberHint = readOnly ? "" : ` ${t("addNewMemberHint")}`;

  const getNoResultsMessage = () => {
    if (!projectId) return t("noResultsMessage");
    if (searchedName && isFilteredByStatus) {
      return t("noSearchAndFilterResultsMessageProject", {
        search: searchedName,
      });
    }
    if (searchedName) {
      return `${t("noSearchResultsMessageProject", { search: searchedName })}${addMemberHint}`;
    }
    if (isFilteredByStatus) return t("noFilterResultsMessageProject");

    return `${t("noResultsMessageProject")}${addMemberHint}`;
  };

  const statusFilters = useMemo(
    () => sortStatusArray(states.concat(PROJECT_USER_FILTER_STATES)),
    [states]
  );

  return (
    <>
      <PageSection>
        <ProjectUsersFilters
          statusList={statusFilters}
          includeFilters={
            !showListView
              ? []
              : [ProjectUsersFilterKeys.SORT, ProjectUsersFilterKeys.STATUS]
          }
          {...filterProps}>
          {!readOnly && variant === EntityType.CUSTODIAN && (
            <ButtonToggle
              toggleOffButtonProps={{
                startIcon: <ListIcon />,
                label: "Switch to list view",
              }}
              toggleOnButtonProps={{
                startIcon: <ViewColumnIconOutlined />,
                label: "Switch to board view",
              }}
              onToggle={setShowListView}
              sx={{ flexShrink: 0 }}
            />
          )}
          {!readOnly && variant !== EntityType.USER && projectId && (
            <Button
              startIcon={<AddIcon />}
              onClick={() => setShowAddModal(true)}>
              {variant === EntityType.ORGANISATION
                ? t("requestAddNewMemberButton")
                : t("addNewMemberButton")}
            </Button>
          )}
        </ProjectUsersFilters>
      </PageSection>

      {projectId && (
        <ProjectsAddUserModal
          invitedUsers={invitedUsers}
          onInvite={handleInvite}
          request={variant === EntityType.ORGANISATION}
          projectId={projectId}
          custodianId={custodianId}
          open={showAddModal}
          onClose={() => {
            setInvitedUsers([]);
            setShowAddModal(false);
          }}
        />
      )}

      <PageSection>
        <Results
          total={total}
          noResultsMessage={getNoResultsMessage()}
          errorMessage={<ErrorMessage t={t} tKey="errorMessage" />}
          queryState={queryState}>
          {/* note this is using paginated data */}
          {itemsByTransitions && listComponent}
        </Results>
      </PageSection>
    </>
  );
}
