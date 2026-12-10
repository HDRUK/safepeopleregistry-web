"use server";

import { AvailableDeclaration } from "@/services/declarations/types";
import { handleJsonResponse } from "@/services/requestHelpers";
import { getRequest } from "@/services/requests";
import { ResponseJson, ResponseOptions } from "@/types/requests";

export default async (
  options?: ResponseOptions
): Promise<ResponseJson<AvailableDeclaration[]>> => {
  const response = await getRequest(`/declarations/available`);

  return handleJsonResponse(response, options);
};
