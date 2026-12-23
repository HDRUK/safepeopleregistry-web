import { ROUTES } from "@/consts/router";
import { logout } from "cypress/support/utils/common";
import { loginCustodian } from "cypress/support/utils/custodian/auth";
import {
  addNewProject,
  hasSponsoredProject,
} from "cypress/support/utils/custodian/projects";
import { DEFAULT_PROJECT } from "cypress/support/utils/data";
import { loginOrganisation } from "cypress/support/utils/organisation/auth";
import {
  confirmOrganisationSponsorship,
  hasOrganisationSponsorshipStatus,
} from "cypress/support/utils/organisation/projects";

const dataProject = DEFAULT_PROJECT;

describe("Projects organisation journey", () => {
  before(() => {
    loginCustodian();
    cy.visitFirst(ROUTES.profileCustodianProjects.path);

    addNewProject(dataProject);
  });

  beforeEach(() => {
    loginOrganisation();

    cy.visitFirst(ROUTES.profileOrganisationProjects.path);
  });

  after(() => {
    logout();
  });

  it("should have no detectable accessibility violations on load", () => {
    cy.waitForLoadingToFinish();
    cy.checkA11yPage();
  });

  it("Shows sponsored projects", () => {
    cy.visitFirst(ROUTES.profileOrganisationProjects.path);

    hasSponsoredProject(dataProject);
  });

  it("Confirms sponsorship", () => {
    cy.clickSubTab("Sponsored Projects");

    cy.getResultsCellByValue(dataProject.title).within(() => {
      cy.contains("a", dataProject.title).click();
    });

    confirmOrganisationSponsorship("Confirm sponsorship");

    hasOrganisationSponsorshipStatus("Confirmed");
  });

  it("Declines sponsorship", () => {
    cy.clickSubTab("Sponsored Projects");

    cy.getResultsCellByValue(dataProject.title).within(() => {
      cy.contains("a", dataProject.title).click();
    });

    confirmOrganisationSponsorship("Decline sponsorship");

    hasOrganisationSponsorshipStatus("Declined");
  });
});
