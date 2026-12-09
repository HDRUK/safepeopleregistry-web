import postSignUserDeclaration from "@/app/actions/declarations/postSignUserDeclaration";
import { SignUserDeclarationPayload } from "./types";

export const SIGNED_NAME_MISMATCH_ERROR = "signedNameMismatch";
export const SIGN_DECLARATION_ERROR = "signDeclarationError";

interface SignUserDeclarationVariables {
  custodianId: number;
  payload: SignUserDeclarationPayload;
}

export default function postSignUserDeclarationQuery(registryId?: number) {
  return {
    mutationKey: ["postSignUserDeclaration", registryId],
    mutationFn: async ({
      custodianId,
      payload,
    }: SignUserDeclarationVariables) => {
      // Read the status here rather than letting the server action throw:
      // a 400 means the typed name didn't match and belongs on the field.
      const response = await postSignUserDeclaration(
        registryId as number,
        custodianId,
        payload,
        { suppressThrow: true }
      );

      if (!response?.ok) {
        throw new Error(
          response?.status === 400
            ? SIGNED_NAME_MISMATCH_ERROR
            : SIGN_DECLARATION_ERROR
        );
      }

      return response;
    },
  };
}
