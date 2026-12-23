# Implemented plans
- ~/.claude/plans/look-at-doc-content-data-md-i-mighty-clover-of-d2430f72-38fd-47e7-95e7-596c14f21c91.md

# Content data: current state and options

Status: option B is implemented (2026-12-23). `@nuxt/content` is gone and pages read `/api/content/...`. Option C
(Cloudant) is the next step and has not been started.

## Current state

### Curated YAML

All curated data lives in Git as YAML under `app/content/`:

| Collection   | Source                        | Schema               |
|--------------|-------------------------------|----------------------|
| `elections`  | `content/elections/**`        | `types/election.ts`  |
| `candidates` | `content/candidates/**`       | `types/candidate.ts` |
| `procedures` | `content/procedures/*`        | `types/procedure.ts` |

- **Validation:** `app/scripts/validate-content.ts` runs in lint CI and before every build. Nuxt Content never enforced
  the schemas; when this check was added, 130 of 154 files did not match them.
- **Server:** the YAML is bundled as Nitro server assets. `server/utils/contentStore.ts` parses each collection on first
  use and keeps it in memory. It does not validate again. In dev it re-reads the files on every request.
- **Routes** (`server/api/content/`):

| Route                                          | Returns                                                       |
|------------------------------------------------|---------------------------------------------------------------|
| `/api/content/procedures/[state]`              | one procedure, or 404                                         |
| `/api/content/elections?state=&upcoming=true`  | elections by date; `upcoming` drops those over 7 days past    |
| `/api/content/elections/[id]`                  | one election, or 404                                          |
| `/api/content/candidates?race=`                | candidates by `ballot_order`                                  |
| `/api/content/candidates/[id]?race=`           | one candidate, or 404; without `race`, the first match        |

`/api/elections` and `/api/voterInfo` are separate: they proxy the Google Civic API.

### Cloudant

The app does **not** read from Cloudant at runtime today.

- `app/server/utils/cloudant.js` — **keep.** `nano` client plumbing required for IBM Cloudant:
  - `IamAuthenticator` (from `ibm-cloud-sdk-core`) sets the auth header on `config.requestDefaults` when
    `CLOUDANT_APIKEY` is set; otherwise falls back to the local CouchDB URL
    (`http://admin:ThisIsGibberish@0.0.0.0:6143`, db `local_55voter`).
  - `retryHelper(fn, ignoreConflict = true)` retries on `429 Too Many Requests` with 250–1250 ms random sleep, up to
    20 tries. `nano` has no built-in handling for Cloudant rate limits.
- `getCandidates()` in the same file and `app/server/api/candidateInfo.get.js` — **dead code.** Nothing calls
  `/api/candidateInfo`. They use an old document design (partition by election date, `candidates/byState` view) that
  shouldn't be carried forward. Safe to delete.

Known issues in `retryHelper` to fix before reusing it:

- `ignoreConflict` defaults to `true`, so a `409` resolves to `{}`. Fine for idempotent writes, but **an edit path must
  pass `false`** or concurrent edits will be silently lost.
- After 20 consecutive 429s it returns `undefined` instead of throwing.
- The log message always prints `remaining retries 20` (uses `retry` instead of `retry - i`).
- It calls `cloudantAuthenticate()` but not `initClient()`; calling it before `initClient()` throws a `TypeError`.

## Options

### A. Keep Nuxt Content, query only on the server

Not chosen; B removes the dependency altogether.

### B. Drop Nuxt Content, load YAML into memory

Done. See "Current state".

### C. Move data to Cloudant with CRUD for authorized users

Only worth it if data must be edited without a deploy. Planned direction: CRUD for authenticated users with an editor
role.

Design notes:

1. **Roles** — none exist today. The auth handler (`server/api/auth/[...].js`) only puts `sub`, `provider`,
   `emailVerified` in the session. Add a `role` claim in the `jwt` callback, preferably from an app-managed doc
   (e.g. `user:<sub>` with a roles list) so it works with every provider (IBMid, w3id, GitHub, mock/Keycloak).
2. **Server-side enforcement** — a `requireRole(event, "editor")` helper using `getServerSession`/`getToken` from
   `#auth`; all writes go through `/api/admin/...` routes. Page guards are UX only.
3. **Validation on write** — reuse the zod schemas in `app/types/`.
4. **Concurrency** — use `_rev` for optimistic locking and surface 409 to the editor (see `retryHelper` caveat above).
5. **Audit / history** — Git gives this for free today; Cloudant compaction discards old revisions. Add
   `updatedBy`/`updatedAt` and write a history doc per change (previous body) to enable diff/undo. Optional
   `draft`/`published` status if edits need review.
6. **Document model** — partition by state: `ga:election:<id>`, `ga:candidate:<id>`, `ga:procedure`. Public queries
   are already scoped by state or race.
7. **Public reads** — cached server routes (`defineCachedEventHandler`) invalidated on write, to limit Cloudant reads
   and 429s.
8. **Single source of truth** — one-time YAML → Cloudant migration, then remove `app/content/`. Follow-ons: the
   scorecard agent writes via the admin API or a bulk-load script instead of YAML; seed data in
   `local-dev/cloudant/data` for local dev and e2e; scheduled `couchbackup` backups.

Alternative to weigh: keep Git as source of truth and have the edit UI open pull requests via the GitHub API. Keeps
review, history, and build-time validation; changes go live after merge + deploy.

## Suggested sequence

1. Done: all content reads go through `/api/content/...`. Pages don't change again after this.
2. If going with C: reimplement the functions in `contentStore.ts` on Cloudant and migrate the YAML. Delete the dead
   `getCandidates`/`candidateInfo.get.js` and fix the `retryHelper` issues.
3. Role claim + `requireRole` + validated write routes with `_rev` handling and history docs.
4. Editor UI.
