import type { Metadata } from "next";
import { SITE_NAME } from "@/utils/metadata";
import Page from "../components/Page";
import { PageTabs } from "../consts/tabs";

export const metadata: Metadata = {
  title: `User declarations | ${SITE_NAME}`,
  description:
    "Read and sign the User declarations that Data Custodians require on Safe People Registry.",
};

function UserDeclarationsPage() {
  return (
    <Page
      params={{
        tabId: PageTabs.USER_DECLARATIONS,
      }}
    />
  );
}

export default UserDeclarationsPage;
