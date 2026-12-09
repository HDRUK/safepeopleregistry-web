"use server";

import { CustodianRegistryDeclaration } from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { getRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  custodianId: number,
  registryId: number,
  options?: ResponseOptions
): Promise<ResponseJson<CustodianRegistryDeclaration>> => {
  const response = await getRequest(
    `/custodians/${custodianId}/registries/${registryId}/declaration`
  );

  return handleJsonResponse(response, options);
};
