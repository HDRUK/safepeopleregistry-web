"use client";

import StatusList from "@/components/StatusList";
import useIsCustodianViewOnly from "@/hooks/useIsCustodianViewOnly";
import { Status } from "@/consts/application";
import { useStore } from "@/data/store";
import {
  PageBodyContainer,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
} from "@/modules";
import ActionValidationPanel from "@/organisms/ActionValidationPanel";
import { ActionValidationVariants } from "@/organisms/ActionValidationPanel/ActionValidationPanel";
import { getCustodianProjectOrganisationQuery } from "@/services/custodian_approvals";
import { getOrganisationQuery } from "@/services/organisations";
import { getCustodianOrganisationValidationLogsQuery } from "@/services/validation_logs";
import { useQuery } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { useEffect } from "react";
import OrganisationDetailsSlim from "@/modules/OrganisationDetailsSlim";
import { OrganisationsSubTabs } from "../../../../../consts/tabs";
import SubTabsContents from "../SubsTabContents";
import SubTabsSections from "../SubTabSections";
import { useTranslations } from "next-intl";
import BackToResultsButton from "@/components/BackToResultsButton";

interface CustodianProjectUserProps {
  projectOrganisationId: number;
  subTabId: OrganisationsSubTabs;
}

const NAMESPACE_TRANSLATION_CUSTODIAN_ORGANISATION =
  "CustodianProfile.Organisation";

function CustodianProjectOrganisation({
  projectOrganisationId,
  subTabId,
}: CustodianProjectUserProps) {
  const custodian = useStore(state => state.getCustodian());
  const isViewOnly = useIsCustodianViewOnly();
  const t = useTranslations(NAMESPACE_TRANSLATION_CUSTODIAN_ORGANISATION);

  const {
    data: custodianProjectOrganisation,
    isFetched: isFetchedCustodianProjectOrganisation,
    refetch,
  } = useQuery(
    getCustodianProjectOrganisationQuery(
      custodian?.id as number,
      projectOrganisationId
    )
  );

  const { project_organisation: projectOrganisation, model_state: state } =
    custodianProjectOrganisation?.data || {};

  const { data: organisationData, isFetched } = useQuery({
    ...getOrganisationQuery(
      custodianProjectOrganisation?.data.project_organisation.organisation
        .id as number
    ),
    enabled: isFetchedCustodianProjectOrganisation,
  });

  if (!organisationData?.data && isFetched) {
    notFound();
  }

  const { organisation, setOrganisation, setProjectOrganisation } = useStore(
    state => ({
      organisation: state.getCurrentOrganisation(),
      setOrganisation: state.setCurrentOrganisation,
      setProjectOrganisation: state.setCurrentProjectOrganisation,
    })
  );

  const { data: validationLogs, ...queryState } = useQuery({
    ...getCustodianOrganisationValidationLogsQuery(
      custodian?.id as number,
      organisation?.id as number
    ),
    enabled: !!organisation?.id,
  });

  useEffect(() => {
    if (projectOrganisation) setProjectOrganisation(projectOrganisation);
  }, [projectOrganisation]);

  useEffect(() => {
    if (organisationData?.data) setOrganisation(organisationData.data);
  }, [organisationData]);

  const projectTitle =
    custodianProjectOrganisation?.data.project_organisation.project.title;

  return (
    organisation && (
      <>
        <BackToResultsButton
          label={t("backToOrganisations")}
          fixedHref="/data-custodian/profile/projectOrganisations"
        />
        <PageBodyContainer heading={projectTitle}>
          <PageColumns>
            <PageColumnBody size={{ lg: 8 }}>
              <OrganisationDetailsSlim
                organisation={
                  custodianProjectOrganisation?.data.project_organisation
                    .organisation
                }
              />

              <SubTabsSections
                projectOrganisationId={projectOrganisationId}
                subTabId={subTabId}
              />
              <SubTabsContents subTabId={subTabId} />
            </PageColumnBody>
            <PageColumnDetails
              size={{ lg: 4 }}
              sticky
              stickyLabel={t("validationPanelLabel")}
              preserveScroll>
              <StatusList
                organisationStatus={state?.state.slug || Status.NONE}
              />
              <ActionValidationPanel
                variant={ActionValidationVariants.Organisation}
                readOnly={isViewOnly}
                queryState={queryState}
                logs={validationLogs?.data || []}
                onStatusChange={refetch}
              />
            </PageColumnDetails>
          </PageColumns>
        </PageBodyContainer>
      </>
    )
  );
}

export default CustodianProjectOrganisation;
