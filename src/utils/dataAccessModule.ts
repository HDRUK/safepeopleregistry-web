import { ROUTES } from "@/consts/router";

/** SPR's page for the signed-in custodian's data access requests, or one of them. */
export const custodianDataAccessRequestPath = (uuid?: string) =>
  uuid
    ? `${ROUTES.profileCustodianDataAccessRequests.path}/${uuid}`
    : ROUTES.profileCustodianDataAccessRequests.path;

const ID = /^[A-Za-z0-9_\-:.@]+$/;
const UUID = /^[0-9a-fA-F-]{36}$/;

/**
 * Where a link in a Data Access Module email should open in SPR. The DAM
 * tenant's web URL is SPR's /dam, so its links arrive as /dam/{DAM path}
 * (docs/INTEGRATIONS/DATA_ACCESS_MODULE.md). Null if it isn't one SPR knows.
 */
export function sprPathForDamLink(segments: string[]): string | null {
  const [locale, account, ...rest] = segments;
  if (locale !== "en" || account !== "account") return null;

  // A custodian's: team/{teamId}/data-access-requests/applications[/{uuid}]
  if (rest[0] === "team" && ID.test(rest[1] ?? "")) {
    const [, , section, applications, uuid, ...extra] = rest;
    if (section !== "data-access-requests" || applications !== "applications")
      return null;
    if (extra.length) return null;
    if (uuid === undefined) return custodianDataAccessRequestPath();
    return UUID.test(uuid) ? custodianDataAccessRequestPath(uuid) : null;
  }

  // A researcher's: data-access-requests/applications[/{uuid}]. Their
  // requests are opened from their projects.
  const [section, applications, uuid, ...extra] = rest;
  if (
    section === "data-access-requests" &&
    applications === "applications" &&
    !extra.length &&
    (uuid === undefined || UUID.test(uuid))
  ) {
    return ROUTES.profileResearcherProjects.path;
  }

  return null;
}
