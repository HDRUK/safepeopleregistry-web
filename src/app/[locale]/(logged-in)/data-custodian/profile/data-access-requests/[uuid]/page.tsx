import type { Metadata } from "next";
import { PageBodyContainer } from "@/modules";
import CustodianDataAccessRequests from "@/organisms/CustodianDataAccessRequests";
import { SITE_NAME } from "@/utils/metadata";

export const metadata: Metadata = {
  title: `Data access request | ${SITE_NAME}`,
  description: "Review and decide on a data access request to your custodian.",
};

async function DataAccessRequestPage({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const { uuid } = await params;

  return (
    <PageBodyContainer>
      <CustodianDataAccessRequests uuid={uuid} />
    </PageBodyContainer>
  );
}

export default DataAccessRequestPage;
