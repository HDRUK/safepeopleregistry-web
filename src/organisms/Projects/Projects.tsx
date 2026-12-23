"use client";

import { ProjectsListTabs } from "@/consts/projects";
import { usePagedSponsoredProjectsQuery } from "@/services/organisations";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useFeatures } from "../../components/FeatureProvider";
import { StoreState, useStore } from "../../data/store";
import useColumns from "../../hooks/useColumns";
import useIsCustodianViewOnly from "../../hooks/useIsCustodianViewOnly";
import PageSection from "../../modules/PageSection";
import ProjectsFilters from "../../modules/ProjectsFilters";
import ProjectsTable from "../../modules/ProjectsTable";
import SubTabs from "../../modules/SubTabs";
import useEntityProjectsQuery from "../../services/projects/useEntityProjectsQuery";
import { EntityType } from "../../types/api";
import {
  Custodian,
  Organisation,
  ResearcherProject,
  User,
} from "../../types/application";
import { renderProjectNameCell } from "../../utils/cells";

const NAMESPACE_TRANSLATIONS_PROJECTS = "Projects";

type VariantConfig = {
  getEntity: (store: StoreState) => Custodian | Organisation | User | undefined;
};

const variantConfig: Record<EntityType, VariantConfig> = {
  [EntityType.ORGANISATION]: {
    getEntity: store => store.getOrganisation(),
  },
  [EntityType.CUSTODIAN]: {
    getEntity: store => store.getCustodian(),
  },
  [EntityType.USER]: {
    getEntity: store => store.getUser(),
  },
};

interface ProjectsProps {
  variant: EntityType;
  entityId?: number;
  includeSponsorship?: boolean;
  currentTab?: ProjectsListTabs;
}

export default function Projects({
  variant,
  entityId,
  includeSponsorship,
  currentTab = ProjectsListTabs.PROJECTS,
}: ProjectsProps) {
  const t = useTranslations(NAMESPACE_TRANSLATIONS_PROJECTS);
  const routes = useStore(state => state.getApplication().routes);
  const { createDefaultColumn } = useColumns<ResearcherProject>({
    t,
  });

  const { isSponsorship } = useFeatures();
  const store = useStore();
  const entity = variantConfig[variant]?.getEntity(store);
  const defaultEntityId = entityId || entity?.id;
  const isViewOnly = useIsCustodianViewOnly();

  const showSponsorship = !!includeSponsorship && !!isSponsorship;
  const isSponsoredTab =
    showSponsorship && currentTab === ProjectsListTabs.SPONSORED;

  const projectsQuery = useEntityProjectsQuery(defaultEntityId, {
    variant,
    queryKeyBase: ["getProjects"],
    enabled: !!defaultEntityId && !isSponsoredTab,
  });

  const sponsorshipQuery = usePagedSponsoredProjectsQuery(defaultEntityId, {
    queryKeyBase: ["getSponsoredProjects"],
    enabled: !!defaultEntityId && isSponsoredTab,
  });

  const {
    data: projectsData,
    last_page,
    total,
    setPage,
    updateQueryParams,
    resetQueryParams,
    handleSortToggle,
    handleFieldToggle,
    queryParams,
    ...queryState
  } = isSponsoredTab ? sponsorshipQuery : projectsQuery;

  const searchedTitle = String(queryParams["title[]"] ?? "").trim();
  const isFiltered = !!queryParams.filter || !!queryParams.active;

  const getNoResultsMessage = () => {
    if (searchedTitle && isFiltered) {
      return t("noSearchAndFilterResultsProjects", { search: searchedTitle });
    }
    if (searchedTitle) {
      return t("noSearchResultsProjects", { search: searchedTitle });
    }
    if (isFiltered) return t("noFilterResultsProjects");
    if (variant === EntityType.CUSTODIAN && !isViewOnly) {
      return t("noProjectsCustodian");
    }

    return t("noProjects");
  };

  const extraColumns: ColumnDef<ResearcherProject>[] = useMemo(
    () => [
      createDefaultColumn("title", {
        cell: info => {
          let route = null;

          switch (variant) {
            case EntityType.ORGANISATION:
              route = routes.profileOrganisationProjectsSafeProject;
              break;
            case EntityType.CUSTODIAN:
              route = routes.profileCustodianProjectsSafeProject;
              break;
            case EntityType.USER:
              route = routes.profileResearcherProjectsSafeProject;
              break;
            default:
              route = null;
          }
          return renderProjectNameCell(info, route.path);
        },
      }),
    ],
    [variant]
  );

  return (
    <>
      <PageSection>
        <ProjectsFilters
          queryParams={queryParams}
          updateQueryParams={updateQueryParams}
          resetQueryParams={resetQueryParams}
          handleSortToggle={handleSortToggle}
          handleFieldToggle={handleFieldToggle}
        />
      </PageSection>
      {showSponsorship && (
        <SubTabs
          current={currentTab}
          tabs={[
            {
              label: t("projects"),
              value: ProjectsListTabs.PROJECTS,
              href: routes.profileOrganisationProjects.path,
            },
            {
              label: t("sponsoredProjectsTitle"),
              value: ProjectsListTabs.SPONSORED,
              href: routes.profileOrganisationProjectsSponsored.path,
            },
          ]}
        />
      )}
      <PageSection
        data-cy={isSponsoredTab ? "projects-sponsorship" : "projects"}
        description={
          showSponsorship &&
          t(
            isSponsoredTab
              ? "sponsoredProjectsDescription"
              : "ownProjectsDescription"
          )
        }>
        <ProjectsTable
          total={total}
          noResultsMessage={getNoResultsMessage()}
          last_page={last_page}
          setPage={setPage}
          data={projectsData}
          queryState={queryState}
          isPaginated
          extraColumns={extraColumns}
          t={t}
          variant={variant}
          includeColumns={[
            "title",
            "laySummary",
            "startDate",
            "endDate",
            "users",
            "status",
            isSponsoredTab ? "sponsorshipStatus" : "organisationStatus",
            "validationStatus",
          ]}
          paginationProps={{
            "aria-label": isSponsoredTab
              ? "Sponsored projects table pagination"
              : "Projects table pagination",
          }}
          entity={entity}
        />
      </PageSection>
    </>
  );
}
