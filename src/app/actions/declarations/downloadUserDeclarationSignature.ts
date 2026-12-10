"use server";

import downloadDeclarationFile from "./downloadDeclarationFile";

export default async (registryId: number, signatureId: number) =>
  downloadDeclarationFile(
    `/registries/${registryId}/declaration_signatures/${signatureId}/download`,
    "signed_user_declaration.pdf"
  );
