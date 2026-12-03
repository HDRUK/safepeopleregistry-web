import { EntityType } from "@/types/api";
import { render, userEvent } from "@/utils/testUtils";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { mock200Json, mockPagedResults } from "jest.utils";
import ProjectUsers from "./ProjectUsers";

jest.mock("@/organisms/ProjectUsersBoard", () => () => (
  <div>ProjectUsersBoard</div>
));

const defaultProps = {
  custodianId: 1,
  projectId: 2,
  routes: { name: { path: "/profile" } },
  variant: EntityType.CUSTODIAN,
  paginatedQueryParams: {
    perPage: 25,
  },
};

const setupTest = (props: { readOnly?: boolean } = {}) => {
  render(<ProjectUsers {...defaultProps} {...props} />);
};

const mockNoProjectUsers = ({ onlyWhenSearching = false } = {}) => {
  const defaultFetch = global.fetch.getMockImplementation();

  global.fetch.mockImplementation((url: string, init?: RequestInit) => {
    const isProjectUsersRequest = url.includes("/projectUsers?");
    const isNameSearch = /[?&]name/.test(url);

    if (isProjectUsersRequest && (!onlyWhenSearching || isNameSearch)) {
      return mock200Json(mockPagedResults([]));
    }

    return defaultFetch(url, init);
  });
};

describe("ProjectUsers", () => {
  it("renders the Kanban board by default", async () => {
    setupTest();

    await waitFor(() => {
      expect(screen.getByText("ProjectUsersBoard")).toBeInTheDocument();
    });
  });

  it("shows add user modal when add button is clicked", async () => {
    setupTest();

    const addButton = screen.getByText(/Add a new member/);
    fireEvent.click(addButton);

    expect(screen.getByTestId("form-modal")).toBeInTheDocument();
  });

  it("has the correct headers", async () => {
    setupTest();

    const toggleButton = screen.getByText("Switch to list view");
    fireEvent.click(toggleButton);

    const rows = await screen.findAllByRole("row");
    const thRow = within(rows[0]);

    await waitFor(() => {
      expect(thRow.getByText("Project role")).toBeInTheDocument();
    });

    expect(thRow.getByText("Project name")).toBeInTheDocument();
    expect(thRow.getByText("Name")).toBeInTheDocument();
    expect(thRow.getByText("Actions")).toBeInTheDocument();
    expect(thRow.getByText("Validation status")).toBeInTheDocument();
  });

  it("has the correct number of rows", async () => {
    setupTest();

    const toggleButton = screen.getByText("Switch to list view");
    fireEvent.click(toggleButton);

    const rows = await screen.findAllByRole("row");

    expect(rows).toHaveLength(2);
  });

  describe("when there are no results", () => {
    it("shows how to add a user when the project has no users", async () => {
      mockNoProjectUsers();
      setupTest();

      expect(
        await screen.findByText(/no users associated with this project/)
      ).toBeInTheDocument();
    });

    it("shows the no search match message when no users match the search", async () => {
      mockNoProjectUsers({ onlyWhenSearching: true });
      setupTest();

      const searchInput = screen.getByRole("textbox");
      await userEvent.type(searchInput, "Nobody{enter}");

      expect(
        await screen.findByText(/No users matching "Nobody"/)
      ).toBeInTheDocument();
    });

    it("shows the search and filter message when a filtered search has no match", async () => {
      mockNoProjectUsers({ onlyWhenSearching: true });
      setupTest();

      const toggleButton = screen.getByText("Switch to list view");
      fireEvent.click(toggleButton);

      await changeSelectValueByLabelText(
        /Filter by status/,
        "Email Verification Required",
        { component: "ActionList" }
      );
      await userEvent.keyboard("{Escape}");

      const searchInput = screen.getByRole("textbox");
      await userEvent.type(searchInput, "Jane{enter}");

      expect(
        await screen.findByText(
          /No users matching "Jane" were found with the selected filters/
        )
      ).toBeInTheDocument();
    });
  });

  describe("when read-only", () => {
    it("shows the list view only, with no kanban toggle", async () => {
      setupTest({ readOnly: true });

      expect(await screen.findAllByRole("row")).toHaveLength(2);
      expect(screen.queryByText("ProjectUsersBoard")).not.toBeInTheDocument();
      expect(screen.queryByText("Switch to list view")).not.toBeInTheDocument();
      expect(
        screen.queryByText("Switch to board view")
      ).not.toBeInTheDocument();
    });

    it("hides the add member button", () => {
      setupTest({ readOnly: true });

      expect(screen.queryByText(/Add a new member/)).not.toBeInTheDocument();
    });

    it("does not tell a view-only custodian to add a member when the project has no users", async () => {
      mockNoProjectUsers();
      setupTest({ readOnly: true });

      expect(
        await screen.findByText(/no users associated with this project/)
      ).toBeInTheDocument();
      expect(screen.queryByText(/add a new member/i)).not.toBeInTheDocument();
    });
  });
});
