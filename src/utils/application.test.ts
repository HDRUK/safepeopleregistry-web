import { Status } from "@/consts/application";
import {
  mockedFormattedSystemConfig,
  mockedSystemConfig,
} from "@/mocks/data/systemConfig";
import { mockedUser } from "@/mocks/data/user";
import {
  getAbbreviatedListWithCount,
  getColorForStatus,
  getName,
  getTeamMemberAccountStatus,
  parseSystemConfig,
  sortStatusArray,
} from "./application";

describe("Application utils", () => {
  describe("parseSystemConfig", () => {
    it("returns the correct formatted object", async () => {
      expect(parseSystemConfig(mockedSystemConfig())).toEqual(
        mockedFormattedSystemConfig()
      );
    });

    it("returns an empty object", async () => {
      expect(parseSystemConfig(undefined)).toEqual({});
    });
  });

  describe("getName", () => {
    it("returns the correct name", async () => {
      const user = mockedUser();

      expect(getName(user)).toEqual(`${user.first_name} ${user.last_name}`);
    });
  });

  describe("getAbbreviatedListWithCount", () => {
    it("returns the correct count and items", async () => {
      const result = getAbbreviatedListWithCount(["item1", "item2"], 1);

      expect(result).toEqual({
        count: 1,
        items: ["item1"],
      });
    });
  });

  describe("sortStatusArray", () => {
    it("sorts statuses based on STATUS_ORDER_MAP", () => {
      const input = [
        Status.MORE_USER_INFO_REQ,
        Status.SYSTEM_APPROVAL,
        Status.AFFILIATION_EMAIL_VERIFY,
      ];

      const result = sortStatusArray(input);

      expect(result).toEqual([
        Status.SYSTEM_APPROVAL,
        Status.AFFILIATION_EMAIL_VERIFY,
        Status.MORE_USER_INFO_REQ,
      ]);
    });

    it("puts unknown statuses at the end", () => {
      const input = [
        "UNKNOWN",
        Status.SYSTEM_APPROVAL,
        Status.MORE_USER_INFO_REQ,
      ];

      const result = sortStatusArray(input);

      expect(result).toEqual([
        Status.SYSTEM_APPROVAL,
        Status.MORE_USER_INFO_REQ,
        "UNKNOWN",
      ]);
    });

    it("returns empty array when given empty array", () => {
      expect(sortStatusArray([])).toEqual([]);
    });
  });

  describe("getColorForStatus", () => {
    it("keeps the shared invited and registered colours unchanged", () => {
      expect(getColorForStatus(Status.INVITED)).toEqual("neutral");
      expect(getColorForStatus(Status.REGISTERED)).toEqual("success");
    });

    it("colours team member statuses", () => {
      expect(getColorForStatus(Status.TEAM_MEMBER_INVITED)).toEqual("warning");
      expect(getColorForStatus(Status.TEAM_MEMBER_CREATED)).toEqual("success");
    });
  });

  describe("getTeamMemberAccountStatus", () => {
    it.each([
      ["PENDING", Status.TEAM_MEMBER_INVITED],
      ["COMPLETE", Status.TEAM_MEMBER_CREATED],
    ])("maps the API invite_status %s to %s", (inviteStatus, expected) => {
      expect(getTeamMemberAccountStatus(inviteStatus)).toEqual(expected);
    });

    it("returns undefined when the member has not been invited yet", () => {
      expect(getTeamMemberAccountStatus(null)).toBeUndefined();
      expect(getTeamMemberAccountStatus(undefined)).toBeUndefined();
    });

    it("returns undefined for values the API does not send", () => {
      expect(getTeamMemberAccountStatus("invited")).toBeUndefined();
      expect(getTeamMemberAccountStatus("registered")).toBeUndefined();
      expect(getTeamMemberAccountStatus("something_else")).toBeUndefined();
    });
  });
});
