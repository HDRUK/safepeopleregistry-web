import { PropsWithChildren } from "react";
import Layout from "../components/Layout";
import { PageTabs } from "../consts/tabs";

function DataAccessRequestsLayout({ children }: PropsWithChildren) {
  return (
    <Layout params={{ tabId: PageTabs.DATA_ACCESS_REQUESTS }}>
      {children}
    </Layout>
  );
}

export default DataAccessRequestsLayout;
