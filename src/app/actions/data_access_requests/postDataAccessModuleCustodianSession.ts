"use server";

import { DataAccessModuleCustodianSession } from "@/services/data_access_requests";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

/**
 * A Data Access Module session for the signed-in custodian user, with what they
 * may do there. On failure, `data` is a message to show.
 */
export default async (
  options?: ResponseOptions
): Promise<ResponseJson<DataAccessModuleCustodianSession | string | null>> => {
  const response = await postRequest(
    `${process.env.NEXT_PUBLIC_API_V1_URL}/data_access_module/custodian_session`
  );

  return handleJsonResponse(response, { suppressThrow: true, ...options });
};
