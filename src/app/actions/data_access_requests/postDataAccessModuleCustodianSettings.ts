"use server";

import { DataAccessModuleCustodianSettings } from "@/services/data_access_requests";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

/**
 * A one-time link that signs the custodian admin in to the Data Access Module's
 * settings. On failure, `data` is a message to show.
 */
export default async (
  options?: ResponseOptions
): Promise<ResponseJson<DataAccessModuleCustodianSettings | string | null>> => {
  const response = await postRequest(
    `${process.env.NEXT_PUBLIC_API_V1_URL}/data_access_module/custodian_settings`
  );

  return handleJsonResponse(response, { suppressThrow: true, ...options });
};
