import postDataAccessModuleCustodianSession from "@/app/actions/data_access_requests/postDataAccessModuleCustodianSession";
import postDataAccessModuleCustodianSettings from "@/app/actions/data_access_requests/postDataAccessModuleCustodianSettings";
import { useRouter } from "@/i18n/routing";
import { fireEvent, render, screen, waitFor } from "@/utils/testUtils";
import CustodianDataAccessRequests from "./CustodianDataAccessRequests";

jest.mock(
  "@/app/actions/data_access_requests/postDataAccessModuleCustodianSession"
);
jest.mock(
  "@/app/actions/data_access_requests/postDataAccessModuleCustodianSettings"
);

// The DAM's embedded custodian screens, reduced to what the host relies on.
let damGetToken: () => Promise<string | null | undefined>;
let damNavigate: (href: string) => void;
jest.mock(
  "@hdruk/data-access-module",
  () => ({
    DamEmbedProvider: ({
      apiUrl,
      tenant,
      getToken,
      onNavigate,
      children,
    }: {
      apiUrl: string;
      tenant: string;
      getToken: () => Promise<string>;
      onNavigate: (href: string) => void;
      children: React.ReactNode;
    }) => {
      damGetToken = getToken;
      damNavigate = onNavigate;
      return (
        <div data-testid="dam" data-api-url={apiUrl} data-tenant={tenant}>
          {children}
        </div>
      );
    },
    TeamApplications: ({
      teamId,
      actions,
    }: {
      teamId: string;
      actions?: React.ReactNode;
    }) => (
      <section>
        <h2>DAM queue for team {teamId}</h2>
        {actions}
      </section>
    ),
    TeamApplication: ({ teamId, uuid }: { teamId: string; uuid: string }) => (
      <p>
        DAM application {uuid} for team {teamId}
      </p>
    ),
    teamScreenFor: (path: string) => {
      const one =
        /\/team\/(\w+)\/data-access-requests\/applications\/([\w-]+)$/.exec(
          path
        );
      if (one) return { name: "teamApplication", teamId: one[1], uuid: one[2] };
      const list = /\/team\/(\w+)\/data-access-requests\/applications$/.exec(
        path
      );
      return list ? { name: "teamApplications", teamId: list[1] } : null;
    },
  }),
  // The package only exports an ES module, which Jest can't resolve.
  { virtual: true }
);

const mockSession = postDataAccessModuleCustodianSession as jest.Mock;
const mockSettings = postDataAccessModuleCustodianSettings as jest.Mock;
const push = (useRouter as jest.Mock)().push as jest.Mock;

const inMinutes = (minutes: number) =>
  new Date(Date.now() + minutes * 60_000).toISOString();

const session = (settings: boolean, expiresInMinutes = 15) => ({
  ok: true,
  data: {
    token: "custodian-token",
    expires_at: inMinutes(expiresInMinutes),
    team_id: "3",
    settings,
  },
});

describe("<CustodianDataAccessRequests />", () => {
  const env = process.env;

  beforeEach(() => {
    process.env = {
      ...env,
      NEXT_PUBLIC_DAM_API_URL: "http://dam.test/api/v1",
      NEXT_PUBLIC_DAM_TENANT: "spr",
    };
    mockSession.mockResolvedValue(session(false));
  });

  afterEach(() => {
    process.env = env;
    jest.clearAllMocks();
  });

  it("shows the custodian's queue in the DAM", async () => {
    render(<CustodianDataAccessRequests />);

    expect(
      await screen.findByRole("heading", { name: "DAM queue for team 3" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("dam")).toHaveAttribute(
      "data-api-url",
      "http://dam.test/api/v1"
    );
    expect(screen.getByTestId("dam")).toHaveAttribute("data-tenant", "spr");
    await expect(damGetToken()).resolves.toBe("custodian-token");
    // Only admins get the settings.
    expect(
      screen.queryByRole("button", { name: "DAM settings" })
    ).not.toBeInTheDocument();
  });

  it("shows one application", async () => {
    render(<CustodianDataAccessRequests uuid="app-1" />);

    expect(
      await screen.findByText("DAM application app-1 for team 3")
    ).toBeInTheDocument();
  });

  it("keeps the DAM's links in SPR's own pages", async () => {
    render(<CustodianDataAccessRequests />);
    await screen.findByTestId("dam");

    damNavigate("/en/account/team/3/data-access-requests/applications/app-2");
    expect(push).toHaveBeenLastCalledWith(
      "/data-custodian/profile/data-access-requests/app-2"
    );

    damNavigate("/en/account/team/3/data-access-requests/applications");
    expect(push).toHaveBeenLastCalledWith(
      "/data-custodian/profile/data-access-requests"
    );
  });

  it("asks for a new token once the first has nearly expired", async () => {
    mockSession.mockResolvedValueOnce(session(false, 0.5));
    mockSession.mockResolvedValueOnce({
      ok: true,
      data: { ...session(false).data, token: "fresh-token" },
    });
    render(<CustodianDataAccessRequests />);
    await screen.findByTestId("dam");

    await expect(damGetToken()).resolves.toBe("fresh-token");
    expect(mockSession).toHaveBeenCalledTimes(2);
  });

  it("lets admins open the DAM settings, signed in", async () => {
    mockSession.mockResolvedValue(session(true));
    mockSettings.mockResolvedValue({
      ok: true,
      data: { url: "http://spr.dam.test/auth/handoff?code=abc" },
    });
    const open = jest.spyOn(window, "open").mockImplementation(() => null);
    render(<CustodianDataAccessRequests />);

    fireEvent.click(
      await screen.findByRole("button", { name: "DAM settings" })
    );

    await waitFor(() =>
      expect(open).toHaveBeenCalledWith(
        "http://spr.dam.test/auth/handoff?code=abc",
        "_blank",
        "noopener"
      )
    );
    open.mockRestore();
  });

  it("explains why the requests can't be shown", async () => {
    mockSession.mockResolvedValue({
      ok: false,
      status: 503,
      data: "Data access requests are not available yet.",
    });
    render(<CustodianDataAccessRequests />);

    expect(
      await screen.findByText("Data access requests are not available yet.")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("dam")).not.toBeInTheDocument();
  });
});
