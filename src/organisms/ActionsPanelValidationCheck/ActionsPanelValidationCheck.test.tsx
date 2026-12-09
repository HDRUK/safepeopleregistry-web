import getCustodianRegistryDeclaration from "@/app/actions/declarations/getCustodianRegistryDeclaration";
import { useFeatures } from "@/components/FeatureProvider";
import {
  mockedCustodianRegistryDeclaration,
  mockedDeclarationSignature,
} from "@/mocks/data/declarations";
import { mockedValidationLog } from "@/mocks/data/validation_log";
import { DeclarationStatus } from "@/services/declarations/types";
import { ValidationLog } from "@/types/logs";
import { render, screen, waitFor } from "@/utils/testUtils";
import ActionsPanelValidationCheck from "./ActionsPanelValidationCheck";

jest.mock("@/app/actions/declarations/getCustodianRegistryDeclaration");
jest.mock("@/components/FeatureProvider", () => ({
  useFeatures: jest.fn(),
}));

const REGISTRY_ID = 9;
const QUESTION =
  "Has the User signed your User declaration and is it still in date?";

const declarationLog = (): ValidationLog => {
  const log = mockedValidationLog({
    completed_at: null,
    comments: [],
    tertiary_entity_type: "App\\Models\\Registry",
    tertiary_entity_id: REGISTRY_ID,
  });

  return {
    ...log,
    validation_check: {
      ...log.validation_check,
      name: "user_declaration_signed",
      description: QUESTION,
      applies_to: "ProjectHasUser",
    },
  };
};

const renderCheck = (
  log: ValidationLog,
  { enabled = true, status = DeclarationStatus.SIGNED } = {}
) => {
  (useFeatures as jest.Mock).mockReturnValue({
    isUserDeclarationsEnabled: enabled,
  });
  (getCustodianRegistryDeclaration as jest.Mock).mockResolvedValue({
    data: mockedCustodianRegistryDeclaration({
      status,
      signature:
        status === DeclarationStatus.NOT_SIGNED
          ? null
          : mockedDeclarationSignature({
              status,
              signed_at: "2026-03-12T10:00:00.000000Z",
              expires_at: "2028-03-12T10:00:00.000000Z",
            }),
    }),
  });

  return render(<ActionsPanelValidationCheck log={log} />);
};

describe("<ActionsPanelValidationCheck />", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("leaves other checks alone", () => {
    const log = mockedValidationLog({ completed_at: null, comments: [] });

    renderCheck(log);

    expect(
      screen.getByText(log.validation_check.description)
    ).toBeInTheDocument();
    expect(getCustodianRegistryDeclaration).not.toHaveBeenCalled();
  });

  it("doesn't look up the declaration when the feature is off", () => {
    renderCheck(declarationLog(), { enabled: false });

    expect(screen.getByText(QUESTION)).toBeInTheDocument();
    expect(screen.queryByText("Signed")).not.toBeInTheDocument();
    expect(getCustodianRegistryDeclaration).not.toHaveBeenCalled();
  });

  it("shows when the user signed the declaration and when it expires", async () => {
    renderCheck(declarationLog());

    expect(screen.getByText(QUESTION)).toBeInTheDocument();
    expect(await screen.findByText("Signed")).toBeInTheDocument();
    expect(
      screen.getByText("Signed 12 Mar 2026 · expires 12 Mar 2028")
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(getCustodianRegistryDeclaration).toHaveBeenCalledWith(
        1,
        REGISTRY_ID,
        expect.anything()
      );
    });
  });

  it("shows when the user hasn't signed the declaration", async () => {
    renderCheck(declarationLog(), { status: DeclarationStatus.NOT_SIGNED });

    expect(await screen.findAllByText("Not signed")).toHaveLength(2);
  });

  it("shows when the user's signature has expired", async () => {
    renderCheck(declarationLog(), { status: DeclarationStatus.EXPIRED });

    expect(await screen.findByText("Expired")).toBeInTheDocument();
    expect(
      screen.getByText("Signed 12 Mar 2026 · expired 12 Mar 2028")
    ).toBeInTheDocument();
  });
});
