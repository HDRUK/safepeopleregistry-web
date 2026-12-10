"use server";

import { DataAccessModuleSession } from "@/services/data_access_requests";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

/** A fresh Data Access Module session token for the signed-in user. */
export default async (
  options?: ResponseOptions
): Promise<ResponseJson<DataAccessModuleSession | string | null>> => {
  const response = await postRequest(
    `${process.env.NEXT_PUBLIC_API_V1_URL}/data_access_module/session`
  );

  return handleJsonResponse(response, { suppressThrow: true, ...options });
};
