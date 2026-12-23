import { ProjectsListTabs } from "@/consts/projects";
import { ROUTES } from "@/consts/router";
import { isSponsorship } from "@/flags";
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import { redirect } from "next/navigation";
import nextConfig from "../../../../../../../../next.config";
import { PageTabs } from "../../consts/tabs";
import SponsoredProjectsPage from "./page";

jest.mock("../../../../../../../flags", () => ({
  isSponsorship: jest.fn(),
}));

jest.mock("next-intl/plugin", () => () => (config: unknown) => config);

describe("<SponsoredProjectsPage />", () => {
  beforeEach(() => {
    (redirect as unknown as jest.Mock).mockClear();
  });

  it("redirects to the projects page when the feature is off", async () => {
    (isSponsorship as unknown as jest.Mock).mockResolvedValue(false);

    await SponsoredProjectsPage();

    expect(redirect).toHaveBeenCalledWith(
      ROUTES.profileOrganisationProjects.path
    );
  });

  it("opens the sponsored tab when the feature is on", async () => {
    (isSponsorship as unknown as jest.Mock).mockResolvedValue(true);

    const page = await SponsoredProjectsPage();

    expect(redirect).not.toHaveBeenCalled();
    expect(page.props.params).toEqual({
      tabId: PageTabs.PROJECTS,
      projectsListTab: ProjectsListTabs.SPONSORED,
    });
  });

  it("is not rewritten as if it were a project ID", async () => {
    const rewrites: { source: string; destination: string }[] =
      await nextConfig.rewrites();
    const getDestination = (path: string) =>
      rewrites.find(({ source }) => pathToRegexp(source).test(path))
        ?.destination;
    const projectsPath = `/en${ROUTES.profileOrganisationProjects.path}`;

    expect(getDestination(`${projectsPath}/1`)).toMatch(/safe-project$/);
    expect(
      getDestination(`/en${ROUTES.profileOrganisationProjectsSponsored.path}`)
    ).toBeUndefined();
  });
});
