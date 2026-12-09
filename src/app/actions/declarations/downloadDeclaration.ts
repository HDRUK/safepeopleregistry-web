"use server";

import downloadDeclarationFile from "./downloadDeclarationFile";

export default async (custodianId: number) =>
  downloadDeclarationFile(
    `/declarations/${custodianId}/download`,
    "user_declaration.pdf"
  );
