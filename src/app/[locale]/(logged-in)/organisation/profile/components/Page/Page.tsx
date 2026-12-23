import { ProjectsListTabs } from "@/consts/projects";
import { PageBodyContainer } from "@/modules";
import { PageTabs } from "../../consts/tabs";
import TabsContents from "../TabsContents";

interface PageProps {
  params: {
    tabId: PageTabs;
    projectsListTab?: ProjectsListTabs;
  };
  pageTitle?: string;
}

async function Page({ params, pageTitle }: PageProps) {
  const { tabId, projectsListTab } = await params;

  return (
    <PageBodyContainer heading={pageTitle ?? ""}>
      <TabsContents tabId={tabId} projectsListTab={projectsListTab} />
    </PageBodyContainer>
  );
}

export default Page;
