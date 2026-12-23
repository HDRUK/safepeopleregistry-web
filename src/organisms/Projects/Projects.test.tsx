import { useFeatures } from "@/components/FeatureProvider";
import { ProjectsListTabs } from "@/consts/projects";
import useIsCustodianViewOnly from "@/hooks/useIsCustodianViewOnly";
import { EntityType } from "@/types/api";
import { mockedProject } from "@/mocks/data/project";
import { mock200Json, mockPagedResults } from "jest.utils";
import {
  commonAccessibilityTests,
  render,
  screen,
  userEvent,
  waitFor,
} from "../../utils/testUtils";
import Projects from ".";

jest.mock("@/hooks/useIsCustodianViewOnly");
jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

beforeEach(() => {
  (useFeatures as jest.Mock).mockReturnValue({ isSponsorship: false });
});

const renderProjects = ({ variant }: { variant: EntityType }) =>
  render(<Projects variant={variant} />);

const mockNoProjects = ({ onlyWhenSearching = false } = {}) => {
  const defaultFetch = global.fetch.getMockImplementation();

  global.fetch.mockImplementation((url: string, init?: RequestInit) => {
    const isProjectsRequest = url.includes("/custodians/1/projects");
    const isTitleSearch = /[?&]title/.test(url);

    if (isProjectsRequest && (!onlyWhenSearching || isTitleSearch)) {
      return mock200Json(mockPagedResults([]));
    }

    return defaultFetch(url, init);
  });
};

describe("Organisation Projects", () => {
  it("display 10 projects", async () => {
    const { getAllByRole, getByText } = renderProjects({
      variant: EntityType.ORGANISATION,
    });

    await waitFor(() => {
      expect(getByText("Project Name")).toBeInTheDocument();
      const rows = getAllByRole("row");
      expect(rows.slice(1).length).toBe(10);
    });
  });

  it("has no accessibility violations", async () => {
    commonAccessibilityTests(
      renderProjects({ variant: EntityType.ORGANISATION })
    );
  });
});

describe("Organisation Projects with sponsorship", () => {
  const SPONSORED_TITLE = "Sponsored asthma study";

  const mockSponsoredProjects = () => {
    const defaultFetch = global.fetch.getMockImplementation();

    global.fetch.mockImplementation((url: string, init?: RequestInit) => {
      if (url.includes("/organisations/1/projects/sponsorships")) {
        const isTitleSearch = /[?&]title/.test(url);

        return mock200Json(
          mockPagedResults(
            isTitleSearch
              ? []
              : [mockedProject({ id: 99, title: SPONSORED_TITLE })]
          )
        );
      }

      return defaultFetch(url, init);
    });
  };

  const renderWithSponsorship = ({
    isSponsorship = true,
    currentTab,
  }: { isSponsorship?: boolean; currentTab?: ProjectsListTabs } = {}) => {
    (useFeatures as jest.Mock).mockReturnValue({ isSponsorship });
    mockSponsoredProjects();

    return render(
      <Projects
        variant={EntityType.ORGANISATION}
        includeSponsorship
        currentTab={currentTab}
      />
    );
  };

  it("leads with the projects tab and hides sponsored projects", async () => {
    renderWithSponsorship();

    const [firstTab, secondTab] = await screen.findAllByRole("tab");
    expect(firstTab).toHaveAccessibleName("Projects");
    expect(firstTab).toHaveAttribute("aria-selected", "true");
    expect(secondTab).toHaveAccessibleName("Sponsored Projects");

    expect(
      screen.getByText("Projects where your Users have been added.")
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getAllByRole("row").slice(1)).toHaveLength(10)
    );
    expect(screen.queryByText(SPONSORED_TITLE)).not.toBeInTheDocument();
  });

  it("links each tab to its own page", async () => {
    renderWithSponsorship();

    const [projectsTab, sponsoredTab] = await screen.findAllByRole("tab");

    expect(projectsTab.getAttribute("href")).toMatch(/\/projects$/);
    expect(sponsoredTab.getAttribute("href")).toMatch(/\/projects\/sponsored$/);
  });

  it("shows only sponsored projects on the sponsored tab", async () => {
    renderWithSponsorship({ currentTab: ProjectsListTabs.SPONSORED });

    expect(
      await screen.findByRole("tab", { name: "Sponsored Projects" })
    ).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText("Projects that you have been requested to Sponsor.")
    ).toBeInTheDocument();
    expect(await screen.findByText(SPONSORED_TITLE)).toBeInTheDocument();
    expect(screen.getAllByRole("row").slice(1)).toHaveLength(1);
  });

  it("searches sponsored projects on the sponsored tab", async () => {
    renderWithSponsorship({ currentTab: ProjectsListTabs.SPONSORED });

    await userEvent.type(await screen.findByRole("textbox"), "Nothing{enter}");

    expect(
      await screen.findByText(/No projects matching "Nothing"/)
    ).toBeInTheDocument();
  });

  it("shows a single list without tabs when the feature is off", async () => {
    (global.fetch as jest.Mock).mockClear();
    renderWithSponsorship({ isSponsorship: false });

    await waitFor(() =>
      expect(screen.getAllByRole("row").slice(1)).toHaveLength(10)
    );
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalledWith(
      expect.stringContaining("/projects/sponsorships"),
      expect.anything()
    );
  });

  it("has no accessibility violations", async () => {
    const rendered = renderWithSponsorship();
    await screen.findAllByRole("row");

    await commonAccessibilityTests(rendered);
  });
});

describe("Custodian Projects", () => {
  it("display 5 projects", async () => {
    const { getAllByRole, getByText } = renderProjects({
      variant: EntityType.CUSTODIAN,
    });

    await waitFor(() => {
      expect(getByText("Project Name")).toBeInTheDocument();
      const rows = getAllByRole("row");
      expect(rows.slice(1).length).toBe(5);
    });
  });

  it("has no accessibility violations", async () => {
    commonAccessibilityTests(renderProjects({ variant: EntityType.CUSTODIAN }));
  });

  describe("when there are no results", () => {
    it("shows how to add a project when there are no projects", async () => {
      mockNoProjects();
      renderProjects({ variant: EntityType.CUSTODIAN });

      expect(
        await screen.findByText(/there are no projects yet/)
      ).toBeInTheDocument();
    });

    it("does not tell a view-only custodian to add a project when there are no projects", async () => {
      (useIsCustodianViewOnly as jest.Mock).mockReturnValue(true);
      mockNoProjects();
      renderProjects({ variant: EntityType.CUSTODIAN });

      expect(
        await screen.findByText(/no projects to show yet/)
      ).toBeInTheDocument();
      expect(screen.queryByText(/Add new project/)).not.toBeInTheDocument();

      (useIsCustodianViewOnly as jest.Mock).mockReturnValue(false);
    });

    it("shows the no search match message when no projects match the search", async () => {
      mockNoProjects({ onlyWhenSearching: true });
      renderProjects({ variant: EntityType.CUSTODIAN });

      const searchInput = screen.getByRole("textbox");
      await userEvent.type(searchInput, "Nothing{enter}");

      expect(
        await screen.findByText(/No projects matching "Nothing"/)
      ).toBeInTheDocument();
    });

    it("shows the search and filter message when a filtered search has no match", async () => {
      mockNoProjects({ onlyWhenSearching: true });
      renderProjects({ variant: EntityType.CUSTODIAN });

      await changeSelectValueByLabelText(/Filter by status/, "Approved", {
        component: "ActionList",
      });
      await userEvent.keyboard("{Escape}");

      const searchInput = screen.getByRole("textbox");
      await userEvent.type(searchInput, "Nothing{enter}");

      expect(
        await screen.findByText(
          /No projects matching "Nothing" were found with the selected filters/
        )
      ).toBeInTheDocument();
    });
  });
});

describe("User Projects", () => {
  it("display 7 projects", async () => {
    const { getAllByRole, getByText } = renderProjects({
      variant: EntityType.USER,
    });

    await waitFor(() => {
      expect(getByText("Project Name")).toBeInTheDocument();
      const rows = getAllByRole("row");
      expect(rows.slice(1).length).toBe(7);
    });
  });

  it("has no accessibility violations", async () => {
    commonAccessibilityTests(renderProjects({ variant: EntityType.USER }));
  });
});
