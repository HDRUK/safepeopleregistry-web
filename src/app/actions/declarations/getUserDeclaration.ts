"use server";

import { UserDeclaration } from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { getRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  registryId: number,
  custodianId: number,
  options?: ResponseOptions
): Promise<ResponseJson<UserDeclaration>> => {
  const response = await getRequest(
    `/registries/${registryId}/declarations/${custodianId}`
  );

  return handleJsonResponse(response, options);
};
