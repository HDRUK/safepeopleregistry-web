import messages from "@/config/locales/en.json";
import { ConfigurationSubTabs } from "../../consts/tabs";

// SubPage looks up its Guidance panel by sub-tab id, and next-intl shows
// the raw key when an entry is missing, so every sub-tab needs one.
describe("<SubPage /> guidance", () => {
  const guidance = messages.CustodianProfile.guidance as Record<
    string,
    { infoTitle?: string; info?: string }
  >;

  it.each(Object.values(ConfigurationSubTabs))(
    "has guidance for the %s Configuration sub-tab",
    subTabId => {
      expect(guidance[subTabId]?.infoTitle).toBeTruthy();
      expect(guidance[subTabId]?.info).toBeTruthy();
    }
  );
});
