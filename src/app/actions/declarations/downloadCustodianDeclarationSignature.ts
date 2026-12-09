"use server";

import downloadDeclarationFile from "./downloadDeclarationFile";

export default async (custodianId: number, signatureId: number) =>
  downloadDeclarationFile(
    `/custodians/${custodianId}/declaration_signatures/${signatureId}/download`,
    "signed_user_declaration.pdf"
  );
