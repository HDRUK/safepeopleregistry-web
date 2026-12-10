"use client";

import UserDetails from "@/components/UserDetails";
import useIsCustodianViewOnly from "@/hooks/useIsCustodianViewOnly";
import { UserGroup } from "@/consts/user";
import { useStore } from "@/data/store";
import {
  PageBody,
  PageBodyContainer,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
} from "@/modules";
import ActionValidationPanel from "@/organisms/ActionValidationPanel";
import { ActionValidationVariants } from "@/organisms/ActionValidationPanel/ActionValidationPanel";
import StatusPanel from "@/organisms/StatusPanel";
import { getCustodianProjectUserQuery } from "@/services/custodian_approvals";
import { getUserQuery } from "@/services/users";
import { getCustodianProjectUserValidationLogsQuery } from "@/services/validation_logs";
import { toCamelCase } from "@/utils/string";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useEffect } from "react";
import { UserSubTabs } from "../../../../../consts/tabs";
import SubTabsSections from "../SubTabSections";
import SubTabsContents from "../SubsTabContents";
import { useParams } from "next/navigation";
import BackToResultsButton from "@/components/BackToResultsButton";

interface CustodianProjectUserProps {
  projectUserId: number;
  subTabId: UserSubTabs;
}

const NAMESPACE_TRANSLATION_CUSTODIAN_PROJECT_USER = "CustodianProfile.User";

function CustodianProjectUser({
  projectUserId,
  subTabId,
}: CustodianProjectUserProps) {
  const t = useTranslations(NAMESPACE_TRANSLATION_CUSTODIAN_PROJECT_USER);
  const custodian = useStore(state => state.getCustodian());
  const isViewOnly = useIsCustodianViewOnly();
  const queryClient = useQueryClient();
  const params = useParams<{ projectUserId: string }>();

  const {
    data: custodianProjectUser,
    isFetched: isFetchedCustodianProjectUser,
  } = useQuery(getCustodianProjectUserQuery(custodian?.id, projectUserId));

  const { project_has_user: projectUser } = custodianProjectUser?.data || {};

  const { registry, project } = projectUser || {};

  const { data: userData, isFetched } = useQuery({
    ...getUserQuery(registry?.user?.id as number),
    enabled: !!registry?.user?.id,
  });

  if (userData?.data.user_group !== UserGroup.USERS && isFetched) {
    notFound();
  }

  const { data: validationLogs, ...queryState } = useQuery({
    ...getCustodianProjectUserValidationLogsQuery(
      custodian?.id as number,
      project?.id as number,
      registry?.id as number
    ),
    enabled: !!registry?.id,
  });

  if (!project && !projectUser && isFetchedCustodianProjectUser) {
    notFound();
  }

  const { user, setUser, setProject, setProjectUser } = useStore(state => ({
    user: state.getCurrentUser(),
    setUser: state.setCurrentUser,
    setProject: state.setCurrentProject,
    setProjectUser: state.setCurrentProjectUser,
  }));

  const handleStatusUpdate = () => {
    queryClient.refetchQueries({
      queryKey: ["getCustodianStatus", custodian?.id, +projectUserId],
    });
  };

  useEffect(() => {
    if (projectUser) setProjectUser(projectUser);
  }, [projectUser]);

  useEffect(() => {
    if (project) setProject(project);
  }, [project]);

  useEffect(() => {
    if (userData?.data) setUser(userData.data);
  }, [userData]);
  return (
    user &&
    registry && (
      <>
        <BackToResultsButton
          label={t("backToUsers")}
          ignorePathSegment={`/projectUsers/${params.projectUserId}`}
        />

        <PageBodyContainer
          heading={
            <>
              {t("heading", {
                projectTitle: project?.title,
              })}
            </>
          }>
          <PageColumns>
            <PageColumnBody size={{ lg: 8 }}>
              <UserDetails projectUser={projectUser} />

              <SubTabsSections
                projectUserId={projectUserId}
                subTabId={subTabId}
              />
              <PageBody heading={t(toCamelCase(subTabId))}>
                <SubTabsContents registryId={registry.id} subTabId={subTabId} />
              </PageBody>
            </PageColumnBody>
            <PageColumnDetails
              size={{ lg: 4 }}
              sticky
              stickyLabel={t("validationPanelLabel")}
              preserveScroll>
              <StatusPanel variant={ActionValidationVariants.ProjectUser} />
              <ActionValidationPanel
                variant={ActionValidationVariants.ProjectUser}
                readOnly={isViewOnly}
                queryState={queryState}
                logs={validationLogs?.data || []}
                onStatusChange={handleStatusUpdate}
              />
            </PageColumnDetails>
          </PageColumns>
        </PageBodyContainer>
      </>
    )
  );
}

export default CustodianProjectUser;
