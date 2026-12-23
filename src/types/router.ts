import { UserGroup } from "@/consts/user";
import { RoleConfig } from "./roles";

interface RouteParams<T> {
  params: T;
}

interface RoutePermissions extends RoleConfig {
  path: string;
}

interface RouteConfig {
  path: string;
  permissions?: UserGroup[];
}

interface Routes {
  invite: RouteConfig;
  register: RouteConfig;
  noOrganisation: RouteConfig;
  addAffiliation: RouteConfig;
  homepage: RouteConfig;
  about: RouteConfig;
  faq: RouteConfig;
  glossary: RouteConfig;
  contact: RouteConfig;
  getInvolved: RouteConfig;
  developerResources: RouteConfig;
  usersCustodian: RouteConfig;
  profileCustodian: RouteConfig;
  profileCustodianUserById: RouteConfig;
  profileCustodianHome: RouteConfig;
  profileCustodianContacts: RouteConfig;
  profileCustodianProjects: RouteConfig;
  profileCustodianProjectsSafeProject: RouteConfig;
  profileCustodianProjectsSafeData: RouteConfig;
  profileCustodianProjectsSafePeople: RouteConfig;
  profileCustodianProjectsSafeSettings: RouteConfig;
  profileCustodianProjectsSafeOutputs: RouteConfig;
  profileCustodianOrganisations: RouteConfig;
  profileCustodianOrganisationsPeople: RouteConfig;
  profileCustodianOrganisationsContactDetails: RouteConfig;
  profileCustodianOrganisationsDigitalIdentifiers: RouteConfig;
  profileCustodianOrganisationsSectorWebsite: RouteConfig;
  profileCustodianOrganisationsDataSecurityCompliance: RouteConfig;
  profileCustodianOrganisationsAutomatedFlags: RouteConfig;
  profileCustodianConfiguration: RouteConfig;
  profileCustodianDataAccessRequests: RouteConfig;
  profileCustodianConfigurationWebhooks: RouteConfig;
  profileCustodianConfigurationIntegrations: RouteConfig;
  profileCustodianConfigurationRules: RouteConfig;
  profileCustodianConfigurationValidationChecks: RouteConfig;
  profileCustodianConfigurationUserDeclarations: RouteConfig;
  profileCustodianKeycards: RouteConfig;
  profileCustodianUsers: RouteConfig;
  profileCustodianUsersProjects: RouteConfig;
  profileCustodianUsersHistory: RouteConfig;
  profileCustodianUsersTrainingAccreditations: RouteConfig;
  profileCustodianUsersCustodianOrgInfo: RouteConfig;
  profileCustodianUsersIdentity: RouteConfig;
  profileCustodianUsersAffiliations: RouteConfig;
  profileCustodianUsersUserDeclarations: RouteConfig;
  permissionsOrganisationCustodian: RouteConfig;
  permissionsResearcherCustodian: RouteConfig;
  profileOrganisationHome: RouteConfig;
  profileResearcher: RouteConfig;
  profileResearcherCompletion: RouteConfig;
  profileResearcherTraining: RouteConfig;
  profileResearcherUserDeclarations: RouteConfig;
  profileResearcherExperience: RouteConfig;
  profileResearcherIdentity: RouteConfig;
  profileResearcherDigitalIdentifiers: RouteConfig;
  profileResearcherAffiliations: RouteConfig;
  profileResearcherHome: RouteConfig;
  profileResearcherProjects: RouteConfig;
  profileResearcherProjectsSafeProject: RouteConfig;
  profileResearcherProjectsSafeData: RouteConfig;
  profileResearcherProjectsSafePeople: RouteConfig;
  profileResearcherProjectsSafeSettings: RouteConfig;
  profileResearcherProjectsSafeOutputs: RouteConfig;
  profileOrganisation: RouteConfig;
  profileOrganisationActions: RouteConfig;
  profileOrganisationDetails: RouteConfig;
  profileOrganisationDetailsNameAndAddress: RouteConfig;
  profileOrganisationDetailsOrganisationDetails: RouteConfig;
  profileOrganisationDetailsDigitalIdentifiers: RouteConfig;
  profileOrganisationDetailsSecurityCompliance: RouteConfig;
  profileOrganisationDetailsSro: RouteConfig;
  profileOrganisationUserAdministration: RouteConfig;
  profileOrganisationTeamAdministration: RouteConfig;
  profileOrganisationUserAdministrationDelegates: RouteConfig;
  profileOrganisationUserAdministrationEmployeeStudent: RouteConfig;
  profileOrganisationUsersHistory: RouteConfig;
  profileOrganisationUsersIdentity: RouteConfig;
  profileOrganisationUsersTrainingAccreditations: RouteConfig;
  profileOrganisationUsersProjects: RouteConfig;
  profileOrganisationUsersAffiliations: RouteConfig;
  profileOrganisationProjects: RouteConfig;
  profileOrganisationProjectsSponsored: RouteConfig;
  profileOrganisationProjectsSafeProject: RouteConfig;
  profileOrganisationProjectsSafeData: RouteConfig;
  profileOrganisationProjectsSafePeople: RouteConfig;
  profileOrganisationProjectsSafeSettings: RouteConfig;
  profileOrganisationProjectsSafeOutputs: RouteConfig;
  profileAdmin: RouteConfig;
}

export type { RoutePermissions, RouteConfig, Routes, RouteParams };
