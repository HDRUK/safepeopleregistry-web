import { useStore } from "@/data/store";
import { PageBody, PageSection } from "@/modules";
import OrganisationsSubsidiariesTable from "@/modules/OrganisationsSubsidiariesTable";
import OrganisationsNameAddressDetails from "@/modules/OrganisationsNameAddressDetails";
import { useTranslations } from "next-intl";
import { Box, Typography } from "@mui/material";
import OrganisationsSroDetails from "@/modules/OrganisationsSroDetails";

const NAMESPACE_TRANSLATION = "Organisations";
const NAMESPACE_TRANSLATION_PARENTS = "Organisations.Parents";
const NAMESPACE_TRANSLATION_SUBSIDIARIES = "Organisations.Subsidiaries";

const PARENT_HEADING_ID = "organisation-contact-details-parent-title";
const SUBSIDIARIES_HEADING_ID =
  "organisation-contact-details-subsidiaries-title";

export default function OrganisationsContactDetails() {
  const t = useTranslations(NAMESPACE_TRANSLATION);
  const tParents = useTranslations(NAMESPACE_TRANSLATION_PARENTS);
  const tSubsidiaries = useTranslations(NAMESPACE_TRANSLATION_SUBSIDIARIES);

  const { organisation, projectOrganisation } = useStore(state => ({
    organisation: state.getCurrentOrganisation(),
    projectOrganisation: state.getCurrentProjectOrganisation(),
  }));

  const relatedOrganisations = organisation.subsidiaries ?? [];
  const parents = relatedOrganisations.filter(s => s.is_parent);
  const subsidiaries = relatedOrganisations.filter(s => !s.is_parent);

  return (
    <PageBody heading={t("organisationsContactDetails")}>
      <PageSection>
        <OrganisationsNameAddressDetails organisationData={organisation} />
      </PageSection>
      <PageSection>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            maxWidth: {
              lg: "50%",
            },
          }}>
          <Box component="section" aria-labelledby={PARENT_HEADING_ID}>
            <Typography
              id={PARENT_HEADING_ID}
              variant="h6"
              component="h3"
              sx={{ mb: 1 }}>
              {tParents("heading")}
            </Typography>
            <OrganisationsSubsidiariesTable
              includeColumns={["organisationName", "address"]}
              data={parents}
              t={tParents}
              isPaginated={false}
              noResultsMessage={tParents("noResultsMessage")}
            />
          </Box>
          <Box component="section" aria-labelledby={SUBSIDIARIES_HEADING_ID}>
            <Typography
              id={SUBSIDIARIES_HEADING_ID}
              variant="h6"
              component="h3"
              sx={{ mb: 1 }}>
              {tSubsidiaries("heading")}
            </Typography>
            <OrganisationsSubsidiariesTable
              includeColumns={["organisationName", "address"]}
              data={subsidiaries}
              t={tSubsidiaries}
              isPaginated={false}
              noResultsMessage={tSubsidiaries("noResultsMessage")}
            />
          </Box>
        </Box>
      </PageSection>
      <PageSection>
        <Box
          sx={{
            maxWidth: {
              lg: "80%",
            },
          }}>
          <OrganisationsSroDetails
            organisation={projectOrganisation.organisation}
          />
        </Box>
      </PageSection>
    </PageBody>
  );
}
