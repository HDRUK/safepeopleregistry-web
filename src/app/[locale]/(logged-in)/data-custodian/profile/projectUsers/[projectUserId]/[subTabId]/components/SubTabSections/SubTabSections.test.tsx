import { useFeatures } from "@/components/FeatureProvider";
import { render, screen } from "@/utils/testUtils";
import { UserSubTabs } from "../../../../../consts/tabs";
import SubTabsSections from "./SubTabSections";

jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

const renderTabs = (isUserDeclarationsEnabled: boolean) => {
  (useFeatures as jest.Mock).mockReturnValue({ isUserDeclarationsEnabled });

  return render(
    <SubTabsSections projectUserId={5} subTabId={UserSubTabs.HISTORY} />
  );
};

describe("<SubTabsSections /> project user", () => {
  it("hides User declarations when the feature is off", () => {
    renderTabs(false);

    expect(screen.getByRole("tab", { name: "History" })).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "User declarations" })
    ).not.toBeInTheDocument();
  });

  it("links to the user's declaration when the feature is on", () => {
    renderTabs(true);

    expect(
      screen.getByRole("tab", { name: "User declarations" })
    ).toHaveAttribute(
      "href",
      expect.stringMatching(/\/projectUsers\/5\/user_declarations$/)
    );
  });
});
