import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProjectsListTabs } from "@/consts/projects";
import { ROUTES } from "@/consts/router";
import { isSponsorship } from "@/flags";
import { SITE_NAME } from "@/utils/metadata";
import Page from "../../components/Page";
import { PageTabs } from "../../consts/tabs";

export const metadata: Metadata = {
  title: `Sponsored Projects | ${SITE_NAME}`,
  description:
    "View research projects your organisation has been requested to sponsor on Safe People Registry.",
};

async function SponsoredProjectsPage() {
  if (!(await isSponsorship())) {
    redirect(ROUTES.profileOrganisationProjects.path);
  }

  return (
    <Page
      params={{
        tabId: PageTabs.PROJECTS,
        projectsListTab: ProjectsListTabs.SPONSORED,
      }}
    />
  );
}

export default SponsoredProjectsPage;
