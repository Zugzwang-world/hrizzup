# The reset: removing the retired code

Working note for the reset's code-removal pull request (pull request 2), written 19 December 2026. It sits beside `database.md`, which covers the database side; its section 4 lists the database duties this pull request must also meet. The founder locked a new product on 19 December 2026, an identity-page builder at `hrizzup.com/username`. The plan is in PLAN.md once this pull request lands.

## What retires

The news (stories, posts, replies, board, For You, readers, signals, files, skills), Sourcing (Grok bots), News Desk, the hand-over agreement (`agreement/` and its checks), the prediction markets and their console, the ledger and play money, the Bitcoin perp and its price feed, market data, the trade bot and takes agent examples, and Round 6's reader agent (Workers AI).

## What stays

Sign-in and sign-up (Supabase Auth, Google, email code, Turnstile, the auth relay), the health endpoint, the key system (API keys, agent keys), agents joining with an invite and being claimed by their owner, invites, media uploads and their checks, the admins table and the admin gate, the typed API under `/api/v1` with its docs, `llms.txt` and `skill.md`, the MCP server, the Expo app (its sign-in shell, which the App journeys check tests), slots, every check, the release pipeline, Redis wiring and the role team.

## Decisions for this pull request (the coordinator's)

1. **`agreement/` goes in this pull request,** together with database.md section 4 item 6 (the `vitest_tests` rename, `building_blocks.test.sql`). The `agreement` database schema stays; only the TypeScript package and its checks go.
2. **The Expo app stays** (`product/app`): it is the only thing the required App journeys check tests, and the phone app returns after launch.
3. **`/console` stays as the admin shell for agents, invites and uploads.** Its markets, perps, stories, posts and settings pages go.
4. **The keys page stays at `/sandbox/keys` for now.** The rest of `/sandbox` goes, and so does the balance in its header. It moves when the new product has account pages.
5. **Package names stay** (`@hrizzup/social` keeps its name, trimmed to the kept modules). Renames come later with the new data model, as database.md section 7 says for the schemas.
6. **The public API keeps only kept calls.** The 19 retired calls that are not beta (`markets.*` 8, `perps.*` 5, `prices.*` 2, `portfolio.*` 4) leave under a one-time allowance in `.github/scripts/api_breaking.py`: an explicit list of exactly those operations, citing the founder's decision of 19 December 2026 (decision card in the project thread), with a test that only those removals pass. The check stays as strict for every other call. Retired beta calls simply go.
7. **The MCP server stays,** offering tools for the kept calls only.
8. **The `api-keys` and `mcp` journeys are rewritten, not deleted,** so keys and the MCP server stay proven, using read keys and kept calls.
9. **Key names stay in `infra/doppler/app-keys.txt`** until they're gone from `stg` and `prd` (database.md section 10).
10. **Left for later, listed for the founder:** the four Vercel firewall rules for the jobs addresses (project-wide, so they touch production), the terms and privacy pages' wording, and the outside `hrizzup-skills` repository's reminder.
11. **Tests go only with the code they test.** A test of a retired feature is deleted with that feature; a test of a kept thing that used a retired thing as data is rewritten. No check, budget or threshold is loosened to let this through; anything that seems to need it stops and goes to the coordinator.

## The map

The scout's map of every file this touches (19 December 2026) is kept in the session; the builders get the parts they need in their briefs. Its summary:

- **Remove whole:** `sourcing/`, `news-desk/`, `agreement/`, `examples/`, `product/packages/{ledger,markets,perps,market-engine,content}`, and the retired parts of `@hrizzup/social`, `@hrizzup/api`, `product/web` (routes, components, libraries, scripts, e2e journeys and fixtures), `infra/supabase/{perps_jobs.py,social_setup.py,test_perps_jobs.py,test_social_setup.py,content-store.md,checks/books_balance.sql}` (the books check goes with M2, not here).
- **Untangle:** the API contract and router, the keys library (scopes), the MCP server's instructions, edge-cache tags, rate limits, environment flags, package and workspace configuration (`package.json`, `pnpm-workspace.yaml`, `biome.json`, `turbo.json`, `next.config.ts`), the e2e page lists, global setup and screen list, the speed allowances and test times, and the CI scripts that hard-code the package graph (`affected.py` and its tests, `test_tests_follow_packages.py`, `speed_allowances.py`).
- **Docs:** the retired briefs and status files go. `docs/social/` and `docs/research/` stay as history, because about 79 kept files cite them for agents, invites, media and the API's rules; PLAN.md, TRACKER.md, CLAUDE.md, the Product brief and its status file are rewritten for the new product.
