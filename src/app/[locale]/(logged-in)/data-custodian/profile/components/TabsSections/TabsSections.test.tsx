import { ROUTES } from "@/consts/router";
import { render, screen } from "@/utils/testUtils";
import { PageTabs } from "../../consts/tabs";
import TabsSections from "./TabsSections";

describe("<TabsSections />", () => {
  it.each([
    { name: "Home", path: `/en${ROUTES.profileCustodianHome.path}` },
    { name: "Users", path: `/en${ROUTES.profileCustodianUsers.path}` },
    { name: "Team", path: `/en${ROUTES.profileCustodianContacts.path}` },
  ])("has the correct path $s", ({ name, path }) => {
    render(<TabsSections tabId={name as PageTabs} />);

    const tab = screen.getByRole("tab", {
      name,
    });

    expect(tab).toHaveAttribute("href", path);
  });
});

describe("<TabsSections /> data access requests", () => {
  const env = process.env;

  afterEach(() => {
    process.env = env;
  });

  it("links to the custodian's data access requests when the DAM is set up", () => {
    process.env = { ...env, NEXT_PUBLIC_DAM_API_URL: "http://dam.test/api/v1" };
    render(<TabsSections tabId={PageTabs.DATA_ACCESS_REQUESTS} />);

    expect(
      screen.getByRole("tab", { name: "Data access requests" })
    ).toHaveAttribute(
      "href",
      `/en${ROUTES.profileCustodianDataAccessRequests.path}`
    );
  });

  it("leaves it out when it isn't", () => {
    process.env = { ...env, NEXT_PUBLIC_DAM_API_URL: "" };
    render(<TabsSections tabId={PageTabs.HOME} />);

    expect(
      screen.queryByRole("tab", { name: "Data access requests" })
    ).not.toBeInTheDocument();
  });
});
