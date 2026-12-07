# Docker image build

The production image is built from the root `Dockerfile`, with build args supplied by
`.github/workflows/build-args.yaml` (values come from the GitHub environment `vars`).

## Vendored packages (`packages/`)

Some dependencies are vendored as tarballs and referenced via `file:` in `package.json`, e.g.

```json
"@hdruk/data-access-module": "file:packages/hdruk-data-access-module-0.1.8.tgz"
```

The Dockerfile copies `packages/` **before** `RUN npm install`, because the rest of the source is
only copied afterwards. If you add or bump a vendored tarball, keep it under `packages/` and
update both `package.json` and `package-lock.json`.

> A local `npm install` can succeed even when the tarball is missing, because npm serves it from
> its cache by integrity hash. A clean Docker build has no cache and will fail, so don't rely on a
> local install to prove the Docker build works.

## Adding a `NEXT_PUBLIC_*` variable

`NEXT_PUBLIC_*` values are inlined into the client bundle at `npm run build`, so they must be
present at **image build time**, not just at runtime. For every new variable:

1. Add it to `.env.example` (with a non-secret placeholder).
2. Add `ARG <NAME>` to the `Dockerfile`.
3. Add `ARGS+="--build-arg <NAME>=${{ vars.<NAME> }} "` to `.github/workflows/build-args.yaml`.
4. Set the variable in each GitHub environment (`dev`, `preprod`, `prod`, …) that needs it.

If step 2 or 3 is missed, the value is empty in the deployed build.

### Data Access Module (DAM)

| Variable                  | Purpose                                              |
| ------------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_DAM_API_URL` | Public DAM API base URL. Empty ⇒ DAM UI is hidden.   |
| `NEXT_PUBLIC_DAM_TENANT`  | DAM tenant identifier (defaults to `spr`).           |

Leaving `NEXT_PUBLIC_DAM_API_URL` unset in an environment is a valid way to keep the DAM feature
switched off there.
