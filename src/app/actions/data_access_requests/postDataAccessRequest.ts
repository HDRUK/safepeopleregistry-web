"use server";

import { DataAccessRequestResponse } from "@/services/data_access_requests";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

/**
 * Opens the researcher's data access requests for a project in the HDR UK
 * Data Access Module: a session token, and which are in progress. Nothing is
 * created. On failure, `data` is a message to show.
 */
export default async (
  projectId: number,
  options?: ResponseOptions
): Promise<ResponseJson<DataAccessRequestResponse | string | null>> => {
  const response = await postRequest(
    `${process.env.NEXT_PUBLIC_API_V1_URL}/projects/${projectId}/data_access_request`
  );

  return handleJsonResponse(response, { suppressThrow: true, ...options });
};
