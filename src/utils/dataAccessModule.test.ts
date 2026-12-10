import {
  custodianDataAccessRequestPath,
  sprPathForDamLink,
} from "./dataAccessModule";

const UUID = "0f3c3a52-1f9e-4c1b-9a8e-6f0e2f0d0a01";

describe("custodianDataAccessRequestPath", () => {
  it("is the custodian's requests, or one of them", () => {
    expect(custodianDataAccessRequestPath()).toBe(
      "/data-custodian/profile/data-access-requests"
    );
    expect(custodianDataAccessRequestPath(UUID)).toBe(
      `/data-custodian/profile/data-access-requests/${UUID}`
    );
  });
});

describe("sprPathForDamLink", () => {
  // Links in the DAM's emails, with the tenant's web URL set to SPR's /dam.
  it.each([
    [
      `en/account/team/3/data-access-requests/applications/${UUID}`,
      `/data-custodian/profile/data-access-requests/${UUID}`,
    ],
    [
      "en/account/team/3/data-access-requests/applications",
      "/data-custodian/profile/data-access-requests",
    ],
    [
      `en/account/data-access-requests/applications/${UUID}`,
      "/user/profile/projects",
    ],
    ["en/account/data-access-requests/applications", "/user/profile/projects"],
  ])("opens %s at %s", (damPath, sprPath) => {
    expect(sprPathForDamLink(damPath.split("/"))).toBe(sprPath);
  });

  it.each([
    "en/account/team/3/enquiries",
    "en/admin/tenants",
    "https:/evil.example",
    `en/account/team/3/data-access-requests/applications/${UUID}/../../x`,
  ])("doesn't recognise %s", damPath => {
    expect(sprPathForDamLink(damPath.split("/"))).toBeNull();
  });
});
