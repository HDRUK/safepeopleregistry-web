import { COMPLETE_AFFILIATION_PARAM } from "@/consts/user";
import { useStore } from "@/data/store";
import { Link } from "@/i18n/routing";
import { useIncompleteAffiliations } from "@/services/affiliations";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import { Button } from "@mui/material";
import { useTranslations } from "next-intl";

const NAMESPACE_TRANSLATION_PROFILE = "Profile";

export default function useCompleteAffiliationAction() {
  const tProfile = useTranslations(NAMESPACE_TRANSLATION_PROFILE);
  const { user, routes } = useStore(state => ({
    routes: state.getApplication().routes,
    user: state.getUser(),
  }));

  const { incompleteAffiliations, unverifiedAffiliations } =
    useIncompleteAffiliations(user?.registry_id);

  const affiliationsPath = routes.profileResearcherAffiliations.path;

  const affiliationAction = incompleteAffiliations.length
    ? {
        affiliations: incompleteAffiliations,
        warningKey: "completeAffiliationWarning",
        buttonTextKey: "completeAffiliationActionButton",
        getHref: (id: number) =>
          `${affiliationsPath}?${COMPLETE_AFFILIATION_PARAM}=${id}`,
      }
    : {
        affiliations: unverifiedAffiliations,
        warningKey: "verifyAffiliationEmailWarning",
        buttonTextKey: "verifyAffiliationEmailActionButton",
        getHref: () => affiliationsPath,
      };

  const { affiliations } = affiliationAction;
  const [firstAffiliation] = affiliations;

  if (!firstAffiliation) return undefined;

  return {
    affiliations_complete: {
      icon: <WorkOutlineIcon />,
      heading: tProfile("completeAffiliationActionTitle"),
      description: `${tProfile(affiliationAction.warningKey, {
        organisationName:
          firstAffiliation.organisation?.organisation_name ?? "",
      })}${
        affiliations.length > 1
          ? ` ${tProfile("otherAffiliationsAlsoNeedThis", {
              count: affiliations.length - 1,
            })}`
          : ""
      }`,
      action: (
        <Button
          component={Link}
          variant="contained"
          href={affiliationAction.getHref(firstAffiliation.id)}
          sx={{ whiteSpace: "nowrap" }}>
          {tProfile(affiliationAction.buttonTextKey)}
        </Button>
      ),
    },
  };
}
