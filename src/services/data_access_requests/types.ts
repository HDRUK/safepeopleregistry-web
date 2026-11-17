/** A short-lived Data Access Module session token for the signed-in user. */
export interface DataAccessModuleSession {
  token: string;
  expires_at: string;
}

/**
 * The researcher's data access requests for a project: a token to open them
 * in the DAM, the dataset ids they're listed by, and which are still in
 * progress (drafts, or being reviewed), newest first.
 */
export interface DataAccessRequestResponse extends DataAccessModuleSession {
  dataset_ids: string[];
  in_progress: string[];
}

/** A new data access request for a project. */
export interface DataAccessRequestApplicationResponse {
  application_uuid: string;
}

/** A Data Access Module session for a custodian user, on their custodian (team). */
export interface DataAccessModuleCustodianSession extends DataAccessModuleSession {
  team_id: string;
  /** Whether they can open the DAM settings (custodian admins). */
  settings: boolean;
}

/** A one-time link that signs a custodian admin in to the DAM settings. */
export interface DataAccessModuleCustodianSettings {
  url: string;
}
