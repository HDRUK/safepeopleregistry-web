import {
  act,
  commonAccessibilityTests,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@/utils/testUtils";
import { Status } from "@/consts/application";
import { OrganisationConflictError } from "@/utils/organisationConflictError";
import { mockedAffiliation } from "@/mocks/data/user";
import { useQuery, useMutation } from "@tanstack/react-query";
import { mockPagedResults } from "jest.utils";
import { mockUseSearchParams } from "jest.setup";
import AffiliationsPage from "./AffiliationsPage";

jest.mock("@tanstack/react-query", () => ({
  useQuery: jest.fn(),
  useMutation: jest.fn(),
}));

jest.mock("@/data/store", () => ({
  useStore: jest.fn(),
}));

const mockUseOrganisationInvite = jest.fn();

jest.mock("@/queries/useOrganisationInvite", () => ({
  __esModule: true,
  default: (props: unknown) => mockUseOrganisationInvite(props),
}));

const mockUseRemoveSearchParam = jest.fn();

jest.mock("@/hooks/useRemoveSearchParam", () => ({
  __esModule: true,
  default: (name: string) => mockUseRemoveSearchParam(name),
}));

const mockUseQuery = useQuery as jest.MockedFunction<typeof useQuery>;
const mockUseMutation = useMutation as jest.MockedFunction<typeof useMutation>;

const renderTest = () => {
  return render(<AffiliationsPage queryState={{}} />);
};

describe("<AffiliationsPage />", () => {
  const testAffiliations = [
    mockedAffiliation(),
    mockedAffiliation({
      organisation: {
        organisation_name: "Second Organisation Name",
      },
    }),
  ];
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseStore({
      config: {
        user: { registry_id: 123 },
        histories: { affiliations: testAffiliations },
      },
      getHistories: jest.fn(),
      setHistories: jest.fn(),
    });

    mockUseQuery.mockReturnValue({
      data: { data: mockPagedResults(testAffiliations) },
      refetch: jest.fn(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useQuery>);

    mockUseMutation.mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useMutation>);

    mockUseOrganisationInvite.mockReturnValue({
      queryState: {},
      handleSubmit: jest.fn(),
      mutateOrganisationInvite: jest.fn(),
    });
  });

  describe("when the employer or institute cannot be created", () => {
    const reportInviteError = (error: unknown) => {
      const { onError } = mockUseOrganisationInvite.mock.lastCall[0];

      act(() => {
        onError(error);
      });
    };

    it.each([
      ["duplicate", /This Organisation has already been invited/],
      ["email_in_use", /already the lead applicant for another Organisation/],
      ["claimed_duplicate", /is already registered/],
      ["unclaimed_duplicate", /has already been invited and has not yet/],
      [
        "claimed_duplicate_without_email",
        /with this name is already registered/,
      ],
      [
        "unclaimed_duplicate_without_email",
        /with this name has already been invited/,
      ],
    ] as const)("shows why a %s conflict failed", async (reason, text) => {
      renderTest();

      reportInviteError(new OrganisationConflictError(reason));

      expect(await screen.findByText(text)).toBeInTheDocument();
      expect(screen.queryByText(/An error occurred/)).not.toBeInTheDocument();
    });

    it("shows the generic error for any other failure", async () => {
      renderTest();

      reportInviteError(new Error("postOrganisationUnclaimedError"));

      expect(await screen.findByText(/An error occurred/)).toBeInTheDocument();
    });
  });

  it("renders without crashing", () => {
    renderTest();

    expect(
      screen.getByText("Complete your employer or institute information")
    ).toBeInTheDocument();
  });

  it("displays the affiliations table", async () => {
    renderTest();

    await waitFor(() => {
      expect(screen.getByRole("table")).toBeInTheDocument();
    });
  });

  it("displays organisation name in the table", async () => {
    renderTest();

    await waitFor(() => {
      expect(
        screen.getByText(testAffiliations[0].organisation.organisation_name)
      ).toBeInTheDocument();
    });
  });

  it("displays 7 columns", async () => {
    renderTest();

    await waitFor(() => {
      expect(screen.getAllByRole("columnheader")).toHaveLength(7);
    });
  });

  it("offers a left affiliation as a new affiliation, not an edit", async () => {
    mockUseQuery.mockReturnValue({
      data: {
        data: mockPagedResults([
          mockedAffiliation({
            model_state: { state: { slug: Status.AFFILIATION_LEFT } },
          }),
        ]),
      },
      refetch: jest.fn(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useQuery>);

    renderTest();

    fireEvent.click(await screen.findByRole("button", { name: "Actions" }));

    expect(screen.getByText("Add as a new affiliation")).toBeInTheDocument();
    expect(screen.queryByText("View or edit")).not.toBeInTheDocument();
    expect(screen.queryByText("Record end date")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  it("only lets an affiliated affiliation have its end date recorded", async () => {
    mockUseQuery.mockReturnValue({
      data: { data: mockPagedResults([mockedAffiliation()]) },
      refetch: jest.fn(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useQuery>);

    renderTest();

    fireEvent.click(await screen.findByRole("button", { name: "Actions" }));

    expect(screen.getByText("Record end date")).toBeInTheDocument();
    expect(screen.queryByText("View or edit")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  describe("when an affiliation needs completing", () => {
    const mockAffiliations = (affiliations: unknown[]) => {
      mockUseQuery.mockReturnValue({
        data: { data: mockPagedResults(affiliations) },
        refetch: jest.fn(),
        isLoading: false,
        isError: false,
      } as unknown as ReturnType<typeof useQuery>);
    };

    const infoRequiredAffiliation = (organisation_name: string) =>
      mockedAffiliation({
        organisation: { organisation_name },
        model_state: { state: { slug: Status.AFFILIATION_INFO_REQUIRED } },
      });

    it("does not warn when every affiliation is complete", async () => {
      renderTest();

      await screen.findByRole("table");

      expect(
        screen.queryByRole("button", { name: "Complete your affiliation" })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Resend verification email" })
      ).not.toBeInTheDocument();
    });

    it("warns which affiliation needs its email verifying and resends it", async () => {
      const mutateAsync = jest.fn();
      mockUseMutation.mockReturnValue({
        mutateAsync,
        isPending: false,
      } as unknown as ReturnType<typeof useMutation>);

      const unverifiedAffiliation = mockedAffiliation({
        organisation: { organisation_name: "Unverified Organisation" },
        model_state: { state: { slug: Status.AFFILIATION_EMAIL_VERIFY } },
      });
      mockAffiliations([unverifiedAffiliation]);

      renderTest();

      expect(
        await screen.findByText(
          /Verify your professional email address for your affiliation with Unverified Organisation/
        )
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: "Resend verification email" })
      );

      expect(mutateAsync).toHaveBeenCalledWith(unverifiedAffiliation.id);
    });

    it("warns which affiliation needs completing and opens it", async () => {
      mockAffiliations([
        mockedAffiliation(),
        infoRequiredAffiliation("Incomplete Organisation"),
      ]);

      renderTest();

      expect(
        await screen.findByText(/Your affiliation with Incomplete Organisation/)
      ).toBeInTheDocument();

      fireEvent.click(
        await screen.findByRole("button", { name: "Complete your affiliation" })
      );

      expect(await screen.findByText("Edit Affiliation")).toBeInTheDocument();
    });

    it("tells the user when other affiliations also need the same action", async () => {
      const withStatus = (slug: Status) =>
        mockedAffiliation({ model_state: { state: { slug } } });

      mockAffiliations([
        withStatus(Status.AFFILIATION_INFO_REQUIRED),
        withStatus(Status.AFFILIATION_INFO_REQUIRED),
        withStatus(Status.AFFILIATION_EMAIL_VERIFY),
        withStatus(Status.AFFILIATION_EMAIL_VERIFY),
      ]);

      renderTest();

      expect(
        await screen.findAllByText(/1 other affiliation also needs this/)
      ).toHaveLength(2);
    });

    describe("when linked to an affiliation from the home page", () => {
      const linkTo = (id: number) => {
        mockUseSearchParams.get.mockImplementation((name: string) =>
          name === "completeAffiliation" ? String(id) : null
        );
        mockUseSearchParams.has.mockImplementation(
          (name: string) => name === "completeAffiliation"
        );
      };

      afterEach(() => {
        mockUseSearchParams.get.mockReset();
        mockUseSearchParams.has.mockImplementation(() => false);
      });

      it("opens the linked affiliation's form", async () => {
        const incomplete = infoRequiredAffiliation("Incomplete Organisation");
        mockAffiliations([mockedAffiliation(), incomplete]);
        linkTo(incomplete.id);

        renderTest();

        expect(await screen.findByText("Edit Affiliation")).toBeInTheDocument();
      });

      it("does not open a form for an affiliation that is already complete", async () => {
        const complete = mockedAffiliation();
        mockAffiliations([complete]);
        linkTo(complete.id);

        renderTest();

        await screen.findByRole("table");

        expect(screen.queryByText("Edit Affiliation")).not.toBeInTheDocument();
      });

      it("removes the link from the address bar", () => {
        renderTest();

        expect(mockUseRemoveSearchParam).toHaveBeenCalledWith(
          "completeAffiliation"
        );
      });
    });

    it("warns when the incomplete affiliation is not on the table's current page", async () => {
      const queryResult = (affiliations: unknown[]) =>
        ({
          data: { data: mockPagedResults(affiliations) },
          refetch: jest.fn(),
          isLoading: false,
          isError: false,
        }) as unknown as ReturnType<typeof useQuery>;

      const tablePage = queryResult([mockedAffiliation()]);
      const allAffiliations = queryResult([
        infoRequiredAffiliation("Incomplete Organisation"),
      ]);

      mockUseQuery.mockImplementation(({ queryKey }) =>
        JSON.stringify(queryKey).includes("per_page")
          ? allAffiliations
          : tablePage
      );

      renderTest();

      expect(
        await screen.findByText(/Your affiliation with Incomplete Organisation/)
      ).toBeInTheDocument();
    });
  });

  it("removes the verification code from the address bar", () => {
    renderTest();

    expect(mockUseRemoveSearchParam).toHaveBeenCalledWith("verify");
  });

  it("has no accessibility violations", async () => {
    commonAccessibilityTests(renderTest());
  });
});
