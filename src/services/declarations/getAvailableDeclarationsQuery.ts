import getAvailableDeclarations from "@/app/actions/declarations/getAvailableDeclarations";
import { QueryOptions } from "@/types/requests";
import { UseQueryOptions } from "@tanstack/react-query";

export default function getAvailableDeclarationsQuery(options?: QueryOptions) {
  return {
    queryKey: ["getAvailableDeclarations", ...(options?.queryKeySuffix || [])],
    queryFn: () =>
      getAvailableDeclarations({
        error: { message: "getAvailableDeclarationsError" },
        ...options?.responseOptions,
      }),
    ...options,
  } as UseQueryOptions<Awaited<ReturnType<typeof getAvailableDeclarations>>>;
}
