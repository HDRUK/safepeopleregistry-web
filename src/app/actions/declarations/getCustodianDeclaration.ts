"use server";

import { CustodianDeclaration } from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { getRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  custodianId: number,
  options?: ResponseOptions
): Promise<ResponseJson<CustodianDeclaration | null>> => {
  const response = await getRequest(`/custodians/${custodianId}/declaration`);

  return handleJsonResponse(response, options);
};
