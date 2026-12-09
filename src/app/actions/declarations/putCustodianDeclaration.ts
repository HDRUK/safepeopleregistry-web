"use server";

import {
  CustodianDeclaration,
  PutCustodianDeclarationPayload,
} from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { putRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  custodianId: number,
  payload: PutCustodianDeclarationPayload,
  options?: ResponseOptions
): Promise<ResponseJson<CustodianDeclaration>> => {
  const response = await putRequest(
    `/custodians/${custodianId}/declaration`,
    payload
  );

  return handleJsonResponse(response, options);
};
