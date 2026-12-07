"use server";

import { DataAccessRequestApplicationResponse } from "@/services/data_access_requests";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

/**
 * Starts a new data access request for a project in the HDR UK Data Access
 * Module. Refused (409) while the researcher has one in progress. On
 * failure, `data` is a message to show.
 */
export default async (
  projectId: number,
  options?: ResponseOptions
): Promise<
  ResponseJson<DataAccessRequestApplicationResponse | string | null>
> => {
  const response = await postRequest(
    `${process.env.NEXT_PUBLIC_API_V1_URL}/projects/${projectId}/data_access_request/applications`
  );

  return handleJsonResponse(response, { suppressThrow: true, ...options });
};
