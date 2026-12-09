import getAvailableDeclarations from "@/app/actions/declarations/getAvailableDeclarations";
import getUserDeclaration from "@/app/actions/declarations/getUserDeclaration";
import getUserDeclarations from "@/app/actions/declarations/getUserDeclarations";
import { useFeatures } from "@/components/FeatureProvider";
import {
  mockedAvailableDeclaration,
  mockedDeclarationSignature,
  mockedUserDeclaration,
} from "@/mocks/data/declarations";
import { DeclarationStatus } from "@/services/declarations/types";
import {
  commonAccessibilityTests,
  render,
  screen,
  waitFor,
  within,
} from "@/utils/testUtils";
import UserDeclarations from "./UserDeclarations";

jest.mock("@/app/actions/declarations/getUserDeclarations");
jest.mock("@/app/actions/declarations/getUserDeclaration");
jest.mock("@/app/actions/declarations/getAvailableDeclarations");
jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

// jest.setup mocks next/navigation without notFound.
const notFound = jest.fn();
jest.requireMock("next/navigation").notFound = notFound;

const SIGNED_ROW = mockedUserDeclaration({
  custodian: { id: 1, name: "Alpha Data Custodian" },
  projects: [
    { id: 1, title: "Project One" },
    { id: 2, title: "Project Two" },
  ],
  status: DeclarationStatus.SIGNED,
  signature: mockedDeclarationSignature({
    signed_at: "2026-03-12T10:00:00.000000Z",
  }),
});

const UNSIGNED_ROW = mockedUserDeclaration({
  custodian: { id: 2, name: "Beta Data Custodian" },
  projects: [{ id: 3, title: "Project Three" }],
  status: DeclarationStatus.NOT_SIGNED,
});

const EXPIRED_ROW = mockedUserDeclaration({
  custodian: { id: 3, name: "Gamma Data Custodian" },
  status: DeclarationStatus.EXPIRED,
  signature: mockedDeclarationSignature({
    status: DeclarationStatus.EXPIRED,
    signed_at: "2024-01-05T10:00:00.000000Z",
    expires_at: "2025-01-05T10:00:00.000000Z",
  }),
});

const setUp = ({ enabled = true } = {}) => {
  (useFeatures as jest.Mock).mockReturnValue({
    isUserDeclarationsEnabled: enabled,
  });
  (getUserDeclarations as jest.Mock).mockResolvedValue({
    data: [SIGNED_ROW, UNSIGNED_ROW, EXPIRED_ROW],
  });
  (getAvailableDeclarations as jest.Mock).mockResolvedValue({
    data: [
      mockedAvailableDeclaration({
        custodian_id: 1,
        custodian_name: "Alpha Data Custodian",
      }),
      mockedAvailableDeclaration({
        custodian_id: 50,
        custodian_name: "Future Data Custodian",
      }),
    ],
  });
  (getUserDeclaration as jest.Mock).mockResolvedValue({
    data: mockedUserDeclaration({
      custodian: { id: 50, name: "Future Data Custodian" },
      projects: [],
    }),
  });

  return render(<UserDeclarations />);
};

describe("<UserDeclarations />", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("is not available when the feature flag is off", () => {
    setUp({ enabled: false });

    expect(notFound).toHaveBeenCalled();
  });

  it("shows each custodian with its projects and signature status", async () => {
    setUp();

    const table = await screen.findByRole("table");

    const signedRow = within(table)
      .getByText("Alpha Data Custodian")
      .closest("tr") as HTMLElement;
    expect(
      within(signedRow).getByText("Project One, Project Two")
    ).toBeInTheDocument();
    expect(within(signedRow).getByText("Signed 12 Mar 2026")).toBeVisible();

    const unsignedRow = within(table)
      .getByText("Beta Data Custodian")
      .closest("tr") as HTMLElement;
    expect(within(unsignedRow).getByText("Needs signature")).toBeVisible();

    const expiredRow = within(table)
      .getByText("Gamma Data Custodian")
      .closest("tr") as HTMLElement;
    expect(within(expiredRow).getByText("Expired 5 Jan 2025")).toBeVisible();
  });

  it("asks the user to choose a custodian before signing a new declaration", async () => {
    const { user } = setUp();

    await user.click(
      await screen.findByRole("button", { name: "Add User Declaration" })
    );
    await user.click(
      await screen.findByRole("button", { name: "Sign User Declaration" })
    );

    expect(
      await screen.findByText("Select a Data Custodian to continue.")
    ).toBeInTheDocument();
    expect(getUserDeclaration).not.toHaveBeenCalled();
  });

  it("only offers custodians that aren't already in the table", async () => {
    const { user } = setUp();

    await screen.findByText("Alpha Data Custodian");
    await user.click(
      screen.getByRole("button", { name: "Add User Declaration" })
    );
    await user.click(
      await screen.findByRole("combobox", { name: "Data Custodian" })
    );

    const listbox = await screen.findByRole("listbox");
    expect(
      within(listbox).getByRole("option", { name: "Future Data Custodian" })
    ).toBeInTheDocument();
    expect(
      within(listbox).queryByRole("option", { name: "Alpha Data Custodian" })
    ).not.toBeInTheDocument();
  });

  it("opens the declaration to pre-sign once a custodian is chosen", async () => {
    const { user } = setUp();

    await screen.findByText("Alpha Data Custodian");
    await user.click(
      screen.getByRole("button", { name: "Add User Declaration" })
    );
    await user.click(
      await screen.findByRole("combobox", { name: "Data Custodian" })
    );
    await user.click(
      await screen.findByRole("option", { name: "Future Data Custodian" })
    );
    await user.click(
      screen.getByRole("button", { name: "Sign User Declaration" })
    );

    expect(
      await screen.findByText("Read and sign the user declaration")
    ).toBeInTheDocument();
    expect(
      await screen.findByText("No projects yet (pre-signed)")
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(getUserDeclaration).toHaveBeenCalledWith(1, 50, expect.anything());
    });
  });

  it("opens the declaration for a row", async () => {
    const { user } = setUp();

    await user.click(
      await screen.findByRole("button", {
        name: "Sign user declaration for Beta Data Custodian",
      })
    );

    await waitFor(() => {
      expect(getUserDeclaration).toHaveBeenCalledWith(1, 2, expect.anything());
    });
  });

  it("has no accessibility violations", async () => {
    const rendered = setUp();

    await screen.findByText("Alpha Data Custodian");

    await commonAccessibilityTests(rendered);
  });
});
