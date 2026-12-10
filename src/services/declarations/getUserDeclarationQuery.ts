import getUserDeclaration from "@/app/actions/declarations/getUserDeclaration";
import { QueryOptions } from "@/types/requests";
import { UseQueryOptions } from "@tanstack/react-query";

export default function getUserDeclarationQuery(
  registryId?: number,
  custodianId?: number,
  options?: QueryOptions
) {
  return {
    queryKey: [
      "getUserDeclaration",
      registryId,
      custodianId,
      ...(options?.queryKeySuffix || []),
    ],
    queryFn: ({ queryKey }) =>
      getUserDeclaration(queryKey[1] as number, queryKey[2] as number, {
        error: { message: "getUserDeclarationError" },
        ...options?.responseOptions,
      }),
    enabled: !!registryId && !!custodianId,
    ...options,
  } as UseQueryOptions<Awaited<ReturnType<typeof getUserDeclaration>>>;
}
