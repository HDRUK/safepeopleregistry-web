import postDataAccessModuleSession from "@/app/actions/data_access_requests/postDataAccessModuleSession";
import postDataAccessRequest from "@/app/actions/data_access_requests/postDataAccessRequest";
import postDataAccessRequestApplication from "@/app/actions/data_access_requests/postDataAccessRequestApplication";
import { fireEvent, render, screen, waitFor } from "@/utils/testUtils";
import DataAccessRequest from "./DataAccessRequest";

jest.mock("@/app/actions/data_access_requests/postDataAccessRequest");
jest.mock(
  "@/app/actions/data_access_requests/postDataAccessRequestApplication"
);
jest.mock("@/app/actions/data_access_requests/postDataAccessModuleSession");

// The DAM's embedded screens, reduced to what the host relies on.
let damGetToken: () => Promise<string | null | undefined>;
let damNavigate: (href: string) => void;
let damListChanged: (() => void) | undefined;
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
    MyApplications: ({
      datasetIds,
      title,
      actions,
      onChange,
    }: {
      datasetIds: string[];
      title: string;
      actions?: React.ReactNode;
      onChange?: () => void;
    }) => {
      damListChanged = onChange;
      return (
        <section data-testid="dam-list" data-datasets={datasetIds.join(",")}>
          <h2>{title}</h2>
          {actions}
        </section>
      );
    },
    DarApplicationForm: ({
      uuid,
      hideBackLink,
    }: {
      uuid: string;
      hideBackLink?: boolean;
    }) => (
      <p data-back-link={hideBackLink ? "hidden" : "shown"}>
        DAM application {uuid}
      </p>
    ),
    screenFor: (path: string) => {
      const one = /\/applications\/([0-9a-z-]+)$/.exec(path);
      if (one) return { name: "application", uuid: one[1] };
      return /\/applications\/?$/.test(path) ? { name: "applications" } : null;
    },
  }),
  // The package only exports an ES module, which Jest can't resolve.
  { virtual: true }
);

const mockOpen = postDataAccessRequest as jest.Mock;
const mockCreate = postDataAccessRequestApplication as jest.Mock;
const mockSession = postDataAccessModuleSession as jest.Mock;

const inMinutes = (minutes: number) =>
  new Date(Date.now() + minutes * 60_000).toISOString();

const opened = (inProgress: string[], expiresInMinutes = 15) => ({
  ok: true,
  data: {
    token: "first-token",
    expires_at: inMinutes(expiresInMinutes),
    dataset_ids: ["spr-project-5-custodian-1", "spr-project-5-custodian-2"],
    in_progress: inProgress,
  },
});

const open = async () => {
  render(<DataAccessRequest projectId={5} />);
  fireEvent.click(screen.getByRole("button", { name: "Data Access Request" }));
  await screen.findByTestId("dam");
};

describe("<DataAccessRequest />", () => {
  const env = process.env;

  beforeEach(() => {
    process.env = {
      ...env,
      NEXT_PUBLIC_DAM_API_URL: "http://dam.test/api/v1",
      NEXT_PUBLIC_DAM_TENANT: "spr",
    };
    mockOpen.mockResolvedValue(opened(["app-1"]));
    mockCreate.mockResolvedValue({
      ok: true,
      data: { application_uuid: "app-new" },
    });
    mockSession.mockResolvedValue({
      ok: true,
      data: { token: "fresh-token", expires_at: inMinutes(15) },
    });
  });

  afterEach(() => {
    process.env = env;
    jest.clearAllMocks();
  });

  it("is not shown when the Data Access Module isn't configured", () => {
    process.env.NEXT_PUBLIC_DAM_API_URL = "";
    render(<DataAccessRequest projectId={5} />);

    expect(
      screen.queryByRole("button", { name: "Data Access Request" })
    ).not.toBeInTheDocument();
  });

  it("opens straight into the request that's in progress", async () => {
    await open();

    expect(
      await screen.findByText("DAM application app-1")
    ).toBeInTheDocument();
    // Its "Back to my applications" now leads to the project's list.
    expect(screen.getByText("DAM application app-1")).toHaveAttribute(
      "data-back-link",
      "shown"
    );
    expect(mockOpen).toHaveBeenCalledWith(5);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(screen.getByTestId("dam")).toHaveAttribute(
      "data-api-url",
      "http://dam.test/api/v1"
    );
    expect(screen.getByTestId("dam")).toHaveAttribute("data-tenant", "spr");

    // A large dialog over the project page, not a full-screen takeover. The
    // DAM form's three columns need about this width.
    const paper = screen.getByRole("dialog");
    expect(paper).toHaveClass("MuiDialog-paperWidthLg");
    expect(paper).not.toHaveClass("MuiDialog-paperFullScreen");

    // The token that came with it is used first...
    await expect(damGetToken()).resolves.toBe("first-token");
    expect(mockSession).not.toHaveBeenCalled();
  });

  it("asks for a new token once the first has nearly expired", async () => {
    mockOpen.mockResolvedValue(opened(["app-1"], 0.5));
    await open();

    await expect(damGetToken()).resolves.toBe("fresh-token");
    expect(mockSession).toHaveBeenCalledTimes(1);
  });

  it("lists the project's requests, including withdrawn ones, when none is in progress, and starts a new one", async () => {
    mockOpen.mockResolvedValue(opened([]));
    await open();

    expect(
      screen.getByRole("heading", { name: "Requests for this project" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("dam-list")).toHaveAttribute(
      "data-datasets",
      "spr-project-5-custodian-1,spr-project-5-custodian-2"
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Start a new request" })
    );

    expect(
      await screen.findByText("DAM application app-new")
    ).toBeInTheDocument();
    expect(mockCreate).toHaveBeenCalledWith(5);
  });

  it("lists them, without a new request, when more than one is in progress", async () => {
    mockOpen.mockResolvedValue(opened(["app-1", "app-2"]));
    await open();

    expect(screen.getByTestId("dam-list")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Start a new request" })
    ).not.toBeInTheDocument();
  });

  it("goes back to an up-to-date list, e.g. after withdrawing", async () => {
    await open();
    await screen.findByText("DAM application app-1");

    mockOpen.mockResolvedValue(opened([]));
    damNavigate("/en/account/data-access-requests/applications");

    expect(await screen.findByTestId("dam-list")).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Start a new request" })
    ).toBeInTheDocument();
    expect(mockOpen).toHaveBeenCalledTimes(2);
  });

  it("checks again when the list changes, e.g. a draft is deleted", async () => {
    mockOpen.mockResolvedValue(opened(["app-1", "app-2"]));
    await open();

    mockOpen.mockResolvedValue(opened([]));
    damListChanged?.();

    expect(
      await screen.findByRole("button", { name: "Start a new request" })
    ).toBeInTheDocument();
  });

  it("explains why a new request can't be started", async () => {
    mockOpen.mockResolvedValue(opened([]));
    mockCreate.mockResolvedValue({
      ok: false,
      status: 409,
      data: "You already have a data access request in progress for this project.",
    });
    await open();

    fireEvent.click(
      screen.getByRole("button", { name: "Start a new request" })
    );

    expect(
      await screen.findByText(
        "You already have a data access request in progress for this project."
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId("dam-list")).toBeInTheDocument();
  });

  it("follows links to another application, and closes for anything else", async () => {
    await open();
    await screen.findByText("DAM application app-1");

    damNavigate("/en/account/data-access-requests/applications/app-2");
    expect(
      await screen.findByText("DAM application app-2")
    ).toBeInTheDocument();

    damNavigate("/en/account/enquiries");
    await waitFor(() =>
      expect(screen.queryByTestId("dam")).not.toBeInTheDocument()
    );
  });

  it("returns to the registry with a clearly labelled button", async () => {
    await open();

    fireEvent.click(
      screen.getByRole("button", { name: "Return to Safe People Registry" })
    );

    await waitFor(() =>
      expect(screen.queryByTestId("dam")).not.toBeInTheDocument()
    );
  });

  it("explains why the requests can't be opened", async () => {
    mockOpen.mockResolvedValue({
      ok: false,
      status: 400,
      data: "This project has no data custodians to send a request to.",
    });
    render(<DataAccessRequest projectId={5} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Data Access Request" })
    );

    expect(
      await screen.findByText(
        "This project has no data custodians to send a request to."
      )
    ).toBeInTheDocument();
    expect(screen.queryByTestId("dam")).not.toBeInTheDocument();
  });
});
