import { PropsWithChildren } from "react";
import Layout from "../components/Layout";
import { PageTabs } from "../consts/tabs";

function UserDeclarationsLayout({ children }: PropsWithChildren) {
  return (
    <Layout params={{ tabId: PageTabs.USER_DECLARATIONS }}>{children}</Layout>
  );
}

export default UserDeclarationsLayout;
