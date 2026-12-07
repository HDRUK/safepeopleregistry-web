import Guidance from "@/components/Guidance";
import StatusList from "@/components/StatusList";
import { useStore } from "@/data/store";
import { mockedSafeProjectGuidanceProps } from "@/mocks/data/cms";
import {
  PageBodyContainer,
  PageColumnBody,
  PageColumnDetails,
  PageColumns,
} from "@/modules";
import { ResearcherProject } from "@/types/application";
import { getSponsor, getSponsorshipStatus } from "@/utils/application";
import { useEffect } from "react";
import { useFeatures } from "@/components/FeatureProvider";
import DataAccessRequest from "@/organisms/DataAccessRequest";
import { PageTabs, ProjectsSubTabs } from "../../consts/tabs";
import SubTabsSections from "../SubTabSections";
import SubTabsContents from "../SubsTabContents";

interface PageProps {
  projectData: ResearcherProject;
  params: {
    subTabId: ProjectsSubTabs;
    id?: number;
  };
}

export default function SubPageProjects({ params, projectData }: PageProps) {
  const tabId = PageTabs.PROJECTS;

  const { isSponsorship } = useFeatures();
  const [project, setProject] = useStore(state => [
    state.getCurrentProject(),
    state.setCurrentProject,
  ]);

  useEffect(() => {
    setProject(projectData);
  }, [projectData]);

  const guidance = mockedSafeProjectGuidanceProps;
  const sponsorshipStatus = getSponsorshipStatus(getSponsor(project), project);

  return (
    project && (
      <PageBodyContainer
        heading={`${projectData.title} (${projectData.unique_id})`}>
        <PageColumns>
          <PageColumnBody size={{ lg: 8 }}>
            <SubTabsSections id={project.id} tabId={tabId} {...params} />
            <SubTabsContents tabId={tabId} {...params} />
          </PageColumnBody>
          <PageColumnDetails size={{ lg: 4 }}>
            <StatusList
              projectStatus={project?.model_state?.state?.slug}
              validationStatus={
                project?.custodian_has_project_user?.[0].model_state.state.slug
              }
              sponsorshipStatus={isSponsorship && sponsorshipStatus}
            />
            <DataAccessRequest projectId={project.id} />
            <Guidance {...guidance} isCollapsible={false} infoWidth="100%" />
          </PageColumnDetails>
        </PageColumns>
      </PageBodyContainer>
    )
  );
}
