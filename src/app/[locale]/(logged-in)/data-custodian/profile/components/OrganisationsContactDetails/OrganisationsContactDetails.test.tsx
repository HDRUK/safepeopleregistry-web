import {
  mockedOrganisation,
  mockedSubsidiary,
} from "@/mocks/data/organisation";
import {
  commonAccessibilityTests,
  render,
  screen,
  within,
} from "@/utils/testUtils";
import { mockUseStore } from "jest.setup";
import OrganisationsContactDetails from "./OrganisationsContactDetails";

const PARENT_NAME = "Parent Organisation Ltd";
const SUBSIDIARY_NAME = "UK Subsidiary Ltd";

const setupTest = (subsidiaries: ReturnType<typeof mockedSubsidiary>[]) => {
  const organisation = mockedOrganisation({ subsidiaries });

  mockUseStore({
    getCurrentOrganisation: () => organisation,
    getCurrentProjectOrganisation: () => ({ organisation }),
  });

  return render(<OrganisationsContactDetails />);
};

describe("<OrganisationsContactDetails />", () => {
  it("shows the parent organisation under the Parent heading only", () => {
    setupTest([
      mockedSubsidiary({ id: 1, name: PARENT_NAME, is_parent: true }),
      mockedSubsidiary({ id: 2, name: SUBSIDIARY_NAME, is_parent: false }),
    ]);

    const parentSection = screen.getByRole("region", { name: "Parent" });
    const subsidiariesSection = screen.getByRole("region", {
      name: "UK subsidiaries",
    });

    expect(within(parentSection).getByText(PARENT_NAME)).toBeInTheDocument();
    expect(
      within(parentSection).queryByText(SUBSIDIARY_NAME)
    ).not.toBeInTheDocument();

    expect(
      within(subsidiariesSection).getByText(SUBSIDIARY_NAME)
    ).toBeInTheDocument();
    expect(
      within(subsidiariesSection).queryByText(PARENT_NAME)
    ).not.toBeInTheDocument();
  });

  it("treats a record without is_parent as a subsidiary", () => {
    setupTest([mockedSubsidiary({ id: 3, name: SUBSIDIARY_NAME })]);

    expect(
      within(screen.getByRole("region", { name: "UK subsidiaries" })).getByText(
        SUBSIDIARY_NAME
      )
    ).toBeInTheDocument();
  });

  it("shows empty messages when there is no parent or subsidiary", () => {
    setupTest([]);

    expect(
      screen.getByText("No parent organisation has been added")
    ).toBeInTheDocument();
    expect(
      screen.getByText("No UK subsidiaries have been added")
    ).toBeInTheDocument();
  });

  it("does not show edit or delete actions", () => {
    setupTest([
      mockedSubsidiary({ id: 1, name: PARENT_NAME, is_parent: true }),
      mockedSubsidiary({ id: 2, name: SUBSIDIARY_NAME }),
    ]);

    expect(screen.queryByTitle(/edit/i)).not.toBeInTheDocument();
    expect(screen.queryByTitle(/delete/i)).not.toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    commonAccessibilityTests(
      setupTest([
        mockedSubsidiary({ id: 1, name: PARENT_NAME, is_parent: true }),
        mockedSubsidiary({ id: 2, name: SUBSIDIARY_NAME }),
      ])
    );
  });
});
