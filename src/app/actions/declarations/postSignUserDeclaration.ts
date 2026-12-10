"use server";

import {
  DeclarationSignature,
  SignUserDeclarationPayload,
} from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { postRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  registryId: number,
  custodianId: number,
  payload: SignUserDeclarationPayload,
  options?: ResponseOptions
): Promise<ResponseJson<DeclarationSignature>> => {
  const response = await postRequest(
    `/registries/${registryId}/declarations/${custodianId}/sign`,
    payload
  );

  return handleJsonResponse(response, options);
};
