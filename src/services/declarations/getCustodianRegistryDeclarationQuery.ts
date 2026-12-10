import getCustodianRegistryDeclaration from "@/app/actions/declarations/getCustodianRegistryDeclaration";
import { QueryOptions } from "@/types/requests";
import { UseQueryOptions } from "@tanstack/react-query";

export default function getCustodianRegistryDeclarationQuery(
  custodianId?: number,
  registryId?: number,
  options?: QueryOptions
) {
  return {
    queryKey: [
      "getCustodianRegistryDeclaration",
      custodianId,
      registryId,
      ...(options?.queryKeySuffix || []),
    ],
    queryFn: ({ queryKey }) =>
      getCustodianRegistryDeclaration(
        queryKey[1] as number,
        queryKey[2] as number,
        {
          error: { message: "getCustodianRegistryDeclarationError" },
          ...options?.responseOptions,
        }
      ),
    enabled: !!custodianId && !!registryId,
    ...options,
  } as UseQueryOptions<
    Awaited<ReturnType<typeof getCustodianRegistryDeclaration>>
  >;
}
