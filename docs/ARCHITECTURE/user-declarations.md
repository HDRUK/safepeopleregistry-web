# User declarations (web)

A Custodian can require Users (researchers) to sign a **User declaration** before they get access to its projects. This document covers the web side. The API contract, data model and signing rules live in the API repository: `speedi-as-api/docs/ARCHITECTURE/user-declarations.md`.

## Feature flag

Everything is behind `isUserDeclarationsEnabled` (`src/flags.ts`, Pennant key `UserDeclarationsEnabled`). It is resolved in `src/app/[locale]/layout.tsx` and read with `useFeatures()`.

When the flag is off:

- the user profile tab, the Custodian configuration sub-tab and the Custodian "project user" sub-tab are not shown;
- visiting those routes directly calls `notFound()` (same approach as the SSO sub-tab);
- the validation checklist card shows no signature status and makes no request.

## UI surfaces

| Surface | Route | Component |
|---|---|---|
| User: sign declarations | `/user/profile/user-declarations` (tab between Training and Projects) | `user/profile/components/UserDeclarations/UserDeclarations.tsx` |
| User: read and sign modal (embedded or PDF) | modal | `UserDeclarations/UserDeclarationSignModal.tsx` |
| User: add (pre-sign) a Custodian | modal | `UserDeclarations/AddUserDeclarationModal.tsx` |
| Custodian: configure the declaration | `/data-custodian/profile/configuration/user-declarations` | `data-custodian/profile/components/UserDeclarationsConfig/` |
| Custodian: view a User's signature | `/data-custodian/profile/projectUsers/{projectUserId}/user_declarations` | `src/organisms/CustodianUserDeclaration` |
| Custodian: validation checklist status | card for the `user_declaration_signed` check | `src/organisms/UserDeclarationCheckStatus`, used by `src/organisms/ActionsPanelValidationCheck` |

Shared pieces:

- `src/components/DeclarationText`: shows declaration text. The text comes from a Custodian, so it is **always rendered as plain text** (never HTML), with line breaks kept by `white-space: pre-wrap`.
- `src/utils/declarations.ts`: date formats (`12 Mar 2026` for chips and the checklist, `12 March 2026` in modals and the Custodian view).

## Data flow

Server actions are in `src/app/actions/declarations/`. Query and mutation factories, and the types, are in `src/services/declarations/`.

| Factory | Endpoint |
|---|---|
| `getUserDeclarationsQuery(registryId)` | `GET /registries/{registryId}/declarations` |
| `getUserDeclarationQuery(registryId, custodianId)` | `GET /registries/{registryId}/declarations/{custodianId}` |
| `getAvailableDeclarationsQuery()` | `GET /declarations/available` |
| `postSignUserDeclarationQuery(registryId)` | `POST /registries/{registryId}/declarations/{custodianId}/sign` |
| `getCustodianDeclarationQuery(custodianId)` | `GET /custodians/{custodianId}/declaration` |
| `putCustodianDeclarationQuery(custodianId)` | `PUT /custodians/{custodianId}/declaration` |
| `getCustodianRegistryDeclarationQuery(custodianId, registryId)` | `GET /custodians/{custodianId}/registries/{registryId}/declaration` |

Downloads (`downloadDeclaration`, `downloadUserDeclarationSignature`, `downloadCustodianDeclarationSignature`) return `{ blob, fileName }` and are saved with `downloadBlob`. On a User's profile the Custodian can always download the signed copy: the User's scan for PDF declarations, or the certificate of signing for typed ones, shown under the signed text. They share `downloadDeclarationFile.ts`, which is deliberately not a server action so the client can't pass it an arbitrary URL.

### Signing

- **Embedded**: the modal checks the typed name is not empty, then posts `{ signed_name }`. The mutation reads the response status itself (`suppressThrow`): a 400 means the name doesn't match the profile and is shown on the name field. Any other failure shows an error alert.
- **PDF**: the scan is uploaded with `useFileUpload` and `useUserFileUpload` (`file_type=user_declaration`, `entity_type=RESEARCHER`, `registry_id`). Once the file's virus scan reaches `processed`, the modal posts `{ file_id }`.
- After signing, the detail is refetched, the list is refetched (`onSigned`) and a "User declaration signed" alert is shown.
- The **Add** modal lists `GET /declarations/available` without the Custodians already in the table, then opens the sign modal for the chosen one. The detail endpoint returns no projects, so the modal shows "No projects yet (pre-signed)".

### Custodian configuration

A `react-hook-form` and `yup` form. The text is required for `embedded`, and a processed PDF is required for `pdf` ("Upload a PDF declaration before saving"). A new PDF is uploaded through `POST /files` (`file_type=custodian_declaration`, `entity_type=CUSTODIAN`, `custodian_id`). `file_id` is only set on the form once the scan has passed. While a replacement uploads or scans, `file_id` is cleared, so Save can't quietly re-save the previous PDF. If the replacement fails its scan, the saved PDF is selected again. Validity is stored as `null` (indefinite) or 6/12/24/36 months. Only a `CUSTODIAN_ADMIN` (`useIsCustodianAdmin`) can edit. Everyone else sees a disabled form with no upload or Save. Saving invalidates the declaration and the Custodian's validation checks, because the API may create or disable the manual check.

The Guidance panel beside the form comes from the Configuration `SubPage`, like every other Configuration sub-tab, using `CustodianProfile.guidance.user-declarations` in `en.json`. The form doesn't render its own.

### Custodian view and checklist

The Custodian view shows the **version the User signed** (`signature.version`), not the current version. If `seal_valid === false` it shows an error alert saying the signature record failed its integrity check. For the `user_declaration_signed` check, the checklist card shows the question text, a Signed / Expired / Not signed chip and a line such as "Signed 12 Mar 2026 · expires 12 Mar 2028". The chip and the line share one query.

## Data protection

Signatures hold personal data: typed names, IP addresses, user agents and scans of handwritten signatures. The web app only displays and downloads them, and never logs them. Retention and lawful basis are set by the API and the DPO (see the API document).

## Tests

- `user/profile/components/UserDeclarations/*.test.tsx`: the table, the add modal, signing, plain-text rendering and the PDF upload-then-sign flow.
- `data-custodian/profile/components/UserDeclarationsConfig/UserDeclarationsConfig.test.tsx`: validation, read-only, saving and uploading.
- `src/organisms/CustodianUserDeclaration`, `src/organisms/ActionsPanelValidationCheck`: the Custodian view and the checklist card.
- The `TabsSections` and `SubTabSections` tests check that the flag hides the tabs.
- `data-custodian/profile/components/SubPage/SubPage.test.tsx`: every Configuration sub-tab has guidance in `en.json`, so a new sub-tab can't show raw translation keys.
