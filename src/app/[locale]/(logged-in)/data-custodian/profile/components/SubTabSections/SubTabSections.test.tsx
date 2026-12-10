import { useFeatures } from "@/components/FeatureProvider";
import { render, screen } from "@/utils/testUtils";
import { ConfigurationSubTabs, PageTabs } from "../../consts/tabs";
import SubTabsSections from "./SubTabSections";

jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

const renderConfigurationTabs = (isUserDeclarationsEnabled: boolean) => {
  (useFeatures as jest.Mock).mockReturnValue({ isUserDeclarationsEnabled });

  return render(
    <SubTabsSections
      tabId={PageTabs.CONFIGURATION}
      subTabId={ConfigurationSubTabs.RULES}
    />
  );
};

describe("<SubTabsSections /> configuration", () => {
  it("hides User declarations when the feature is off", () => {
    renderConfigurationTabs(false);

    expect(screen.getByRole("tab", { name: "Webhooks" })).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "User declarations" })
    ).not.toBeInTheDocument();
  });

  it("shows User declarations after the manual checks when the feature is on", () => {
    renderConfigurationTabs(true);

    const tabs = screen.getAllByRole("tab").map(tab => tab.textContent);

    expect(tabs.indexOf("User declarations")).toBe(
      tabs.indexOf("Webhooks") - 1
    );
  });
});
