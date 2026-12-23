import { Status } from "@/consts/application";
import { mockedAffiliation } from "@/mocks/data/user";
import { useIncompleteAffiliations } from "@/services/affiliations";
import { render, screen } from "@/utils/testUtils";
import { useQuery } from "@tanstack/react-query";
import Home from "./Home";

jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQuery: jest.fn(),
}));

jest.mock("@/services/affiliations", () => ({
  ...jest.requireActual("@/services/affiliations"),
  useIncompleteAffiliations: jest.fn(),
}));

const mockUseIncompleteAffiliations =
  useIncompleteAffiliations as jest.MockedFunction<
    typeof useIncompleteAffiliations
  >;

const infoRequiredAffiliation = (id: number, organisation_name: string) =>
  mockedAffiliation({
    id,
    organisation: { organisation_name },
    model_state: { state: { slug: Status.AFFILIATION_INFO_REQUIRED } },
  });

const unverifiedAffiliation = (id: number, organisation_name: string) =>
  mockedAffiliation({
    id,
    organisation: { organisation_name },
    model_state: { state: { slug: Status.AFFILIATION_EMAIL_VERIFY } },
  });

const mockIncompleteAffiliations = (
  incompleteAffiliations: ReturnType<typeof mockedAffiliation>[],
  unverifiedAffiliations: ReturnType<typeof mockedAffiliation>[] = []
) =>
  mockUseIncompleteAffiliations.mockReturnValue({
    incompleteAffiliations,
    unverifiedAffiliations,
    refetch: jest.fn(),
  } as unknown as ReturnType<typeof useIncompleteAffiliations>);

describe("<Home />", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useQuery as jest.Mock).mockReturnValue({
      data: {
        data: [
          {
            id: 1,
            action: "affiliations_complete",
            completed_at: "2026-01-01T00:00:00Z",
          },
        ],
      },
    });
  });

  it("moves the affiliations action back to the to-do list when an affiliation is incomplete", () => {
    mockIncompleteAffiliations([
      infoRequiredAffiliation(42, "Incomplete Organisation"),
    ]);

    render(<Home />);

    expect(screen.getByText("Complete your affiliation")).toBeVisible();
    expect(
      screen.getByText(/Your affiliation with Incomplete Organisation/)
    ).toBeVisible();
    expect(screen.queryByText("Add your affiliations")).not.toBeInTheDocument();
  });

  it("links straight to the incomplete affiliation", () => {
    mockIncompleteAffiliations([
      infoRequiredAffiliation(42, "Incomplete Organisation"),
      infoRequiredAffiliation(43, "Another Organisation"),
    ]);

    render(<Home />);

    expect(
      screen.getByRole("link", { name: "Complete affiliation" })
    ).toHaveAttribute(
      "href",
      expect.stringContaining(
        "/user/profile/affiliations?completeAffiliation=42"
      )
    );
    expect(
      screen.getByText(/1 other affiliation also needs this/)
    ).toBeVisible();
  });

  describe("when an affiliation is waiting on email verification", () => {
    it("moves the affiliations action back to the to-do list and links to the Affiliations page", () => {
      mockIncompleteAffiliations(
        [],
        [unverifiedAffiliation(7, "Unverified Organisation")]
      );

      render(<Home />);

      expect(screen.getByText("Complete your affiliation")).toBeVisible();
      expect(
        screen.getByText(
          /Verify your professional email address for your affiliation with Unverified Organisation/
        )
      ).toBeVisible();
      const link = screen.getByRole("link", { name: "Verify email" });
      expect(link).toHaveAttribute(
        "href",
        expect.stringMatching(/\/user\/profile\/affiliations$/)
      );
      expect(
        screen.queryByText("Add your affiliations")
      ).not.toBeInTheDocument();
    });

    it("asks for missing details first", () => {
      mockIncompleteAffiliations(
        [infoRequiredAffiliation(42, "Incomplete Organisation")],
        [unverifiedAffiliation(7, "Unverified Organisation")]
      );

      render(<Home />);

      expect(
        screen.getByText(/Your affiliation with Incomplete Organisation/)
      ).toBeVisible();
      expect(
        screen.getByRole("link", { name: "Complete affiliation" })
      ).toHaveAttribute(
        "href",
        expect.stringContaining("completeAffiliation=42")
      );
    });
  });

  it("does not ask the user to complete anything when every affiliation is complete", () => {
    mockIncompleteAffiliations([]);

    render(<Home />);

    expect(
      screen.queryByText("Complete your affiliation")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Complete affiliation" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Add your affiliations")).toBeInTheDocument();
  });
});
