import { usePathname } from "@/i18n/routing";
import { fireEvent, render, screen } from "../../utils/testUtils";
import PageColumnDetails from "./PageColumnDetails";

const LABEL = "Validation status and manual checks";

const renderColumn = () =>
  render(
    <PageColumnDetails sticky stickyLabel={LABEL} preserveScroll>
      <div>Manual checks</div>
    </PageColumnDetails>
  );

const mockUsePathname = jest.mocked(usePathname);

const setPathname = (pathname: string) =>
  mockUsePathname.mockReturnValue(pathname);

const getRegion = () => screen.getByRole("region", { name: LABEL });

const scrollRegionTo = (scrollTop: number) => {
  const region = getRegion();
  region.scrollTop = scrollTop;
  fireEvent.scroll(region);
};

describe("<PageColumnDetails />", () => {
  it("keeps the sticky column scroll on sub-tab change with preserveScroll", () => {
    setPathname("/data-custodian/profile/projectUsers/2/affiliations");
    const { unmount } = renderColumn();
    scrollRegionTo(200);
    unmount();

    setPathname("/data-custodian/profile/projectUsers/2/projects");
    renderColumn();

    expect(getRegion().scrollTop).toBe(200);
  });

  it("does not carry the scroll over to a different User", () => {
    setPathname("/data-custodian/profile/projectUsers/3/affiliations");
    const { unmount } = renderColumn();
    scrollRegionTo(200);
    unmount();

    setPathname("/data-custodian/profile/projectUsers/4/affiliations");
    renderColumn();

    expect(getRegion().scrollTop).toBe(0);
  });
});
