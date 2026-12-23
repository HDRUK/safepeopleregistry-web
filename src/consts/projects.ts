import { Status } from "./application";

enum ProjectDetailsAccessType {
  TRE = "TRE",
  RELEASE = "RELEASE",
}

enum RequestFrequency {
  ONE_OFF = "ONE-OFF",
  RECURRING = "RECURRING",
}

enum ProjectsListTabs {
  PROJECTS = "projects",
  SPONSORED = "sponsored",
}

const DISABLED_ORGANISATION_STATUS = [Status.INVITED, Status.SYSTEM_APPROVAL];
const DISABLED_USER_STATUS = [Status.INVITED];

export {
  ProjectDetailsAccessType,
  ProjectsListTabs,
  RequestFrequency,
  DISABLED_ORGANISATION_STATUS,
  DISABLED_USER_STATUS,
};
