import { PendingInvite } from "@/consts/application";
import { mockedCustodianUser } from "@/mocks/data/custodian";
import { render, screen, userEvent } from "@/utils/testUtils";
import AdministrativeContacts from "./AdministrativeContacts";

const renderTable = (
  inviteStatus: PendingInvite,
  dates?: { created_at: string; status_changed_at: string }
) =>
  render(
    <AdministrativeContacts
      data={[mockedCustodianUser({ invite_status: inviteStatus, ...dates })]}
    />
  );

describe("<AdministrativeContacts />", () => {
  it.each([
    [
      PendingInvite.PENDING,
      "Invited",
      "Pending",
      "An invite has been sent, but this person has not yet registered.",
    ],
    [
      PendingInvite.COMPLETE,
      "Created",
      "Safe People Registry account created",
      "This person has registered and verified their email address.",
    ],
  ])(
    "shows the %s account status as %s, explained on hover",
    async (inviteStatus, label, oldLabel, description) => {
      renderTable(inviteStatus);

      expect(screen.queryByText(oldLabel)).not.toBeInTheDocument();

      await userEvent.hover(screen.getByText(label));

      expect(await screen.findByText(description)).toBeInTheDocument();
    }
  );

  it("shows when the status last changed, not when the member was added", () => {
    renderTable(PendingInvite.COMPLETE, {
      created_at: "2025-01-03T10:00:00.000Z",
      status_changed_at: "2025-06-12T10:00:00.000Z",
    });

    expect(
      screen.getByRole("columnheader", { name: "Status changed" })
    ).toBeInTheDocument();
    expect(screen.getByText("12 Jun 2025")).toBeInTheDocument();
    expect(screen.queryByText("3 Jan 2025")).not.toBeInTheDocument();
  });
});
