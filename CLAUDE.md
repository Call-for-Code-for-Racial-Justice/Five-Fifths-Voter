# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Five Fifths Voter is a Nuxt 4 web app (deployed to IBM Cloud Code Engine) that helps voters with registration, voting procedures, election dates and candidate scorecards. The root `package.json` is an npm workspace; the actual app lives in `app/` (workspace `app`). Node version is pinned in `.nvmrc` (v24).

## Commands

Run from the repo root unless noted:

```bash
npm install                 # installs root + app workspace (runs `nuxt prepare` in app)
npm run dev -w app          # dev server on http://localhost:4007
npm run build -w app        # production build
npm run preview -w app      # serve the build (used by CI e2e)
npm run lint -w app         # ESLint (what CI runs on PRs)
npm run lint:fix -w app
npm run validate:content -w app   # check content YAML (also runs in CI and before builds)

npm run dev:e2e             # Cypress interactive (expects app on :4007)
npm run local:e2e           # Cypress headless, all specs
npx cypress run --e2e --spec cypress/e2e/journey.cy.js   # single spec
```

Local backing services (Mockoon mock of the Google Civic API on :4514, CouchDB on :6143, Keycloak OpenID on :8080). The Journey pages and e2e need the Civic mock; nothing in the app uses Keycloak today:

```bash
cd local-dev && docker compose up
cp app/.env.example app/.env   # CIVICS_APIKEY, CIVICS_URL
```

A husky pre-commit hook runs `lint-staged` (ESLint `--fix` on staged `*.js`/`*.vue`). Commits need a DCO sign-off (`git commit -s`).

Never use `overrides` in `package.json` (root or `app/`). Fix dependency conflicts by upgrading or removing packages, or leave the warning until upstream fixes it.

Known harmless warning: `npm install` may print `ERESOLVE overriding peer dependency` for `@vitejs/devtools-kit`. `@nuxt/devtools` v4 brings in 0.9.x, but `@unhead/bundler` (via `nuxt`) has an optional peer range of `^0.7.6`. The fix has to come from Unhead. Check with `npm view @unhead/bundler version peerDependencies.@vitejs/devtools-kit`; once the range includes 0.9, run `npm update` and delete this note. Don't add `@vitejs/devtools` to `app/package.json`; `@nuxt/devtools` already installs it.

## Architecture

**Two election data sources merged at runtime.** `app/composables/useElections.ts` combines:
1. Curated Five Fifths content: YAML files served by `/api/content/...`, filtered by the user's state (stored in localStorage) and date.
2. Google Civic Information API, proxied through `app/server/api/elections.get.js` / `voterInfo.get.js`. `server/middleware/10.verifyCivics.js` injects `CIVICS_URL`/`CIVICS_APIKEY` into `event.context.civics` for those routes. Responses are cached with `defineCachedEventHandler` (pass `?invalidate=true` to bust). Test/debug Civic elections (ids 2000, 1001, names matching "test") are hidden unless `NUXT_PUBLIC_CIVIC_DEBUG` is set.

Routes reflect this split: `pages/journey/election/civic-details/[civicId]` for API elections vs. `pages/journey/election/five-fifths-details/[ffElectionId]/[raceId]/[candidateId]` for content elections.

**Curated content** is YAML bundled as Nitro server assets and held in memory by `server/utils/contentStore.ts`, the only file that knows where the data lives. Pages read it through `server/api/content/` (`procedures/[state]`, `elections?state=&upcoming=true`, `elections/[id]`, `candidates?race=`, `candidates/[id]?race=`). `app/scripts/validate-content.ts` checks it against the zod schemas in `app/types/`; YAML that doesn't match fails lint CI and the build:
- `content/elections/<state>/*.yml` (and some top-level `<state>-<year>-midterms.yaml`) → `types/election.ts`. Each has a `fiveFifthsId`, `ocdId`, voting deadlines/ID rules, and a `races` list.
- `content/candidates/<state>/<election-or-party>/*.yml` → `types/candidate.ts`. Candidate scorecards with `race_id` linking to an election race, plus `issues`/`sections` of scored positions.
- `content/procedures/<State>.yml` → `types/procedure.ts`. Per-state registration/voting procedures.

**Election-cycle updates** are mostly content + a few hardcoded spots, e.g. the homepage countdown date in `components/Home/Countdown/Container.vue` and related strings in `i18n/locales/en.json`.

**i18n**: `@nuxtjs/i18n` with `no_prefix` strategy and 12 locales in `app/i18n/locales/` (`en.json` is the source). User-visible strings should go through i18n keys.

**Server side**: `server/utils/cloudant.js` is a `nano` CouchDB/Cloudant client (local default `local_55voter`; uses IAM auth when `CLOUDANT_APIKEY` is set) with a `retryHelper` for 429s. Keep this plumbing (nano has no built-in Cloudant rate-limit handling), but nothing reads from Cloudant today: `getCandidates` and `server/api/candidateInfo.get.js` are dead code. See `doc/CONTENT-DATA.md` for the content/Cloudant plan. There is no auth in the app; a future login would likely use Auth0 or similar. Logging uses winston via `utils/logging.js` (`useWinstonLogger(name)`).

**UI stack**: Vue 3 Composition API, Tailwind CSS v4 + DaisyUI v5, Pinia (`stores/`), VueUse, lucide icons, luxon for dates.

## Scorecard agent

`scorecard-agent/` generates candidate scorecard YAML by running the `scorecard` skill headlessly via `claude -p`:

```bash
cd scorecard-agent
./run_batch.sh candidates.csv          # DRY_RUN=1, FORCE=1, MAX_TURNS, MODEL env vars supported
python tools/validate_scorecard.py <scorecard.yaml> [--race "<race>"]
```

Output goes to `out/` (logs in `logs/`); finished scorecards belong under `app/content/candidates/`. The validator reads the issue taxonomy from `scorecard-agent/.claude/skills/scorecard/SKILL.md`.

## Code navigation
When the jetbrains MCP tools are available:
- Find definitions with search_symbol and get_symbol_info, not grep.
- Trace callers with analyze_calls.
- Rename with rename_refactoring, never find-and-replace.
- After editing, run get_file_problems on changed files.
- Always pass projectPath.
