import type { Metadata } from "next";
import { PageBodyContainer } from "@/modules";
import CustodianDataAccessRequests from "@/organisms/CustodianDataAccessRequests";
import { SITE_NAME } from "@/utils/metadata";

export const metadata: Metadata = {
  title: `Data access requests | ${SITE_NAME}`,
  description: "Review and decide on data access requests to your custodian.",
};

function DataAccessRequestsPage() {
  return (
    <PageBodyContainer>
      <CustodianDataAccessRequests />
    </PageBodyContainer>
  );
}

export default DataAccessRequestsPage;
