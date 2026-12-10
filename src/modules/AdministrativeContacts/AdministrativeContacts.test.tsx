import { PendingInvite } from "@/consts/application";
import { mockedCustodianUser } from "@/mocks/data/custodian";
import { render, screen, userEvent } from "@/utils/testUtils";
import AdministrativeContacts from "./AdministrativeContacts";

const renderTable = (inviteStatus: PendingInvite) =>
  render(
    <AdministrativeContacts
      data={[mockedCustodianUser({ invite_status: inviteStatus })]}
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
});
