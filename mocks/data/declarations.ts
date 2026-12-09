import {
  AvailableDeclaration,
  CustodianDeclaration,
  CustodianRegistryDeclaration,
  DeclarationSignature,
  DeclarationSignatureMethod,
  DeclarationStatus,
  DeclarationType,
  DeclarationVersion,
  UserDeclaration,
} from "@/services/declarations/types";
import { faker } from "@faker-js/faker";

const mockedDeclarationVersion = (
  version?: Partial<DeclarationVersion>
): DeclarationVersion => ({
  id: faker.number.int({ max: 1000 }),
  version: 1,
  type: DeclarationType.EMBEDDED,
  body: "I will keep the data safe.\nI will not share my access.",
  file: null,
  created_at: "2026-01-10T09:00:00.000000Z",
  ...version,
});

const mockedDeclarationSignature = (
  signature?: Partial<DeclarationSignature>
): DeclarationSignature => ({
  id: faker.number.int({ max: 1000 }),
  custodian_id: 1,
  registry_id: 1,
  method: DeclarationSignatureMethod.TYPED,
  signed_name: "Jane Doe",
  signed_at: "2026-03-12T10:00:00.000000Z",
  expires_at: "2028-03-12T10:00:00.000000Z",
  status: DeclarationStatus.SIGNED,
  version: mockedDeclarationVersion(),
  file: null,
  ...signature,
});

const mockedCustodianDeclaration = (
  declaration?: Partial<CustodianDeclaration>
): CustodianDeclaration => ({
  id: faker.number.int({ max: 1000 }),
  custodian_id: 1,
  validity_months: 12,
  requires_manual_check: false,
  current_version: mockedDeclarationVersion(),
  updated_at: "2026-01-10T09:00:00.000000Z",
  ...declaration,
});

const mockedCustodianRegistryDeclaration = (
  declaration?: Partial<CustodianRegistryDeclaration>
): CustodianRegistryDeclaration => ({
  status: DeclarationStatus.SIGNED,
  declaration: mockedDeclarationVersion(),
  signature: mockedDeclarationSignature(),
  seal_valid: true,
  ...declaration,
});

const mockedAvailableDeclaration = (
  declaration?: Partial<AvailableDeclaration>
): AvailableDeclaration => ({
  custodian_id: faker.number.int({ min: 100, max: 1000 }),
  custodian_name: "Example Data Custodian",
  type: DeclarationType.EMBEDDED,
  ...declaration,
});

const mockedUserDeclaration = (
  declaration?: Partial<UserDeclaration>
): UserDeclaration => ({
  custodian: { id: 1, name: "Example Data Custodian" },
  projects: [{ id: 1, title: "Example Project" }],
  declaration: mockedDeclarationVersion({ body: undefined }),
  signature: null,
  status: DeclarationStatus.NOT_SIGNED,
  ...declaration,
});

export {
  mockedAvailableDeclaration,
  mockedCustodianDeclaration,
  mockedCustodianRegistryDeclaration,
  mockedDeclarationSignature,
  mockedDeclarationVersion,
  mockedUserDeclaration,
};
