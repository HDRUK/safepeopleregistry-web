import getUserDeclarations from "@/app/actions/declarations/getUserDeclarations";
import { QueryOptions } from "@/types/requests";
import { UseQueryOptions } from "@tanstack/react-query";

export default function getUserDeclarationsQuery(
  registryId?: number,
  options?: QueryOptions
) {
  return {
    queryKey: [
      "getUserDeclarations",
      registryId,
      ...(options?.queryKeySuffix || []),
    ],
    queryFn: ({ queryKey }) =>
      getUserDeclarations(queryKey[1] as number, {
        error: { message: "getUserDeclarationsError" },
        ...options?.responseOptions,
      }),
    enabled: !!registryId,
    ...options,
  } as UseQueryOptions<Awaited<ReturnType<typeof getUserDeclarations>>>;
}
