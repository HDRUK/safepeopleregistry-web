import putCustodianDeclaration from "@/app/actions/declarations/putCustodianDeclaration";
import { PutCustodianDeclarationPayload } from "./types";

export default function putCustodianDeclarationQuery(custodianId?: number) {
  return {
    mutationKey: ["putCustodianDeclaration", custodianId],
    mutationFn: (payload: PutCustodianDeclarationPayload) =>
      putCustodianDeclaration(custodianId as number, payload, {
        error: { message: "putCustodianDeclarationError" },
      }),
  };
}
