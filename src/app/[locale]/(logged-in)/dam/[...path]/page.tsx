import { redirect } from "next/navigation";
import { sprPathForDamLink } from "@/utils/dataAccessModule";

/**
 * Links in Data Access Module emails (the DAM tenant's web URL is SPR's
 * /en/dam): opens the matching SPR page, after signing in. Anything else
 * goes to the home page. See docs/INTEGRATIONS/DATA_ACCESS_MODULE.md.
 */
async function DamLinkPage({
  params,
}: {
  params: Promise<{ locale: string; path: string[] }>;
}) {
  const { locale, path } = await params;

  redirect(`/${locale}${sprPathForDamLink(path) ?? "/"}`);
}

export default DamLinkPage;
