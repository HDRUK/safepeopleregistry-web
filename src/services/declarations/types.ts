export enum DeclarationType {
  EMBEDDED = "embedded",
  PDF = "pdf",
}

export enum DeclarationStatus {
  SIGNED = "signed",
  EXPIRED = "expired",
  NOT_SIGNED = "not_signed",
}

export enum DeclarationSignatureMethod {
  TYPED = "typed",
  UPLOAD = "upload",
}

export interface DeclarationFileRef {
  id: number;
  name: string;
}

export interface DeclarationVersion {
  id: number;
  version: number;
  type: DeclarationType;
  body?: string | null;
  file: DeclarationFileRef | null;
  created_at: string;
}

export interface DeclarationSignature {
  id: number;
  custodian_id: number;
  registry_id: number;
  method: DeclarationSignatureMethod;
  signed_name: string | null;
  signed_at: string;
  expires_at: string | null;
  status: DeclarationStatus.SIGNED | DeclarationStatus.EXPIRED;
  version: DeclarationVersion;
  file: DeclarationFileRef | null;
}

export interface CustodianDeclaration {
  id: number;
  custodian_id: number;
  validity_months: number | null;
  requires_manual_check: boolean;
  current_version: DeclarationVersion;
  updated_at: string;
}

export interface PutCustodianDeclarationPayload {
  type: DeclarationType;
  body?: string;
  file_id?: number;
  validity_months: number | null;
  requires_manual_check: boolean;
}

export interface CustodianRegistryDeclaration {
  status: DeclarationStatus;
  declaration: DeclarationVersion | null;
  signature: DeclarationSignature | null;
  seal_valid: boolean | null;
}

export interface AvailableDeclaration {
  custodian_id: number;
  custodian_name: string;
  type: DeclarationType;
}

export interface UserDeclaration {
  custodian: { id: number; name: string };
  projects: { id: number; title: string }[];
  declaration: DeclarationVersion;
  signature: DeclarationSignature | null;
  status: DeclarationStatus;
}

export interface SignUserDeclarationPayload {
  signed_name?: string;
  file_id?: number;
}

export interface DownloadedDeclarationFile {
  blob: Blob;
  fileName: string;
  contentType: string;
}
