import { useFeatures } from "@/components/FeatureProvider";
import { ROUTES } from "@/consts/router";
import { render, screen } from "@/utils/testUtils";
import { PageTabs } from "../../consts/tabs";
import TabsSections from "./TabsSections";

jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

jest.mock("@/services/affiliations", () => ({
  useIncompleteAffiliations: () => ({
    incompleteAffiliations: [],
    unverifiedAffiliations: [],
  }),
}));

describe("<TabsSections />", () => {
  it("hides the User declarations tab when the feature is off", () => {
    (useFeatures as jest.Mock).mockReturnValue({
      isUserDeclarationsEnabled: false,
    });

    render(<TabsSections tabId={PageTabs.HOME} />);

    expect(screen.getByRole("tab", { name: "Training" })).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "User declarations" })
    ).not.toBeInTheDocument();
  });

  it("shows the User declarations tab between Training and Projects", () => {
    (useFeatures as jest.Mock).mockReturnValue({
      isUserDeclarationsEnabled: true,
    });

    render(<TabsSections tabId={PageTabs.USER_DECLARATIONS} />);

    const tabs = screen.getAllByRole("tab").map(tab => tab.textContent);
    const index = tabs.indexOf("User declarations");

    expect(tabs[index - 1]).toBe("Training");
    expect(tabs[index + 1]).toBe("Projects");
    expect(
      screen.getByRole("tab", { name: "User declarations" })
    ).toHaveAttribute(
      "href",
      expect.stringMatching(
        new RegExp(`${ROUTES.profileResearcherUserDeclarations.path}$`)
      )
    );
  });
});
