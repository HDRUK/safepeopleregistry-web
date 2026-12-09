import getCustodianDeclaration from "@/app/actions/declarations/getCustodianDeclaration";
import { QueryOptions } from "@/types/requests";
import { UseQueryOptions } from "@tanstack/react-query";

export default function getCustodianDeclarationQuery(
  custodianId?: number,
  options?: QueryOptions
) {
  return {
    queryKey: [
      "getCustodianDeclaration",
      custodianId,
      ...(options?.queryKeySuffix || []),
    ],
    queryFn: ({ queryKey }) =>
      getCustodianDeclaration(queryKey[1] as number, {
        error: { message: "getCustodianDeclarationError" },
        ...options?.responseOptions,
      }),
    enabled: !!custodianId,
    ...options,
  } as UseQueryOptions<Awaited<ReturnType<typeof getCustodianDeclaration>>>;
}
