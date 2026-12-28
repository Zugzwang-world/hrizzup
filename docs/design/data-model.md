# Phase 1's data model (P1.1)

The expert's design note for TRACKER P1.1, written 19 December 2026 on `main` at `b0671ee`, revised the same day after its review, and again after P1.2b's timing missed `public_page`'s speed target (6.8; facts 24 to 26). It designs Hrizzup's accounts (a person, a business, an organisation) and who may run each one, usernames, pages, the elements on them, links, show and hide, publishing, the shared store for elements that hold data, and what the machine-readable forms may use. The builder writes P1.2's migrations and tests from it. Anything it doesn't settle goes back to the expert and is never guessed. Later phases attach where sections 4.14 and 4.15 say, without rewriting what P1 builds.

PLAN.md wins any disagreement. Two places where this note reads PLAN.md and the coordinator's brief differently are named in section 13.

## 1. The decision

- **Two new schemas.**
  - `identity` holds the product's model: accounts, their people, usernames, pages, links, the elements on pages, and published versions.
  - `common` holds the shared building blocks the new product uses: version 7 IDs, the plain-text rules and request IDs. They are copied from the kept ones, so nothing new depends on `social` or `agreement`.
  - Both follow the house pattern: row-level security on, no policies, no table rights. Every read and write is a `security definer` function that answers `jsonb` and is granted to `hrizzup_app`.
  - Every trigger function is `security definer` too, because a deferred check runs as whichever role commits: the app's, or Supabase Auth's when a sign-in is deleted.
- **One account system.**
  - An account is a person, a business or an organisation, fixed when it is made.
  - People reach an account only through `identity.account_members`, which holds a sign-in and a role: `owner`, `admin` or `editor`.
  - A personal account has exactly one member, its owner. A sign-in has at most one personal account. Constraints prove both.
- **One namespace for names.**
  - `identity.usernames` holds every name in use: current names, names held after a rename or a deletion, and names reserved for the site. Its primary key alone makes a name impossible to take twice.
  - A name is 3 to 30 lower-case ASCII letters, digits and underscores, with at least one letter.
  - After a rename, the old name forwards to the new one for 90 days; then anyone may take it. A hold ends at its time, whether or not the daily tidy has run.
- **One page per account; links are its views.**
  - The page owns the elements.
  - Each link is an address that shows its own chosen elements in its own order. `hrizzup.com/username` is the root link; `hrizzup.com/username/work` is another.
- **Draft rows, immutable published versions.**
  - Editors change rows. **Publish** freezes the public part of the draft into one `jsonb` snapshot (`identity.page_versions`) and points the page at it.
  - A visitor's page is one call: `identity.public_page(username, link)`.
  - Show and hide is a live switch that applies at once, and so is switching an element between for-you and public. The account's display name, username and listing also change at once. Every other change to the page waits for Publish.
  - A for-you element never enters a snapshot, and the public read withholds an element that is for-you now.
- **Elements by reference.**
  - An element on a page names its library element and its version (`audio/album-shelf-flip`, 1), and holds its owner's settings: `{"tokens": {...}, "slots": {...}}`.
  - The code's element records are the only definition of what each version takes. The server checks settings against that exact version before every write.
  - The database checks the envelope: names, sizes and safe CSS values. A token whose library values can't pass that check is offered as a fixed choice (section 4.7).
- **Caches.**
  - Every cached copy of an identity address is tagged with its account and its name; the lists (the directory, `llms.txt`, sitemaps) carry one tag of their own.
  - Every change visitors could see *deletes* those copies after its commit, and again about 2 seconds later, so an old copy stops being served everywhere within about 3 seconds (the founder's decision, 28 December 2026; Vercel documents 300 ms; previews measure it, pages.md section 12). *Changed in P1.4b from the first preview's evidence (pages.md, section 13, change 14); it said "so an old copy is never served again".*
  - No page content goes into Redis.
- **Light for P1.** What P1.4 and P1.5 don't need waits, each with its place to attach (section 4.15): promoting an heir when the last owner goes, taking back an old name, a bin to restore removed elements, the version-history reads, and a change counter for ETags.

## 2. Facts this design rests on

### In the repository (checked on `b0671ee`)

1. **The house pattern for data:**
   - every kept table has row-level security on and no policies;
   - every read and write goes through a `security definer` function with `set search_path = ''` that answers `jsonb`;
   - helpers start with `_` and are never granted;
   - calls are granted to `hrizzup_app` (`20261117194100_social.sql:15-19`; `infra/supabase/tests/social_grants.test.sql`).
2. **How the server acts as someone:** each call runs in one transaction that switches to `hrizzup_app` (`SET LOCAL ROLE`). It sets `request.jwt.claims`, which `auth.uid()` reads, and sets `hrizzup.api_key` when an API key signed the request (`product/packages/db/src/transaction.ts`). `keys.acting_key()` reads that key's ID back (`20261110190500_api_keys.sql:97-104`). Under read committed, the transaction is retried on `40001`, `40P01` and `55P03`.
3. **Every new table in a schema of ours gets row-level security automatically,** and switching it off is refused (`20261103120000_lock_every_table.sql`). The Database check fails if any table lacks it.
4. **Kept building blocks:**
   - `social._uuid7()` (`social.sql:38-52`);
   - the request-ID pattern: `social.requests` with `social._replay` and `social._remember` (`social.sql:366-378`, `906-934`). `_remember` overwrites on a repeated ID (`on conflict ... do update`), so two copies of one request that both do the work raise no error: the second's answer simply replaces the first's;
   - `private.utc()` (moved there by the reset's M2);
   - `agreement.one_line` and `agreement.plain_text`, with `agreement.passes_code_checks` (`20261109115247_content_store.sql:117-149`). They refuse control, direction (`U+202A` to `U+202E`, `U+200E`, `U+200F`) and invisible characters, and accept emoji and right-to-left letters.
5. **The daily tidy:**
   - `private.tidy()` runs daily as the `daily-tidy` job (`20261219143000_stop_retired_jobs.sql:51-76`);
   - `daily_jobs.test.sql` (lines 148 and 154) and `social_media.test.sql` (line 614) assert its answer exactly: `{"requests": 1, "media_expired": 2}`, then `{"requests": 0, "media_expired": 0}`, and `{"requests": 1, "media_expired": 1}`.
6. **`function_references.test.sql` checks only the schemas named in its pattern** (line 25), so new schemas must be added to it.
7. **Uploads belong to agents:** `social.media.agent_id` is `not null` and upload keys are `social/<agent>/<media>` (`social.sql:454-496`; `20261118174000_social_media.sql`). A page can't use an upload until P2.3 attaches media to accounts.
8. **The element library's records** (`indie-kit/index.json`, 1,158 elements, generated 18 December 2026):
   - every `id` is `category/slug` in `[a-z0-9-]`, 52 characters at most;
   - `tokens` run from 0 to 23 per element (median 10), every name is `--ik-[a-z0-9-]+` and 21 characters at most;
   - `slots` are **free-text descriptions** ("the ALBUMS table in script.js (name, band, art class, four tracks)"), up to 17 per element, not typed fields;
   - there is **no version field**;
   - **the token defaults** live in each element's CSS: 11,386 of them, counting each token's first declaration. 12 can't pass section 6.2's value check: 2 escaped characters (`"\2665"`, `"\201C"`), 6 `url("data:...")` shapes, and 4 values over 200 characters (a polygon and three layered gradients). The other 11,374, and every variant value that passes, have balanced quotes and parentheses.
9. **The website's top-level addresses today:**
   - `api`, `auth`, `console`, `docs`, `privacy`, `sandbox` and `terms`;
   - `sign-in-test`, which has a hyphen;
   - `llms.txt`, `llms-full.txt`, `skill.md`, `robots.txt` and `icon.svg`, which have dots (`product/web/app/`).
10. **The house edge-cache pattern** (`product/web/lib/api/caching.ts`, `edge-cache.ts`):
    - `Vercel-Cache-Tag` on public reads;
    - tags in printable ASCII with no comma, at most 128 on a response;
    - `invalidateByTag` to refresh them.
11. **The website's speed budget:** 500 KB in all and 200 KB of code per page (`product/web/e2e/pages.ts:35`). The website is on Next.js 16.4.6.
12. **Rate limits:**
    - Upstash's `@upstash/ratelimit` keys `<env>:rate:<purpose>:<id>`;
    - they let a call through if Redis fails (`product/web/lib/api/rate-limit.ts`);
    - Redis is never the only guard (blueprint section 14, rule 4).
13. **The local Supabase database wasn't reachable from these sessions** (the Docker daemon isn't running), so the migrations are this note's record of the kept schema. The review's two proved findings, and their fixes here, were reproduced on a throwaway local PostgreSQL 16 (fact 20; section 6.4, `_place`).

### Outside, from each service's own documentation (read 19 December 2026)

14. **Supabase** ([Managing user data](https://supabase.com/docs/guides/auth/managing-user-data)):
    - reference `auth.users` only by its primary key, with `on delete cascade`;
    - deleting a user removes the row and its sessions, but an access token already issued stays valid until it expires.
15. **PostgreSQL 17** ([CREATE TABLE](https://www.postgresql.org/docs/17/sql-createtable.html)):
    - `NULLS NOT DISTINCT` makes a unique constraint treat nulls as equal;
    - a unique constraint that isn't deferrable is checked row by row, while `DEFERRABLE INITIALLY IMMEDIATE` checks it at the end of the statement;
    - a deferrable constraint can't be an `ON CONFLICT` arbiter;
    - a `CHECK` can't contain a subquery (a function it calls may).
16. **Vercel** ([Purging the CDN cache](https://vercel.com/docs/caching/cdn-cache/purge)):
    - purging a tag clears the CDN cache, the Runtime Cache and the Data Cache together;
    - *invalidate* serves the stale copy once while it refreshes, and *delete* makes the next request wait for a fresh one;
    - tags are case-sensitive, have no commas, are at most 256 bytes, number at most 128 on a response, and belong to a project and its environment (production or preview);
    - purges from functions are limited to 50 a second on Hobby and 200 on Pro, and an over-limit call throws an error with `429` to be retried;
    - ISR pages get request collapsing and 300 ms global purges, and shouldn't also set `Vercel-CDN-Cache-Control`.
17. **Next.js 16** ([revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)):
    - `revalidateTag(tag, 'max')` serves stale while refreshing;
    - `revalidateTag(tag, { expire: 0 })` and `updateTag(tag)` (Server Actions only) never serve stale;
    - the one-argument form is deprecated.
18. **Google** ([ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)):
    - `mainEntity` is a `Person` or an `Organization`;
    - `alternateName` holds the handle;
    - `identifier` is a stable internal ID that survives handle changes;
    - `sameAs` lists the owner's other profiles;
    - `dateCreated` and `dateModified` are recommended.
19. **Upstash:** only what the blueprint (section 14, "Redis (Upstash)") already records is used: every key expires, eviction may drop keys, and a dropped rate-limit key only resets a counter.

### Found in the review (checked 19 December 2026)

20. **Deferred checks run as the role that commits.** A deferred constraint trigger fires at commit, or at `SET CONSTRAINTS ... IMMEDIATE`, as the role active then: `hrizzup_app` for the server's calls, `supabase_auth_admin` for a sign-in deleted through Supabase Auth. Neither may read `identity`'s tables, so an owner check that isn't `security definer` fails at commit ("permission denied for table accounts" as the app's role, "permission denied for schema identity" as Supabase Auth's), as the review proved and a throwaway PostgreSQL 16 reproduced. The tests run as `postgres`, which can take `anon` (`refuse_password_sessions.test.sql:225`) but not `supabase_auth_admin` (its lines 53-56).
21. **Which checks run** (`.github/scripts/affected.py`): a change to the root `turbo.json`, the lockfile, or a package the website or the app ships (both ship `@hrizzup/core`) counts as touching every part, so the Screen, Speed and App journeys checks run in full. **No check reaches staging's database except through the preview:** the Screen check gets no database address or password (`.github/workflows/checks.yml`, the Screen check's keys).
22. **Public call shapes:** `product/packages/api` holds the one contract the website and the app use, with its `openapi.json`; the breaking-change check (`.github/scripts/api_breaking.py`) allows only additions within v1, against `main`'s file; the MCP server makes one tool from each published call of that contract, unless the call says `mcp: false` (`product/web/lib/mcp/server.ts`).
23. **Purging from code:** `@vercel/functions` 3.11, a website dependency, exports `waitUntil`, `invalidateByTag` and `dangerouslyDeleteByTag`; the house's public reads use `invalidateByTag` (`product/web/lib/api/edge-cache.ts`).

### Found when timing P1.2b (checked 19 December 2026 on the local database, PostgreSQL 17.11)

24. **A connection's cached plan may work an expression out once per row.**
    - PL/pgSQL keeps each statement's plan for the life of the connection. Its first five runs get custom plans, which see the variables' values, so an expression on them is worked out once, while planning. From the sixth run it may keep one generic plan, which works every expression out as it runs.
    - Production's pooler (transaction mode) reuses connections, so real traffic runs the generic plan. `set plan_cache_mode = force_generic_plan` gives a connection that plan from its first call.
    - In a generic plan, an expression in a per-row position (a select list, a `where`, a join condition, a `lateral` or correlated subquery, an aggregate's arguments) runs once per row. It runs more than once when the planner copies a `lateral` subquery's expression into each place that uses it: `public_page`'s `(ver.snapshot -> 'elements') -> ...` ran five times for each element it drew, once in the `where` and once for each of the four fields it fed.
25. **A variable that takes a stored `jsonb` column holds a pointer to it, not the value.**
    - In a function called from a query, `select v.* into ver`, `select v.snapshot into snap` and `snap := ver.snapshot` all keep the stored value's TOAST pointer. PostgreSQL copies the value itself into a variable only where the code may commit (a procedure). So every use of such a variable reads and unpacks the whole stored document again.
    - A part taken with an operator (`select v.snapshot -> 'elements' into els`) is a value in memory.
    - Measured: three uses after `select v.snapshot into snap` read the stored snapshot three times; three uses of `els` read it once.
26. **The miss, measured** on one connection, a call per transaction, after `vacuum analyze`, with a 250-element page whose snapshot is 553 KB, on 3 links. Settings were one repeated letter (the builder's fixture) or hex that barely compresses.
    - **`public_page` as first built:** 5 to 7 ms with custom plans, 135 to 245 ms with the generic plan. The generic plan read the stored snapshot 1,245 times a call on the root link (3 + 250 + 4 × 248, for 248 shown elements): 6,238 buffers when it compresses, 90,898 when it barely does. On a 120-element link it read it 599 times.
    - **With 6.5's rule (15.4):** 3 reads a call (1 for a missing link), 2 to 9 ms in every plan mode, and a connection's first call under 16 ms.
    - **Flat in every plan mode,** first calls included: `draft` 12 to 19 ms, `place_element` 4 to 11 ms, `publish` 18 to 32 ms, `set_shown` on a live element 1 to 8 ms, and `directory` under 1 ms after its first call (3 ms).
    - **What doesn't fix it:** copying the snapshot into a variable first (`snap := ver.snapshot`) changes nothing (fact 25). Turning JIT off changes nothing. Pinning `force_custom_plan` on the function hides it (about 6.5 ms) by planning every statement on every call, and leaves the per-row work in the statement.

## 3. The model at a glance

| Table | One row is | Key links |
|---|---|---|
| `identity.accounts` | a person, a business or an organisation | `made_by` → `accounts` (P4) |
| `identity.account_members` | one sign-in's role on one account | → `auth.users` (cascade), → `accounts` (id, kind) |
| `identity.account_creations` | one account a sign-in created, for the daily limit; deleting the account leaves it | → `auth.users` (cascade) |
| `identity.usernames` | one name in use: current, held or reserved | → `accounts` (no cascade) |
| `identity.pages` | an account's one page | → `accounts` (cascade), → `page_versions` (its live version) |
| `identity.links` | one address of the page; the root link has no slug | → `pages` (cascade) |
| `identity.page_elements` | one element on a page, in the draft | → `pages` (cascade) |
| `identity.placements` | an element shown on a link, at a position, with its layout | → `links` and → `page_elements`, both on the same page |
| `identity.page_versions` | one published snapshot, never changed | → `pages` (cascade) |
| `identity.reserved_slugs` | a link slug the site keeps for itself | none |
| `identity.settings` | the one row of limits | none |
| `identity.element_entries` (P1.2c) | one visitor's entry in an element that holds data | → `page_elements` (cascade) |
| `common.requests` | a write's request ID and its answer | none |

## 4. Decisions, each with its rejected alternatives

### 4.1 Schemas and names, and the plan for `social` and `agreement`

**Decision:**
- **The new model lives in schema `identity`.** It is the product's word for it (PLAN.md 3.1, "Accounts and identity"; 3.7, "The identity any platform can read").
- **Its building blocks live in schema `common`:**
  - `common.uuid7()`;
  - `common.passes_code_checks(text)`;
  - the domains `common.one_line` and `common.plain_text`;
  - `common.requests`, with `common._replay`, `common._remember` and `common._tidy`.

  Each is copied byte for byte from its kept original, with `common` in place of `social` or `agreement`, and a test pins each copy equal to its original for as long as both exist.
- **`identity` never names `social` or `agreement`,** in a body or in a column type.

**Plan for the kept schemas:** don't rename them. Move each part out when the phase that needs it touches it, then drop what is left.

- **P2.3:** `social.media` and `social.assets` attach to accounts and move to a `media` schema.
- **P5:** `social.agents`, `social.invites` and the agents' side of the keys move to an `agents` schema.
- **The first pull request after both moves:**
  - `social.console_log` moves to `admin`;
  - the old product's `social.settings` columns and `social.requests` with its helpers retire;
  - `social` is dropped;
  - `agreement` is dropped once its last users (the agents' `category` and `location` lists, `social`'s domains) have moved to `common` or retired.

This replaces the open question "rename `social` and `agreement`" (`docs/reset/database.md`, section 7). A move redefines only the moved functions, and each is a small expand-and-contract change in the phase that already touches that code.

**Rejected alternatives:**
- **Building in `social`:** it is the old product's name and holds the agent beta, so mixing them makes the later split harder.
- **Renaming `social` and `agreement` now:** every kept body naming them needs redefining, and the refusal messages users see change (`docs/reset/database.md`, section 7), for no product gain.
- **Two schemas, `identity` and `pages`:** no isolation gain, twice the helpers and grants, and every page call crosses schemas anyway.
- **The `public` schema:** the house names a schema after its domain, and `public` is the one Supabase's Data API exposes by default.
- **Using `agreement.one_line` in new columns:** it ties new tables to a schema that is going away.
- **New helpers in `identity` itself:** P4's and P5's schemas would then depend on `identity` for generic pieces.

### 4.2 Accounts and who may run them

**Decision:**
- **Kinds:** `identity.accounts.kind` is `person`, `business` or `organisation`, fixed at creation.
  - A business and an organisation differ only in their elements, their starter collections and their structured labels (`Organization` for both, or `LocalBusiness` when the page shows an address and hours; that is P1.5's choice).
- **Members:** `identity.account_members` holds (account, sign-in, role).
  - The account's kind is copied into the member row, and a composite foreign key to `accounts (id, kind)` proves the copy is right.
  - Partial unique indexes then say: one personal account per sign-in, and one member on a personal account. A check says a personal account's member is its owner.
  - A sign-in joins `auth.users` by its primary key with `on delete cascade` (fact 14).
- **Roles:**

| May | owner | admin | editor |
|---|---|---|---|
| Read the draft; change elements, links, the theme and the layout; show and hide; publish a page that is online | yes | yes | yes |
| Take the page offline (unpublish) or put it online (publish when it isn't live); change the display name and whether the account is listed | yes | yes | no |
| Add or remove editors and admins (P2.4) | yes | yes | no |
| Add or remove owners; change the username; delete the account | yes | no | no |
| Leave (P2.4) | yes, unless the last owner | yes | yes |

- **Every claimed account always has an owner.** A deferred constraint trigger checks this at commit (section 5.3).
- **Creating accounts:**
  - creating any account needs a confirmed email (`auth.users.email_confirmed_at`), as claiming an agent does;
  - a sign-in may own at most 10 business and organisation accounts (`settings.owned_accounts_max`);
  - it may create at most 3 accounts in 24 hours (`settings.accounts_per_day_max`), counted from `identity.account_creations`, a row per creation that deleting the account doesn't touch and the daily tidy clears after a day;
  - calls are made only from a signed-in session, never with an API key (P3.2 widens this; section 4.14).

**Rejected alternatives:**
- **`accounts.person_user_id` for people and members only for businesses:** that gives two permission paths, and each check gets two branches.
- **A table per kind:** PLAN.md says one account system.
- **A changeable kind:** it would break "one personal account per sign-in" and the structured labels' meaning; a person who starts a business makes a business account.
- **Helpers on personal accounts in P1:** one human per personal identity (PLAN.md rule 6's spirit); P4's made-for profiles use the maker path instead (section 4.14).
- **A kind copy kept by a trigger:** triggers drift; the composite foreign key proves it.
- **Only owners and editors:** a café needs someone who manages staff without being able to delete the business.
- **Editors may not publish:** the café's staff must be able to publish today's specials. The founder may choose otherwise (section 12).
- **Counting the daily limit from `accounts.created_by`:** deleting an account erases it from the count, so create, delete, create is unbounded, and each deleted name is blocked for 30 days.
- **Counting it from `common.requests`:** it ties a limit to the request-ID store, its 30-day tidy and an index it doesn't need; one row per creation is the plain record.

### 4.3 When the last owner goes

**Decision:**
- **The normal flows (P2.4's leave and remove, and a later "delete my sign-in" flow) refuse to leave a claimed account without an owner.** The last owner hands over first, or deletes the account.
- **The backstop, for a sign-in deleted outside our flows** (Supabase's dashboard, the auth admin API): an `after delete` trigger on `account_members`, `identity._member_gone()`, runs when an owner's row goes. If the account is claimed and no owner is left, it deletes the account (section 5.4, `_delete_account`).
  - In P1 an account has only its creator, since members arrive with P2.4. So when that sign-in goes, its personal account and every business or organisation it made go with it.
  - Promoting an heir waits for P2.4 (section 4.15).
- **What deletion means:**
  - its names become held for 30 days with no forwarding;
  - its page, links, elements, placements, versions and entries go by cascade;
  - nothing of it stays readable.
- **The cached copies:** our own flows delete the cached copies at once. The backstop can't reach Vercel, so its copies age out within the edge life (one hour, section 4.12).

**Rejected alternatives:**
- **Freezing an ownerless account:** nobody could ever fix or delete it.
- **Promoting an heir in P1:** no account can have a second member before P2.4, so the code would have nobody to promote. P2.4 adds it, before its invites can add anyone (section 4.15).
- **Refusing the sign-in's deletion while it owns something:** Supabase's dashboard deletion would fail with an opaque error, and a person's right to delete their sign-in wins.

### 4.4 Usernames

**Decision:**
- **Shape:**
  - 3 to 30 characters from `a-z`, `0-9` and `_`;
  - at least one letter;
  - a letter or digit at each end;
  - never two underscores in a row.
  - In regex form: `^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$`, plus `~ '[a-z]'` and `!~ '__'`.
  - Input is trimmed and lower-cased. An address typed in capitals redirects to the lower-case one (P1.4).
- **One namespace:** `identity.usernames (name primary key, account_id, state, held_until)`, with `state` one of:
  - `current`: the account's address; one per account, by a partial unique index;
  - `held`: a renamed account's old name, forwarding to the account's current name until `held_until`. Or a deleted account's name, with `account_id` null and no forwarding;
  - `reserved`: kept for the site, with no account and no end.

  Claiming, renaming and deleting are inserts and state changes in this one table. Its primary key refuses a second claim, with no lock discipline needed.
- **A hold ends at `held_until`.** From that moment the name is free and its address answers 404, even before the daily tidy deletes the row: `create_account` and `rename_account` delete an ended hold's row before claiming the name, and `public_page` and `username_available` treat it as no row.
- **Reserved words:**
  - **The exact list** lives once, in code (`product/packages/core/src/reserved-names.ts`), and the migration seeds the same words. It holds every top-level folder of `product/web/app` that fits the shape, plus the words in section 5.3.
  - **A pattern:** any name whose underscores are removed, with `0`, `1`, `3`, `4`, `5` and `7` read as `o`, `i`, `e`, `a`, `s` and `t`, matching `hriz+up`. This catches the brand and its look-alikes.
  - **Addresses that need no reserving:** those with a dot or a hyphen (`llms.txt`, `sign-in-test`) can never be usernames.
  - **Two guards** keep the list complete (section 10).
  - **Changing the list:** a new route's word is added by a migration first, in its own pull request, as every database change is, with `on conflict (name) do nothing`. Before launch that is all it takes, since staging holds no real people. After launch, a new top-level page uses a word that is already reserved (the list covers the planned ones); a new word that someone may already own goes to the founder first (section 13).
- **Renaming** (owners only):
  - at most once every 30 days (`rename_cooldown_days`);
  - the old name becomes `held` for 90 days (`rename_hold_days`) and its address answers a **temporary** redirect (307) to the same link under the new name;
  - a held name blocks everyone, the account that held it included: renaming back to it gives `HZI01` `taken` until the hold ends. Taking a name back early comes later (section 4.15).
- **Deleting an account:** every name it had, current or held, becomes `held` for 30 days from the deletion, with no account and no forwarding, then goes free.
- **Squatting limits:**
  - one current name per account;
  - one personal account per sign-in;
  - 10 business and organisation accounts owned;
  - 3 new accounts a day, however many are deleted;
  - one rename a month;
  - a held name blocks everyone.

  So one sign-in can block at most 224 names at once (edge case 52). Reclaiming dormant names is later and needs the founder (section 13).

**Rejected alternatives:**
- **Dots** (Instagram's): `name.txt` collides with file addresses like `llms.txt` and `robots.txt`.
- **Hyphens:** `john-doe` and `john_doe` would be two different people, which makes impersonation easy.
- **Accented or non-Latin letters:** look-alike spoofing (homographs). Display names carry any script instead.
- **`citext`:** an extension and its rules, where a lower-case-only shape is simpler and exact.
- **Names on `accounts` plus a separate holds table:** uniqueness across two tables needs advisory locks on every path.
- **Freeing an old name at once** (GitHub's): printed links and QR codes break, and someone else could catch the old name's visitors.
- **Holding old names forever:** hoarding.
- **Taking an old name back at any time, outside the cooldown** (this note's first version): each take-back held the name left behind for a fresh 90 days, so one account could keep names held forever, and the take-back raced the tidy.
- **Keeping a rename's 90-day hold after the account is deleted:** forwarding ends with the account, so a deleted account's 30 days apply to every name it had, which also keeps the squatting bound small.
- **Waiting for the tidy to end a hold:** a name would stay blocked, or keep redirecting, for up to a day past its end.
- **A permanent redirect (301 or 308):** browsers keep it forever, which is wrong once the name passes to someone else.
- **No minimum length:** one- and two-letter names would all be taken on the first day.
- **QR codes and structured labels that carry the username:** they would break on a rename. They carry the account's ID instead (`identifier`, fact 18; P4's QR codes).

### 4.5 One page, several links

**Decision:**
- **The page:** each account has exactly one page (`pages.account_id unique`). It holds the account's elements, its theme and its page layout.
- **Links:** the page has 1 to 20 `links`. The root link (`slug` null) is the address `hrizzup.com/username`, made with the page, always listed, and never removed or renamed. Each other link has:
  - a slug (`work`, `dating`): 1 to 30 characters from `a-z`, `0-9` and `-`, a letter first, no hyphen at the end, never two hyphens in a row;
  - a title of one line, at most 60 characters;
  - `listed`, either true, or false: reachable only by its address, never shown in the page's link switcher, `llms.txt`, MCP search or sitemaps, and marked `noindex`.
- **What a link shows:** its own **placements**. Each is an element at a position, with a layout. An element may be placed on any number of the page's links, each time at its own position and with its own layout. It is edited once and changes everywhere it is placed.

**Rejected alternatives:**
- **Several independent pages per account:** the same bio and the same music player would be copied and drift apart. PLAN.md 3.1 calls links "different views of the same identity".
- **Links as filters over one page order:** a view couldn't put its most relevant element first. A link that held an element the main page doesn't show would need a second mechanism.
- **Links as arrays of element IDs on the link's row:** no foreign key can protect an array's members.
- **Per-link theme now:** it is additive later (`links.theme_settings`, `links.layout`, nullable overrides); until then a link uses the page's theme.

### 4.6 Drafts and publishing

**Decision:**
- **The draft:** the rows of `page_elements`, `placements`, `links`, and the page's theme and layout. Every editor works on the same draft.
  - **Each element carries a `revision`.** A settings change names the revision it was based on, and a stale one is refused (`HZI05`). So two people editing *different* elements never collide, and two editing the *same* element never overwrite each other unseen.
  - **The page carries a `settings_revision`** for its theme and layout, used the same way.
  - **The page carries a `draft_revision`,** raised by every change that could alter what Publish produces. Changes to for-you elements never raise it.
- **Publish** (`identity.publish`; any role while the page is online, an owner or admin to put it online):
  - It is given the `draft_revision` the publisher last saw, and is refused (`HZI05`) if anyone changed the draft since. So nobody publishes a colleague's half-done edit unknowingly.
  - It builds the snapshot (section 6.4).
  - If the snapshot equals the live one, it answers `unchanged` and makes nothing.
  - Otherwise it writes `page_versions` number `n + 1`, points `pages.live_version_id` at it, and sets `published_revision` to the `draft_revision` it published.
  - It keeps the newest 20 versions (`versions_kept`) and never deletes the live one.
- **Unpublish** (admin or owner) clears the live pointer. Putting the page back online is a publish by an owner or admin: an editor's publish on a page that isn't live is refused (42501), so staff can't bring back a page an owner took down.
- **Versions are immutable:** a trigger refuses any update to one. They are the page's history (its reads come later, section 4.15), the source P2's "restore a version" reads, and what P3's remixes copy.

**Rejected alternatives:**
- **One `jsonb` document per page as the draft:** two editors collide on every save, there is no stable row for a guestbook's entries to hang on, and there are no foreign keys.
- **"Published" columns on each element row:** no history, the live page becomes a query over hundreds of rows, and keeping a link's live order consistent needs more of the same.
- **No draft at all (live editing):** a half-done edit goes live, and P2 needs drafts and publishing.
- **Version rows per element** (a CMS's per-document drafts): many more rows and joins, for granularity only show and hide needs, and show and hide gets it directly (section 4.8).
- **Real-time co-editing (operational transforms or CRDTs):** far beyond "two people edit one business page"; revisions give the same safety.
- **An editor's publish on an offline page saving a version without making it live** (the review's suggestion): a version nobody sees, needing its own "unchanged" and history rules, when the shared draft already keeps the editor's work for the owner's next publish.

### 4.7 Elements on a page

**Decision:**
- **Reference:**
  - `element_key` is the library's ID, `category/slug` in `[a-z0-9-]`, at most 100 characters;
  - `element_version` is an integer from 1 to 9,999;
  - the category `custom` is kept for P3's custom elements (`custom/<uuid>`), and P1's calls refuse it (`HZI10`).
- **Versions** (rules for P1.3; section 8):
  - a version's contract never changes once released: its token names and types, its slot names and kinds, its allowed kinds, its data shape;
  - fixes to its look (a bug, accessibility, speed) ship under the same version;
  - anything a visitor would see as a different design, and any contract change, is a new version;
  - new elements use the newest version;
  - no version leaves the code before launch, and after launch only once every page using it has moved on.
- **Settings:** `{"tokens": {...}, "slots": {...}}`, both keys present and nothing else.
  - **Tokens:** at most 40. Each name is `--ik-[a-z0-9]+(-[a-z0-9]+)*`, at most 48 characters. Each value is a string of 1 to 200 characters that `identity._css_value_ok` passes (section 6.2): the safe ASCII set, no comment, no fetching function, and quotes and parentheses that balance.
  - **Fixed choices:** a token whose library values can't pass that check (an escaped character such as `"\2665"`, a `url("data:...")` shape, a value over 200 characters: 12 of the 11,386 defaults, fact 8) is a `choice` in its element's record. The setting stores the option's name (`heart`), and the renderer writes the option's CSS value from the record, which is our code, never the stored text (section 8).
  - **Slots:** at most 60. Each name is `[a-z][a-z0-9_]{0,39}`; values are any JSON.
  - The whole object is at most 32,768 bytes as text.
  - The server checks everything against the pinned version's element record before calling the database. The database checks the envelope (`identity._settings_ok`, a `CHECK`).
- **Kind** (`for_you`, `for_visitors` or `with_visitors`) is chosen per element, from the kinds its record allows:
  - a to-do list may be private or shown;
  - `with_visitors` needs the record's data contract.

  On a business or organisation account, "you" is everyone who runs it (founder's choice, section 12).
- **Order and layout:** each placement holds a position, dense from 0 in each link and unique by a `DEFERRABLE INITIALLY IMMEDIATE` constraint, and a `layout` object of at most 2,048 bytes.
  - A move is relative ("put this before that one", or at the end) and renumbers the link under the page's lock.
  - The page's own layout is an object of at most 4,096 bytes.
  - The layout vocabulary (regions, widths, freeform positions) comes from the design chat (CLAUDE.md, "Design"), lives in code, and is checked by the server. The database holds it without needing a migration when it grows.
- **Theme:** the page's theme is a library element too (`theme_element`, `theme_version`, `theme_settings`, with the same envelope), or none.
- **Uploads:** none in P1. An element's pictures come with P2.3 (section 4.14).

**Rejected alternatives:**
- **A catalogue of elements in the database, synced from the code at each push:** a second copy of the manifests that a push must update in the right order. A missed sync refuses good edits, or accepts bad ones.
- **JSON Schema in the database (`pg_jsonschema`):** an extension, and a schema copy for every element version, with the same drift.
- **Tokens and slots as rows:** thousands of rows per page for no gain.
- **Fractional position keys** (Figma's): they need the `C` collation everywhere, keys grow, and two editors can generate the same key. Every write here goes through the server anyway.
- **A linked list of elements:** one broken pointer loses the rest of the page.
- **Patching settings key by key:** whole replacement with a revision is simpler, and conflicts are explicit.
- **Pinning only a major version and floating minors:** the contract is the version, so a separate minor would only describe look fixes, which need no pin.
- **Allowing a double-quoted string of non-ASCII characters in token values** (the review's other option): it lets 2 of the 12 failing defaults through as typed characters, but the other 10 (`url()` shapes and long values) still need fixed choices, so one mechanism covers all 12 and the database's check stays ASCII-only.

### 4.8 Show, hide and remove

**Decision:**
- **Hidden** (`page_elements.shown = false`) is the daily switch. It applies to the live page **at once**, on every link, without Publish (founder's choice, section 12).
  - The snapshot keeps hidden public elements, and `public_page` leaves them out by reading the live switch.
  - A hidden element keeps its settings, its placements and its entries.
  - Hiding deletes the cached copies.
- **Switching an element to for-you** is the same switch for privacy: `public_page` withholds any element whose kind is `for_you` now, so a live element made private leaves the live page at once, and the change purges like a hide. Anything typed into it afterwards never reaches visitors, since the page draws the snapshot. Switching it back to a public kind, while the live version still has it, shows its published settings again at once, like showing it; its new settings wait for Publish.
- **Removed** is an edit like any other and goes live at the next Publish. Hiding first takes an element down at once.
  - Removing takes the element off every link in the draft at once.
  - An element that isn't in the live version is then deleted, with its entries (P1.2c).
  - An element that is in the live version is marked removed (`removed_at`): it stays on the live page, can still be hidden at once, and keeps its entries, until the next Publish or Unpublish, which deletes it.
  - So a page never holds more removed elements than its live version has elements (at most 250), with no cap or tidy of its own.
  - Restoring removed elements, and keeping them 30 days to restore, come later (section 4.15).
- **Taking an element off one link** (`unplace_element`) is neither: it stays on the page and on its other links.
- **Scheduled windows** (shown from one time until another) are later, as an additive change (section 4.14).

**Rejected alternatives:**
- **Hide waits for Publish:** the daily switch would also publish every unrelated half-done edit, or need a second click. The founder may choose it (section 12).
- **Hidden elements left out of the snapshot:** showing one again would need its published settings, which would exist nowhere.
- **Removal deleting a live element at once:** the live page would lose it, and a guestbook its entries, before Publish, and it could no longer be hidden.
- **A 30-day bin with restore, now:** a cap, a tidy and a call that P1.4 and P1.5 don't need; it attaches later without a rewrite (section 4.15).
- **A for-you switch that waits for Publish:** the element's published settings would stay public after the person said it is private.
- **Windows now:** every cached copy would need an end moment, for a feature PLAN.md doesn't name.

### 4.9 Links to other platforms

PLAN.md's "links" are views (section 4.5). Links *to other platforms* (Instagram, GitHub, a shop) are something else.

**Decision:**
- **Where they live:** they are slot values, not a table. An element record marks a slot as `link` (a plain link) or `profile_link` (this person elsewhere).
  - The server accepts only `https:`, `http:`, `mailto:` and `tel:` addresses, at most 2,048 characters, with no user name or password, and with a domain name as the host: no IP address, no `localhost`.
    - Widened by `elements.md` section 19, item 4: the host rule also refuses `*.localhost`, `local`, `internal` and `arpa` names.
- **How they are drawn and read:**
  - `profile_link` slots on shown public elements become the page's `sameAs` (fact 18) and are drawn with `rel="me ugc noopener"`;
  - other links get `rel="ugc noopener"`;
  - the renderer checks the scheme again and draws nothing else.
- **No checking in P1:** Hrizzup never fetches them, so there are no outbound requests and no server-side request forgery.
- **Later:** a "verified" mark (the other page links back with `rel="me"`, as Mastodon does) can be added as `identity.link_checks`, without touching settings (section 4.14).

**Rejected alternatives:**
- **An account-level links table:** the owner's display and export would be two separate things to keep in step, against "display and export are separate, and both fully flexible"; an element already gives order, show and hide, and views.
- **Fetching and checking links now:** a fetcher reaching arbitrary addresses, for a badge nobody has asked for yet.

### 4.10 Elements that hold data (the shared store)

**Decision:**
- **One table:** `identity.element_entries` (section 7), lands with the first `with_visitors` element. Each entry:
  - belongs to one element;
  - holds a body object of at most 4 KB, checked by the server against the element record's entry shape;
  - names its author: a signed-in visitor's personal account, or an anonymous visitor's typed name plus a keyed hash of their visitor cookie, never shown. A signed-in visitor with no personal account writes as an anonymous visitor;
  - has a **visibility**, set by the server from the element's record: `public` (a guestbook, a vote) or `people`, readable only by the page's people (a booking, an RSVP, anything holding a visitor's contact details).
- **An optional `entry_key`** makes entries "one per key", for a visitor's vote, a best score or a booked slot. **The server derives it from the element's record and the author, never from what the client sends,** so nobody can claim another visitor's key or a slot by naming it.
- **The owner's people** read every entry (`entries_for_people`), and show, hide or delete them.
- **Entries are read separately from the page,** from their own short-lived cached read, so a busy guestbook never makes the page itself change.
- **A for-you element's data is its own settings,** private by being for-you; it needs no store.

**Rejected alternatives:**
- **A table per data-holding element:** a migration for every element.
- **Entries inside the element's settings:** visitors' writes would fight the owner's edits and change the draft.
- **A key-value store in Redis:** Redis is never the only copy (blueprint, rule 4).
- **Visibility decided per page in code only:** the database couldn't keep a booking out of the public read if a server bug asked for it; the entry's own column does.
- **Client-chosen entry keys:** a visitor could take another visitor's key, or a slot, by naming it.

### 4.11 The machine-readable forms

**Decision:**
- **Built only from the public read:** the plain text, the structured labels inside the page, the `llms.txt` entry and the MCP read tools (P1.5) are all built from `identity.public_page` and `identity.directory`, the same answers the page is drawn from. Never from the draft, a snapshot or a table.
- **They never include:**
  - a for-you element or its data, including an element switched to for-you since the last Publish;
  - a hidden or removed element;
  - an unlisted link or account in any list (`llms.txt`, sitemaps, MCP search, the directory);
  - the members, their roles, sign-in IDs or emails;
  - drafts, version history or settings revisions;
  - visitors' entries or authors (unless a later decision adds public entries as their own form, never with `visitor_key`, and never an entry only the page's people may read).
- **An unlisted link or account** still has its own forms at its own address, each marked `noindex`.
- **Structured labels:**
  - `ProfilePage`, with `mainEntity` `Person` or `Organization`;
  - `name` from the display name;
  - `alternateName` from the username;
  - `identifier` from the account ID;
  - `sameAs` from the profile links;
  - `dateCreated` from the account and `dateModified` from the live version.
- **Addresses:** a form's address must never be a possible username or link slug. Use a dot suffix, which neither can have, or a reserved slug (section 6.3).
- **Tags:** a page's forms carry the page's tags; the lists carry `identity:directory` (section 4.12).

**Rejected alternatives:**
- **Building the forms from the snapshot:** the snapshot holds hidden elements.
- **Listing every page in `llms.txt`:** unbounded. The directory read pages through listed accounts instead.

### 4.12 Caching and invalidation

**Decision, layer by layer** (CLAUDE.md, "Performance and caching"):

| Layer | What it holds | What clears it |
|---|---|---|
| Device | Page HTML with `Cache-Control: public, max-age=0, must-revalidate`, so a browser always asks again. Element code and styles under versioned file names, kept a year. Members' answers (`draft`, for-you parts, `entries_for_people`) are `private, no-store` | A new file name; the edge's answer |
| Edge (Vercel; ISR in P1.4) | Each identity address's rendered page, its forms and its 404, tagged `identity:acct:<account id>` (every address built from the account) and `identity:name:<username>` (every answer for that address, including 404s and redirects). The lists (the directory, `llms.txt`, sitemaps, MCP search), tagged `identity:directory`. Edge life at most one hour as a backstop | Deleted (gone everywhere within about 3 seconds; never served past its life) by the tags each write answers in `purge` (below). *Changed in P1.4b from the first preview's evidence (pages.md, section 13, change 14); it said "never served stale".* |
| Server data cache | Nothing in P1. If MCP reads ever need it, Vercel's Runtime Cache (`'use cache: remote'`) with the same tags, which the same purge clears (fact 16) | The same purge |
| Redis | Rate limits only (section 8, P1.4) | Each key's own expiry |
| Database | The source of truth: one call per page, by indexes (section 6.1) | — |

**The purge contract:**
- Every write call answers `"purge": {"account": "<uuid>" | null, "names": ["<username>", ...], "directory": true | false}`.
- Whenever `account` is set, `names` also holds the account's current name, so a cached 404 for one of its addresses (a link just published, a page just put back online) clears too.
- `directory` is true when the call changes what the lists show (an account's listing, display name or username, its page going online or offline, or its deletion) for an account in the lists before or after the call (`_in_directory`). A publish of a page that is already online leaves the lists alone, so their `published_at` may lag by up to the edge life.
- **After the commit, never inside it:** the server purges once the call's transaction has committed (`transaction()` has returned). Purging inside it would let a regeneration read the old rows after the purge and store them for the edge life.
- The server deletes `identity:acct:<account>`, each `identity:name:<n>`, and `identity:directory` when `directory` is true: in a Server Action with `updateTag`, in a route with `revalidateTag(tag, { expire: 0 })` or `dangerouslyDeleteByTag` (facts 16, 17 and 23). It awaits the purge and retries a failure twice, after 200 ms and 1 s (a `429` is the documented case).
- **Then once more, about 2 seconds later,** in `waitUntil`, with `dangerouslyDeleteByTag` and the same tags (fact 23). This clears a copy that a regeneration begun before the commit stored after the first purge. The second purge's failure is logged, never retried, and never fails the call. Each change visitors can see therefore makes two purge calls, so Hobby's 50 a second covers 25 such changes a second.
- If the first purge still fails, the call has still succeeded. The answer then tells the person the change may take up to an hour to show everywhere.

| Change | `purge.account` | `purge.names` | `purge.directory` |
|---|---|---|---|
| create an account | — | the new name (a cached 404) | false |
| rename | the account | old and new names | when it is in the lists |
| change the display name or whether the account is listed | the account | its current name | when it is in the lists before or after |
| delete the account | the account | every name it had | when it was in the lists |
| publish (when not unchanged) | the account | its current name | when the page goes online and the account is in the lists |
| unpublish | the account | its current name | when it was in the lists |
| show or hide an element in the live version, or switch one between for-you and public | the account | its current name | false |
| any other draft change, any change to a for-you element | — | — | false |

**Why delete, not invalidate:** Vercel recommends invalidating. But an owner who hides or removes something expects it gone, and an invalidated copy is served once more. ISR's request collapsing keeps a delete from sending a crowd to the database (fact 16).

**Edge lives belong to each environment** (fact 16):
- a change made on a preview doesn't clear staging's copies, and the other way round;
- staging and previews share the database, so a change shows on the other side within the hour.

**Rejected alternatives:**
- **Pages in Redis:** a third copy to clear on every change, for a read that is one indexed call and already sits behind the edge.
- **A revision number in every cache key:** every read would first need a database trip to learn it.
- **`invalidateByTag` (serve stale) for identity tags:** see "Why delete" above.
- **No edge life backstop:** a failed purge would leave a hidden element visible indefinitely.
- **Purging inside the transaction:** see "After the commit" above.
- **Purging the lists on every publish:** one busy account would keep everyone's lists uncached, for a `published_at` that may lag an hour.

### 4.13 Limits

All are data in `identity.settings`, changed only by migrations in P1, except the per-element sizes, which are `CHECK`s.

| Limit | Value | Why |
|---|---|---|
| Elements on a page (not removed; hidden and for-you count) | 250 | Above the founder's "a page with 200 elements" test (concept, section 4) |
| Removed elements on a page | Only those the live version still shows, so at most 250 | They leave at the next Publish or Unpublish |
| Links per page | 20 | A switcher stays readable |
| One element's settings | 32 KB as text | A full café menu fits |
| One page's published snapshot | 1 MB as text | About twice a full page (250 elements of about 2 KB each). The speed budget (fact 11) is met by P1.4 drawing below-the-screen elements later and measuring its test pages, never by raising this limit |
| A placement's layout / the page's layout | 2 KB / 4 KB | Layout words, not content |
| Tokens / slots per element | 40 / 60 | Library maximums are 23 and 17 (fact 8) |
| Versions kept per page | 20, plus the live one | History without unbounded storage |
| Display name / link title | 80 / 60 characters | Long business names fit |
| Owned business and organisation accounts per sign-in | 10 | Squatting |
| New accounts per sign-in per 24 hours | 3, counted from the creations log | Squatting, whatever is deleted |
| Renames | one per 30 days; old name held 90 days | Section 4.4 |
| A deleted account's names | held 30 days from the deletion | Section 4.4 |
| Entries per element, every state (P1.2c) / entry body | 10,000 / 4 KB | Section 7 |

### 4.14 Where later phases attach

| Phase | What it adds | What P1 already holds for it |
|---|---|---|
| **P2.1, the builder** | Uses P1.2b's calls; the version-history reads (section 4.15); a "restore version n" that turns a version into draft calls | Draft rows with revisions, immutable versions (20 kept), `draft()` |
| **P2.2, first site from recipes** | `identity.replace_draft(request_id, page_id, draft_revision, document)`, designed with P2.2: it replaces the public part of the draft in one call, and decides where for-you elements go | Calls that create elements, links and placements, which `replace_draft` composes |
| **P2.3, uploads** | `social.media` gains `account_id` (nullable, → `identity.accounts`), and `agent_id` becomes nullable with a check that exactly one owner is set; then the move to schema `media`. Also `page_elements.media_ids uuid[]` (the server lists the uploads an element's slots name; the database checks each is a ready upload of the same account). The snapshot gains a `media` map of each upload's public facts (key, size, placeholder, description); the renderer treats a missing map as empty. And `accounts.picture_media_id` | Stable account IDs; snapshots built in one place (`_snapshot`); a format number (`page_versions.format`) |
| **P2.4, several editors** | `identity.member_invites`, on the pattern of `social.invites` (email, code stored as a hash, expiry, used or revoked); `invite_member`, `accept_invite`, `set_member_role`, `remove_member`, `leave_account`, enforcing the roles table and section 4.3; an `identity.account_events` log of who changed whom; and `_member_gone()` redefined to promote an heir (section 4.15) before its invites can add anyone | `account_members` with roles, the owner check at commit, the last-owner trigger |
| **P3.2, the connector** | A key scope for page editing (`keys.api_keys.scope` widened, as `docs/reset/database.md` section 10 planned); `identity._session_user()` then accepts a key with that scope for page calls, and only that function changes | One function decides who is acting |
| **P3.4, custom elements** | `identity.custom_elements` (owner, versions, its code's storage key, its own record, review state); elements on pages refer to `custom/<id>`; P1's refusal of `custom/` lifts; the renderer sends them to the sealed frame | `element_key` accepts `custom/<uuid>` by shape; the settings envelope; kinds |
| **P3.5, remix** | `page_elements.remix_open boolean` and origin columns (`origin_account_id`, `origin_element_id`, `origin_version` number, `origin_root_element_id`, each without a foreign key, so an origin's deletion never breaks a remix), plus a copy of the origin's name for attribution; the snapshot gains `remix_open` and `origin`, which are optional keys | Immutable versions; remixes copy only from `public_page` (shown, public elements of a live version), never from a draft |
| **P4.1, communities** | The account's interests, built only from shown, public elements on listed links of the live version (`public_page`'s answer for each listed link), and recomputed at each Publish and at each show, hide or for-you switch of a live element (the calls whose `purge.account` is set) | Publish and the live switch are the only moments public content changes; `listed` keeps unlisted accounts out |
| **P4.2, people met and guest lists** | `people.*` tables; guests as unclaimed personal accounts (no member, `claimed_at` null, unlisted); QR codes carry an account ID or a claim code, never a username; `public_page` by account ID | Accounts may exist with no member and no username (the constraints allow both); every claimed-account rule exempts unclaimed ones |
| **P4.3, made-for profiles** | Making a profile for someone (`made_by` set, `claimed_at` null, `listed` false), claim codes on the agents' claim pattern (hash, expiry, the claimant's confirmed email must match), `_role()` granting the maker's members `editor` while unclaimed, and what happens when the claimant already has a personal account (recommended: offer to move the made-for page's elements into it). Tributes keep `tribute = true` and are labelled | `accounts.made_by`, `tribute`, `claimed_at`, `listed`, and the check that an unclaimed account is unlisted; `public_page` already answers `claimed`, `made_by` and `tribute` |
| **P4.4, the resume** | An export from `public_page`, or from the draft if the owner asks; its own decision | — |
| **P5, the agent** | `social.agents.account_id` (→ a claimed personal account), then the move to schema `agents`; the agent's private notes and tasks as owner-only tables; "who I am" built from the plain-text form | Stable account IDs, `claimed_at`, the plain-text form built only from public data |
| **Scheduled show and hide (later)** | `page_elements.show_from` and `show_until` (nullable); `public_page` filters by them and answers `next_change_at`; P1.4's edge life is capped at that moment | The switch is already live state, read at serve time |

### 4.15 Later, and where it attaches

None of these is needed by P1.4 or P1.5, and none forces a rewrite: each is a redefined function, a new call or an added column.

| Later | Where it attaches | Why nothing is rewritten |
|---|---|---|
| **Promoting an heir when the last owner goes** (P2.4) | `_member_gone()` makes the earliest-added admin, or else editor, the owner, and deletes the account only when no member is left. P2.4 redefines it before its invites can add a second member | The trigger, the owner check at commit and `_delete_account` stay; one function's body grows |
| **Taking back an old name early** | `rename_account` lets the account claim a name it still holds. It counts as a rename (the 30 days apply), and the name left behind is held as in any rename, so holds stay bounded. It deletes its own held row and inserts the name as current, so a tidy running at the same moment can't race it | One function's body; held rows already keep their `account_id` |
| **A bin for removed elements** (restore within 30 days, with a cap) | `restore_element(request_id, element_id)`; `remove_element` keeps the placements and marks every removed element; publish and unpublish stop deleting them; the tidy deletes them after `removed_days`; `removed_elements_max` caps them | `removed_at` already exists; settings gain two columns; `remove_element`, `publish`, `unpublish` and the tidy are redefined |
| **The version-history reads** (P2.1) | `page_versions(page_id, before_number, size)` and `page_version(page_id, number)`, any role, `private, no-store` | Versions are already kept (20) and never change |
| **A change counter for cheap ETags** | `pages.public_revision integer not null default 0`, raised by every call whose `purge.account` is set, and answered by `public_page` | One column with a default; the calls that purge already mark every such change |

## 5. The rules for P1.2a: accounts, people and names

### 5.1 The migration

- **The file:** `infra/supabase/migrations/<UTC now>_identity_accounts.sql`, with its name in `newest-migration.txt`, and a header comment in the house style saying what it adds and why.
- **One transaction:** the file is one implicit transaction. Nothing in it uses a transaction block.
- **Statement order:**
  1. `common` (5.2);
  2. schema `identity` and `identity.settings`;
  3. tables in this order: `accounts`, `account_members`, `account_creations`, `usernames` (with its seed), `pages`, `links`;
  4. trigger functions and triggers;
  5. helpers;
  6. calls;
  7. the tidy (5.6);
  8. rights (5.7).
- **Functions:**
  - every function has `set search_path = ''` and names every object by schema;
  - in PL/pgSQL, a variable never shares a column's name: qualify arguments as `<function>.<argument>`, as the house does;
  - every trigger function, the guards included, is a helper: its name starts with `_` (`identity._accounts_guard()` runs the trigger `accounts_guard`), it is `security definer`, and it is never granted, here and in every later identity migration (fact 20; test 2 proves it);
  - every `create function` is followed by a `comment on function` in plain words;
  - **the same large `jsonb` value is never read in a per-row position,** here and in every later migration (facts 24 and 25):
    - **What counts.** A large value is a page snapshot, or anything that can be more than a few kilobytes. A per-row position is the select list, the `where`, a join condition, a `lateral` or correlated subquery, or an aggregate's arguments, in any statement over more than one row; rows of `jsonb_array_elements` and `jsonb_each` count. Each row's own columns are read once per row anyway, and are fine.
    - **What to do.** Take the part a statement needs into a `jsonb` variable before it, with an operator, in the statement that reads the stored row (`select v.snapshot -> 'elements' into els from ...`), and use the variable per row. A set-returning function in the statement's own `from` (`jsonb_array_elements(links_doc)`) works its argument out once per statement, so that argument may read a variable; inside a `lateral` or correlated subquery it is per row.
    - **What not to do.** Never take the stored column itself into a variable, or its row into a row variable, to read the large value more than once (`select v.* into ver`, `snap := ver.snapshot`). The variable holds a pointer, and every read unpacks the whole stored value again. Reading it once (`publish`'s comparison with the live snapshot) is fine.
    - **How it is proved.** 6.8's way of timing is used for every call with a speed target, here and in every later milestone. Test 16 counts `public_page`'s reads of the stored snapshot, and every later call that answers rows drawn from a stored snapshot gets the same count.

### 5.2 `common`

1. `create schema common;`, then a comment ("Shared building blocks of the new product: IDs, plain-text rules, request IDs. Reached only through the functions that use them."), then `revoke all on schema common from public;`.
2. **`common.uuid7()`:** `social._uuid7()`'s definition byte for byte (`social.sql:38-52`), renamed.
3. **`common.passes_code_checks(value text)`:** `agreement.passes_code_checks`' definition byte for byte, renamed.
4. **`common.one_line` and `common.plain_text`:** `agreement.one_line` and `agreement.plain_text` byte for byte, each constraint keeping its name, with `common.passes_code_checks` in place of `agreement.passes_code_checks`, and their comments.
5. **`common.requests`:** as `social.requests` (`social.sql:366-378`), except:
   - `call` is checked with `'^[a-z_]{1,30}\.[a-z_]{1,40}$'`, a schema then a call, like `identity.publish`;
   - the age index is named `requests_by_age`.
6. **`common._replay(actor uuid, request_id uuid, call text, params jsonb) returns jsonb` and `common._remember(...) returns void`:** `social._replay` and `social._remember` byte for byte on `common.requests`. The only difference is that a different input under a used ID raises `'This request ID was already used for a different request'` with errcode `HZC01`. `_replay`'s `comment on function` says the caller replays before taking its lock and again after (5.5), not that it locks first.
7. **`common._tidy() returns jsonb`:** deletes `common.requests` rows older than 30 days and answers `{"requests": n}`. It is not `security definer`.

### 5.3 Tables

**`identity.settings`:** one row, `id boolean primary key default true check (id)`, then:

| Column | Default | Check |
|---|---|---|
| `owned_accounts_max integer not null` | 10 | 1 to 1,000 |
| `accounts_per_day_max integer not null` | 3 | 1 to 100 |
| `rename_cooldown_days integer not null` | 30 | 0 to 365 |
| `rename_hold_days integer not null` | 90 | 1 to 3,650 |
| `deleted_name_hold_days integer not null` | 30 | 1 to 3,650 |
| `changed_at timestamptz`, `changed_by uuid` | null | — |

`insert into identity.settings default values;`. Helper: `identity._settings() returns identity.settings` (stable, SQL).

**`identity.accounts`:**

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()`, `check (uuid_extract_version(id) = 7)` |
| `kind` | `text not null`, `check (kind in ('person', 'business', 'organisation'))` |
| `display_name` | `common.one_line not null`, `check (char_length(display_name) <= 80)` |
| `listed` | `boolean not null default true` |
| `claimed_at` | `timestamptz` (null: nobody has claimed it yet, P4) |
| `made_by` | `uuid references identity.accounts (id) on delete set null` (P4) |
| `tribute` | `boolean not null default false` (P4). No check ties it to `made_by`: a tribute stays a tribute when its maker's account is deleted and `made_by` becomes null |
| `created_at` | `timestamptz not null default clock_timestamp()` |
| `created_by` | `uuid` (the sign-in that made it: a record with no foreign key, never counted) |
| `renamed_at` | `timestamptz` (the last rename) |

Constraints:
- `accounts_id_kind unique (id, kind)`;
- `accounts_unclaimed_unlisted check (claimed_at is not null or not listed)`;
- `accounts_not_own_maker check (made_by is distinct from id)`;
- `accounts_claimed_after_made check (claimed_at is null or claimed_at >= created_at)`;
- `accounts_renamed_after_made check (renamed_at is null or renamed_at >= created_at)`.

Indexes:
- `accounts_by_maker (made_by) where made_by is not null` (its predicate follows from `made_by = $1`, so the foreign key's `set null` uses it);
- `accounts_directory (id desc) where listed and claimed_at is not null`.

Trigger `accounts_guard`, `before update`: refuses (23514, constraint `accounts_fixed_fields`) any change to `id`, `kind`, `created_at` or `created_by`, and to `claimed_at` once it isn't null.

**`identity.account_members`:**

| Column | Type and rule |
|---|---|
| `account_id` | `uuid not null` |
| `account_kind` | `text not null` |
| `user_id` | `uuid not null references auth.users (id) on delete cascade` |
| `role` | `text not null`, `check (role in ('owner', 'admin', 'editor'))` |
| `added_at` | `timestamptz not null default clock_timestamp()` |
| `added_by` | `uuid` (a record; null when the member made the account) |

Constraints:
- `primary key (account_id, user_id)`;
- `account_members_account foreign key (account_id, account_kind) references identity.accounts (id, kind) on delete cascade`;
- `account_members_person_is_owner check (account_kind <> 'person' or role = 'owner')`.

Indexes:
- `account_members_one_person_account unique (user_id) where account_kind = 'person'`;
- `account_members_person_alone unique (account_id) where account_kind = 'person'`;
- `account_members_by_user (user_id)`.

Triggers (every trigger function in `identity` is `security definer`, owned by the migration's role, never granted; fact 20):
1. `account_members_guard`, `before update`: only `role` may change (23514, `account_members_fixed_fields`).
2. `account_members_gone`, `after delete for each row`, runs `identity._member_gone()`, which does this in order:
   1. It locks the account with `select ... for no key update`, and returns if the account is gone (a cascade from its deletion) or the deleted row wasn't an owner.
   2. It returns if another owner remains, or `claimed_at` is null.
   3. Otherwise it runs `identity._delete_account(id)`. (No heir in P1: section 4.3; P2.4 redefines this function, section 4.15.)
3. `account_members_have_an_owner` and `accounts_have_an_owner`: constraint triggers, `deferrable initially deferred`, `after update or delete` on `account_members` and `after insert or update of claimed_at` on `accounts` (so P4's claim is checked too).
   - Each raises 23514 (constraint `accounts_have_an_owner`) when the affected account exists, `claimed_at is not null`, and no member is `owner`.
   - One function per table: `identity._owner_check_members()` reads `old.account_id`, and `identity._owner_check_accounts()` reads `new.id`, so neither reads a field its row doesn't have.
   - **Both are `security definer`:** they fire at commit as whichever role commits, `hrizzup_app` or `supabase_auth_admin`, and neither may read these tables (fact 20).

**`identity.account_creations`** (one row per account a sign-in created; the daily limit counts it, and deleting the account leaves it):

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()` (version 7 check) |
| `user_id` | `uuid not null references auth.users (id) on delete cascade` |
| `created_at` | `timestamptz not null default clock_timestamp()` |

Indexes:
- `account_creations_by_user (user_id, created_at)`;
- `account_creations_by_age (created_at)` (the tidy).

**`identity.usernames`:**

| Column | Type and rule |
|---|---|
| `name` | `text primary key`, constraint `usernames_shape check (name ~ '^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$' and name ~ '[a-z]' and name !~ '__')` |
| `account_id` | `uuid references identity.accounts (id)` (no action: only `_delete_account` removes an account, after freeing its names) |
| `state` | `text not null`, `check (state in ('current', 'held', 'reserved'))` |
| `since` | `timestamptz not null default clock_timestamp()` |
| `held_until` | `timestamptz` |
| `note` | `common.one_line`, `check (char_length(note) <= 200)` (why a name is reserved) |

Constraints:
- `usernames_current_has_account check (state <> 'current' or account_id is not null)`;
- `usernames_reserved_alone check (state <> 'reserved' or account_id is null)`;
- `usernames_hold_ends check ((state = 'held') = (held_until is not null))`;
- `usernames_note_when_reserved check ((state = 'reserved') = (note is not null))`.

Indexes:
- `usernames_one_current unique (account_id) where state = 'current'`;
- `usernames_by_account (account_id)`: a full index, so the foreign key's check when an account is deleted, and `_delete_account`'s update, never scan the table;
- `usernames_hold_ending (held_until) where state = 'held'`.

Trigger `usernames_guard`, `before update`: `name` never changes, and a `reserved` row never changes.

**The seed:** `insert into identity.usernames (name, state, note) values (..., 'reserved', ...)`, one row per word, exactly the words of `product/packages/core/src/reserved-names.ts` (which P1.2a adds; its words sorted, one per line):

- **The site's addresses now** (note `site address`): `api auth console docs privacy sandbox terms`.
- **The site's likely addresses** (note `kept for the site`):
  - `about account accounts admin app apps assets blog build builder callback communities community connect contact create dashboard directory discover download edit editor element elements embed event events explore export feed guest guests help home import index invite invites join keys library link links login logout mcp media members new news notifications oauth page pages people profile profiles recipes register remix resume search settings setup share signin signout signup sitemap start static status studio support templates themes upload uploads user users welcome`.
- **Roles, systems and words people trust** (note `kept for trust`):
  - `abuse administrator agent agents all anonymous atom billing bot bots card cards careers cdn cookies copyright demo dev developer developers dmca email everyone example examples favicon files ftp hostmaster icon icons info internal investors jobs json legal llms localhost mail manifest mod moderator moderators nobody noreply no_reply null official partners plans postmaster press preview pricing print private production public robots root rss security skill skills smtp someone staff staging system team test tests text undefined webmaster www`.

**`identity.pages`** (P1.2b adds the rest):
- `id uuid primary key default common.uuid7()` (version 7 check);
- `account_id uuid not null constraint pages_one_per_account unique references identity.accounts (id) on delete cascade`;
- `created_at timestamptz not null default clock_timestamp()`.

**`identity.links`:**

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()` (version 7 check) |
| `page_id` | `uuid not null references identity.pages (id) on delete cascade` |
| `slug` | `text`, constraint `links_slug_shape check (slug ~ '^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$' and slug !~ '--')`; null is the root link |
| `title` | `common.one_line`, `check (char_length(title) <= 60)` |
| `listed` | `boolean not null default true` |
| `position` | `integer not null`, `check (position >= 0)` |
| `created_at` | `timestamptz not null default clock_timestamp()` |

Constraints:
- `links_id_page unique (id, page_id)`;
- `links_one_slug unique nulls not distinct (page_id, slug)`, which allows one root per page (fact 15);
- `links_order unique (page_id, position) deferrable initially immediate`;
- `links_root_first check ((slug is null) = (position = 0))`;
- `links_root_listed check (slug is not null or listed)`;
- `links_root_untitled check (slug is not null or title is null)`.

### 5.4 Helpers (never granted; `_` first)

1. **`identity._session_user() returns uuid`** (stable). It raises 42501 `'Sign in first'` when `auth.uid()` is null, and 42501 `'Accounts and pages are changed only when signed in, never with a key'` when `keys.acting_key()` is not null. Otherwise it answers `auth.uid()`.
2. **`identity._role(account uuid, who uuid) returns text`** (stable): the member's role, or null.
3. **`identity._require(account uuid, who uuid, least text) returns text`:** ranks `editor` 1, `admin` 2, `owner` 3. It raises 42501 `'Only this account''s people may do this'`, or `'... owners may do this'` / `'... owners and admins may do this'`, when the role is missing or lower. It answers the role.
4. **`identity._lock_account(account uuid) returns identity.accounts`:** `select ... for no key update`, answering the row, or null when there is no such account. It never raises: the call raises `P0002` `'No such account'` after its second replay (5.5).
5. **Names:**
   - `identity._normal_name(value text) returns text` (immutable): `lower(btrim(value))`;
   - `identity._name_shape_ok(value text) returns boolean` (immutable): exactly `usernames_shape`'s expression, null-safe (null is false);
   - `identity._name_reserved(value text) returns boolean` (immutable): `pg_catalog.translate(pg_catalog.replace(value, '_', ''), '013457', 'oieast') ~ 'hriz+up'`;
   - `identity._free_ended_hold(value text) returns void`: `delete from identity.usernames where name = value and state = 'held' and held_until <= clock_timestamp()`. Two claimers of one ended name both run it; the second finds nothing, and its insert then meets the first's row.
6. **`identity._current_name(account uuid) returns text`** (stable).
7. **`identity._in_directory(account uuid) returns boolean`** (stable): the account is listed and claimed, and its page is live. P1.2a has no live pages, so it answers `false` with a comment saying so; P1.2b redefines it (6.4).
8. **`identity._account_view(a identity.accounts) returns jsonb`** (stable): `{"id", "kind", "username" (current or null), "display_name", "listed", "claimed": claimed_at is not null, "tribute", "made_by": null | {"username", "display_name"}, "created_at": private.utc(created_at)}`.
9. **`identity._delete_account(account uuid) returns jsonb`.** In order:
   1. With `now` one clock reading, it deletes the account's `held` rows whose `held_until <= now` (a hold that has ended is free from that moment, section 4.4), then collects the names of the rows left, current and held; the freed names are not in the answer.
   2. `update identity.usernames set state = 'held', account_id = null, held_until = now + deleted_name_hold_days days where account_id = account`. Every name left gets the same 30 days from the deletion, a rename's longer hold included.
   3. `delete from identity.accounts where id = account`.
   4. It answers `{"account_id", "names": [...]}`.

### 5.5 Calls (granted to `hrizzup_app`; `security definer`; answer `jsonb`)

**The order of every write call** (the review, 19 December 2026). Each takes `request_id uuid` first and does these steps, in this order:

1. **Who:** a null `request_id` gives 22023 `'A request ID is required'`; then `who := _session_user()`.
2. **Replay:** `common._replay(who, request_id, 'identity.<call>', params)`. A stored answer is answered at once, so a retry after success gets the first answer even when the call's target is gone since (a deleted account, link, element or entry).
3. **Lock or resolve the target:** the account row, the page row (then its element or link row), the entry row (P1.2c), or the advisory lock for creation. A helper that finds no target answers null here and never raises yet.
4. **Replay again:** a copy of the same request that committed while this one waited is answered here (fact 4: without it, both copies would do the work).
5. **A missing target** gives `P0002` (`'No such account'`, `'No such page'`, `'No such element'`, `'No such link'`).
6. **Require the role,** validate in the order given (raising the first failure), write, remember (`common._remember`), and answer.

`params` never holds what the server makes afresh. Times are `private.utc(...)`. A unique violation is never raised bare: it is caught by its constraint name and mapped to its code.

**What an answer may carry:** `common.requests` keeps every write's answer for 30 days, past any deletion. So a write answers only IDs, revisions, positions, states, slugs, usernames, the account's public view and the purge list: never element or theme settings, layouts, link titles, entry bodies or snapshots. The caller already has what it sent, and members read content through `draft()`.

1. **`identity.username_available(username text)`** (stable; anyone, signed in or not). It answers `{"username": normalised, "available": bool, "reason": null | "shape" | "reserved" | "taken"}`:
   - `shape` when `_name_shape_ok` fails;
   - `reserved` for a `reserved` row or `_name_reserved`;
   - `taken` for a `current` row, or a `held` row whose `held_until` is still ahead. An ended hold is available.
2. **`identity.create_account(request_id uuid, kind text, username text, display_name text)`:**
   1. `who := _session_user()`.
   2. Replay.
   3. `pg_advisory_xact_lock(hashtextextended('identity:accounts:' || who, 0))`.
   4. Replay again.
   5. `auth.users.email_confirmed_at` for `who`: no row is 42501; null is `HZI04`.
   6. `kind` in the three, else 22023.
   7. `display_name` must cast to `common.one_line` and be at most 80 characters, else 22023 `'A display name is one line of at most 80 characters'`. Catch the cast's 23514 and re-raise it as this.
   8. The name, normalised: shape else 22023 `'A username is 3 to 30 letters, digits and underscores, with a letter, and no underscore at either end or twice in a row'`; `_name_reserved` gives `HZI01`, detail `reserved`.
   9. Limits:
      - a person who already has a personal account gets `HZI03`, detail `person_account`;
      - a business or organisation when `who` owns `owned_accounts_max` of them gets `HZI03`, `owned_accounts`;
      - `accounts_per_day_max` rows of `identity.account_creations` for `who` in the last 24 hours gets `HZI03`, `per_day`, with the seconds until the oldest of them is 24 hours old in the hint.
   10. One clock reading `t`. `_free_ended_hold(name)`. Insert the account (`claimed_at = t`, `created_at = t`, `created_by = who`), the member (`owner`), the name (`current`, `since = t`), the page, the root link (slug null, position 0), and the creation (`user_id = who`, `created_at = t`).
       - A unique violation on `usernames_pkey` gives `HZI01`, with detail `reserved` when that row is `reserved`, else `taken`.
       - A violation on `account_members_one_person_account` gives `HZI03`, `person_account`.
   11. Remember.
   12. Answer `{"account": view, "role": "owner", "page": {"id"}, "root_link": {"id"}, "purge": {"account": null, "names": [name], "directory": false}}`.
3. **`identity.update_account(request_id uuid, account_id uuid, changes jsonb)`** (owner or admin):
   1. Who, replay, lock the account, replay again, `P0002` if missing, require `admin`.
   2. `changes` must be an object with one or more keys of `display_name` (as in 2.7) and `listed` (boolean; true on an unclaimed account is refused 22023), else 22023.
   3. `before := _in_directory(account)`. Update.
   4. Answer `{"account": view, "purge": {"account": id, "names": [current name], "directory": before or _in_directory(account)}}`.
4. **`identity.rename_account(request_id uuid, account_id uuid, username text)`** (owner):
   1. Who, replay, lock the account, replay again, `P0002` if missing, require `owner`. Normalise and shape-check as in 2.8.
   2. If the name is the account's current name, answer `{"account": view, "unchanged": true, "purge": {"account": null, "names": [], "directory": false}}`.
   3. `_name_reserved` gives `HZI01` `reserved`.
   4. If `renamed_at > now - rename_cooldown_days`, raise `HZI02` with the seconds left in the hint.
   5. `_free_ended_hold(new)`. The old current row becomes `held`, `held_until = now + rename_hold_days`. Insert the new name as `current`: a unique violation gives `HZI01` (`reserved` or `taken`, as in 2.10), including for a name this account still holds.
   6. Set `renamed_at = now`.
   7. Answer `{"account": view, "old": old, "new": new, "held_until", "purge": {"account": id, "names": [old, new], "directory": _in_directory(account)}}`.
5. **`identity.delete_account(request_id uuid, account_id uuid)`** (owner): who, replay, lock the account, replay again, `P0002` if missing, require `owner`; `d := _in_directory(account)`; `_delete_account`; remember. Answer `{"deleted": {"account_id"}, "purge": {"account": id, "names": [...], "directory": d}}`. A retry after the deletion gets this answer from step 2.
6. **`identity.my_accounts()`** (stable; signed in). Answers `{"accounts": [{"account": view, "role", "page": {"id"}}]}`, the personal account first, then by display name.

**Refusals:**

| Code | When | Detail or hint |
|---|---|---|
| `HZI01` | The username isn't available | detail `taken` or `reserved` |
| `HZI02` | Renamed too recently | hint: seconds left |
| `HZI03` | An account limit | detail `person_account`, `owned_accounts` or `per_day` (hint: seconds) |
| `HZI04` | Confirm your email first | — |
| `HZI05` | Changed by someone else since you looked | detail: the current revision |
| `HZI06` | A page limit | detail `elements`, `links`, `element_too_big` or `page_too_big` |
| `HZI07` | The root link can't be removed, renamed, retitled, moved or unlisted | — |
| `HZI08` | That link slug isn't available on this page | detail `taken` or `reserved` |
| `HZI09` | The last owner can't leave or step down (P2.4) | — |
| `HZI10` | This element can't be used that way | detail `removed`, `custom_later` or `not_with_visitors` |
| `HZI11` | This element's entries are full (P1.2c) | — |
| `HZI12` | That entry key belongs to someone else (P1.2c) | — |
| `HZC01` | Request ID reused for a different request | — |
| `42501` | Not signed in, signed with a key, or not allowed (including an editor putting a page online) | — |
| `P0002` | No such account, page, element, link or entry | — |
| `22023` | An input breaks its rule; the message says the rule | — |

### 5.6 The daily tidy

1. **`identity._tidy() returns jsonb`** (not `security definer`; owner only). It deletes `identity.usernames` rows with `state = 'held' and held_until <= clock_timestamp()`, and `identity.account_creations` rows with `created_at <= clock_timestamp() - interval '24 hours'`, and answers `{"names_released": n, "creations_cleared": m}`. P1.2b leaves it as it is (6.6).
2. **`private.tidy()`:** redefine it with `create or replace`, copying `20261219143000_stop_retired_jobs.sql:51-67` byte for byte. Change only the `return` to `jsonb_build_object('requests', requests_gone, 'media_expired', media_expired, 'common', common._tidy(), 'identity', identity._tidy())`, and say so in its comment. `create or replace` keeps its owner and rights. The `daily-tidy` job is unchanged.
3. **Tests that assert `private.tidy()`'s answer stay exact:** each expected object gains the new keys with their zero values, and nothing else changes:
   - `daily_jobs.test.sql`, first run: `{"requests": 1, "media_expired": 2, "common": {"requests": 0}, "identity": {"names_released": 0, "creations_cleared": 0}}`;
   - `daily_jobs.test.sql`, second run: `{"requests": 0, "media_expired": 0, "common": {"requests": 0}, "identity": {"names_released": 0, "creations_cleared": 0}}`;
   - `social_media.test.sql`: `{"requests": 1, "media_expired": 1, "common": {"requests": 0}, "identity": {"names_released": 0, "creations_cleared": 0}}`.

   The new keys' own work is asserted with non-zero values in `identity_tidy.test.sql`.

### 5.7 Rights

```sql
revoke all on all tables in schema identity, common from public, anon, authenticated, service_role;
revoke all on all functions in schema identity, common from public, anon, authenticated, service_role;
grant usage on schema identity to hrizzup_app;   -- never on common
grant execute on function identity.username_available(text), identity.create_account(uuid, text, text, text),
  identity.update_account(uuid, uuid, jsonb), identity.rename_account(uuid, uuid, text),
  identity.delete_account(uuid, uuid), identity.my_accounts() to hrizzup_app;
```

`hrizzup_app` is never in a `revoke all` of these schemas, here or in a later migration: one would take back every earlier grant. `identity_grants.test.sql` proves exactly what it holds.

## 6. The rules for P1.2b: elements, links and publishing

### 6.1 The migration and its indexes

- **The file:** `<UTC now>_identity_pages.sql`, after P1.2a's, in the same style.
- **Statement order:**
  1. the settings columns;
  2. shape helpers (6.2), which the tables' checks use;
  3. `reserved_slugs` and its seed;
  4. `page_elements`, `placements`, `page_versions`;
  5. the new columns of `pages` and its foreign key to its live version;
  6. the remaining helpers, and `_in_directory` redefined (6.4);
  7. calls (6.5);
  8. rights (6.7).

**`identity.settings` gains:**

| Column | Default | Check |
|---|---|---|
| `elements_per_page_max` | 250 | 1 to 1,000 |
| `links_per_page_max` | 20 | 1 to 100 |
| `page_bytes_max` | 1,048,576 | 65,536 to 8,388,608 |
| `versions_kept` | 20 | 2 to 1,000 |

Each is `integer not null`.

**Every read and sort, and its index** (every foreign key's check and cascade included, so none scans a table):

| Read | Index |
|---|---|
| A name → its row | `usernames_pkey` |
| An account's names, current and held; the foreign key's check when an account goes | `usernames_by_account`, `usernames_one_current` |
| Holds ending (tidy) | `usernames_hold_ending` |
| A sign-in's creations in the last 24 hours; old ones (tidy) | `account_creations_by_user`; `account_creations_by_age` |
| My accounts | `account_members_by_user` |
| An account's members, its owners | `account_members_pkey` (`account_id` first) |
| Profiles a maker made (P4), and `made_by`'s `set null` | `accounts_by_maker` |
| The directory, newest first | `accounts_directory`, then `pages_one_per_account` |
| An account's page | `pages_one_per_account` |
| A page's live version; the foreign key `pages_live_version`'s check when a version is deleted | `pages_pkey` (the key includes the page's `id`) |
| A version's page | `page_versions_id_page` |
| A link by slug; a page's links (cascade) | `links_one_slug` |
| A link's placements in order | `placements_order` (`link_id`, `position`) |
| An element's placements (cascade, moves) | `placements_by_element` |
| A page's elements, all of them (the draft, the limit, the snapshot, removed ones, the cascade from its page) | `page_elements_on_page` |
| A page's withheld elements (hidden, or for-you now) for the public read | `page_elements_withheld` |
| Every use of an element version (upgrades) | `page_elements_by_element` |
| A page's versions, newest first, and pruning | `page_versions_number` (`page_id`, `number`) |
| Requests by age (tidy) | `requests_by_age` |

### 6.2 Shape helpers (immutable; never granted)

1. **`identity._css_value_ok(v text) returns boolean`:** all of these hold:
   - `v` is not null;
   - `char_length(v)` is 1 to 200;
   - `v ~ '^[A-Za-z0-9 #%.,()+*/"''-]*$'`;
   - `v !~ '/\*|\*/|//'`;
   - `v !~* '(^|[^a-z0-9-])(-[a-z]+-)?(url|image|image-set|cross-fade|element|paint|src|expression)[[:space:]]*\('`;
   - `identity._css_balanced(v)`.

   No `;`, `{`, `}`, `<`, `>`, `\`, `@`, `:` or `!` can appear, and every quote and parenthesis closes, so a value can't leave its declaration, swallow the ones after it, import anything or fetch anything.
2. **`identity._css_balanced(v text) returns boolean`** (PL/pgSQL): reads `v` from left to right the way CSS does. A `"` or `'` opens a string that ends at the next same quote, and none ahead is false. Outside strings, `(` adds one to a depth and `)` takes one away, and a depth below zero is false. At the end, the depth must be zero. Strings may hold parentheses (`"a(b"` passes). Every library value that passes the other rules also passes this (fact 8).
3. **`identity._settings_ok(s jsonb) returns boolean` (SQL):** true when all of these hold:
   - `s` is an object whose keys are exactly `slots` and `tokens`;
   - both are objects;
   - there are at most 40 tokens and 60 slots;
   - every token name matches `'^--ik-[a-z0-9]+(-[a-z0-9]+)*$'` and is at most 48 characters;
   - every token value is a JSON string passing `_css_value_ok`;
   - every slot name matches `'^[a-z][a-z0-9_]{0,39}$'`;
   - `octet_length(s::text) <= 32768`.
4. **`identity._layout_ok(l jsonb, max integer) returns boolean`:** `jsonb_typeof(l) = 'object' and octet_length(l::text) <= max`.
5. **`identity._element_key_ok(k text) returns boolean`:** `k ~ '^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$' and char_length(k) <= 100`.
6. **`identity._slug_ok(s text) returns boolean`:** exactly `links_slug_shape`'s expression, null-safe.

### 6.3 Tables

**`identity.reserved_slugs`:**
- `slug text primary key` with `links_slug_shape`'s check;
- `note common.one_line not null`, at most 200 characters.

It is seeded from `product/packages/core/src/reserved-slugs.ts` (added by P1.2b): `admin api card communities edit embed entries events feed guests image index json llms manifest members met og opengraph people preview print qr remix resume robots rss settings share sitemap text versions`.

**`identity.page_elements`:**

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()` (version 7 check) |
| `page_id` | `uuid not null references identity.pages (id) on delete cascade` |
| `element_key` | `text not null`, `check (identity._element_key_ok(element_key))` |
| `element_version` | `integer not null`, `check (element_version between 1 and 9999)` |
| `kind` | `text not null`, `check (kind in ('for_you', 'for_visitors', 'with_visitors'))` |
| `settings` | `jsonb not null default '{"tokens": {}, "slots": {}}'`, `check (identity._settings_ok(settings))` |
| `shown` | `boolean not null default true` |
| `revision` | `integer not null default 1`, `check (revision >= 1)` |
| `created_at`, `changed_at` | `timestamptz not null default clock_timestamp()`, `check (changed_at >= created_at)` |
| `changed_by` | `uuid` (a record) |
| `removed_at` | `timestamptz`, `check (removed_at is null or removed_at >= created_at)`: set only while the live version still shows a removed element |

Constraints and indexes:
- `page_elements_id_page unique (id, page_id)`;
- `page_elements_on_page (page_id, created_at)`: a full index, so the cascade from a page, the draft (removed elements included) and the limit never scan the table;
- `page_elements_withheld (page_id) where not shown or kind = 'for_you'`: the public read's withheld set;
- `page_elements_by_element (element_key, element_version)`.

**`identity.placements`:**

| Column | Type and rule |
|---|---|
| `link_id`, `element_id`, `page_id` | `uuid not null` |
| `position` | `integer not null`, `check (position >= 0)` |
| `layout` | `jsonb not null default '{}'`, `check (identity._layout_ok(layout, 2048))` |

Constraints and indexes:
- `primary key (link_id, element_id)`;
- `placements_link foreign key (link_id, page_id) references identity.links (id, page_id) on delete cascade`;
- `placements_element foreign key (element_id, page_id) references identity.page_elements (id, page_id) on delete cascade`;
- `placements_order unique (link_id, position) deferrable initially immediate`;
- `placements_by_element (element_id, page_id)`.

The two composite keys prove a link and an element on one placement belong to the same page.

**`identity.page_versions`:**

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()` (version 7 check) |
| `page_id` | `uuid not null references identity.pages (id) on delete cascade` |
| `number` | `integer not null`, `check (number >= 1)` |
| `format` | `smallint not null default 1`, `check (format = 1)` (a new format widens this check) |
| `snapshot` | `jsonb not null`, `check (jsonb_typeof(snapshot) = 'object')` |
| `draft_revision` | `integer not null` |
| `published_at` | `timestamptz not null default clock_timestamp()` |
| `published_by` | `uuid` (a record, never answered to visitors) |

Constraints:
- `page_versions_id_page unique (id, page_id)`;
- `page_versions_number unique (page_id, number)`.

Trigger `page_versions_guard`, `before update`: always refused (23514, `page_versions_never_change`).

**`identity.pages` gains:**

| Column | Type and rule |
|---|---|
| `theme_element` | `text`, `check (identity._element_key_ok(theme_element))` |
| `theme_version` | `integer`, `check (theme_version between 1 and 9999)` |
| `theme_settings` | `jsonb not null default '{"tokens": {}, "slots": {}}'`, `check (identity._settings_ok(theme_settings))` |
| `layout` | `jsonb not null default '{}'`, `check (identity._layout_ok(layout, 4096))` |
| `settings_revision` | `integer not null default 1` |
| `draft_revision` | `integer not null default 0` |
| `draft_changed_at` | `timestamptz not null default clock_timestamp()` |
| `draft_changed_by` | `uuid` |
| `live_version_id` | `uuid` |
| `published_revision` | `integer`: the `draft_revision` the live version was published from |
| `published_at`, `first_published_at` | `timestamptz` |

Constraints:
- `pages_theme_pair check ((theme_element is null) = (theme_version is null))`;
- `pages_live_together check ((live_version_id is null) = (published_at is null) and (live_version_id is null) = (published_revision is null))`;
- `pages_first_publish check (live_version_id is null or first_published_at is not null)`;
- `pages_live_version foreign key (live_version_id, id) references identity.page_versions (id, page_id)` (no action). Its check when a version is deleted reads `pages` by `id`, so `pages_pkey` serves it and no other index is needed.

### 6.4 Helpers

1. **`identity._lock_page(page uuid) returns identity.pages`:** `select ... for no key update`, answering the row, or null when there is no such page (the call raises `P0002` after its second replay). The call then runs `_require(account, who, least)`.

   Lock order everywhere: the account (only account calls), then the page, then element or link rows. A call that names an element or a link reads its page without a lock, locks the page, then locks the row and reads it again, since it may have gone while the call waited. Every draft write takes the page lock, so writes to one page run one at a time and a publish sees a whole draft. Entries (P1.2c) lock only their own element or entry row.
2. **`identity._bump_draft(page uuid, who uuid)`:** `draft_revision + 1`, `draft_changed_at = now`, `draft_changed_by = who`. It is called exactly when a change can alter what Publish produces:
   - any change to a `for_visitors` or `with_visitors` element, or to its placements;
   - any change from or to such a kind;
   - any link change;
   - any theme or layout change.

   It is never called for a for-you element's settings or placements, or for `set_shown`.
3. **`identity._live_has(page identity.pages, element uuid) returns boolean`:** true when `page.live_version_id` is set and its snapshot's `elements` has the key `element::text`.
4. **`identity._renumber(link uuid)`:** one statement: `position = row_number() over (order by position) - 1` for the link's placements, updating only rows that differ.
5. **`identity._place(link uuid, element uuid, before uuid, layout jsonb)`:**
   1. Delete the element's placement on `link` if it exists, keeping its layout when `layout` is null.
   2. If `before` is null, `p := coalesce(max(position) + 1, 0)` over the link's placements, which is after the last one whatever gap step 1 left. Otherwise `p :=` the position of `before` on `link` (`P0002` `'That element isn''t on this link'` when absent), then `update ... set position = position + 1 where link_id = link and position >= p`.
   3. Insert at `p`, with `layout`, else the kept layout, else `{}`.
   4. `_renumber(link)`.

   The deferrable unique constraint makes the shift and the renumbering safe within one statement each (fact 15). The first version counted the placements after step 1, so moving `b` to the end of `a b c d e` gave `a c d b e`; reproduced, and fixed by this rule, on a throwaway PostgreSQL 16.
6. **`identity._element_view(e)`:** `{"id", "element", "version", "kind", "settings", "shown", "revision", "changed_at", "removed_at"}`. Only `draft()` answers it.
7. **`identity._in_directory(account uuid) returns boolean`** (stable), redefined: `listed and claimed_at is not null` and the account's page has a `live_version_id`.
8. **`identity._snapshot(page uuid) returns jsonb`** (stable). Exactly:

```json
{
  "format": 1,
  "page": { "theme": null | { "element": "themes/theme-diner-retro", "version": 1, "settings": {...} }, "layout": {...} },
  "elements": { "<element id>": { "element": "audio/album-shelf-flip", "version": 1, "kind": "for_visitors", "settings": {...} } },
  "links": [ { "id": "<uuid>", "slug": null, "title": null, "listed": true,
               "placements": [ { "element": "<element id>", "layout": {...} } ] } ]
}
```

   - **`elements` holds** every element that is `for_visitors` or `with_visitors`, not removed, and placed on at least one link, shown or hidden.
   - **`links` holds** every link in `position` order. Each link's `placements` are in `position` order and include only elements present in `elements`.
   - **No for-you element, no removed element and no unplaced element appear anywhere.** Nor do sign-in IDs, revisions or times.

### 6.5 Calls

Each follows 5.5's order: who, replay, lock or resolve, replay again, `P0002` for a missing target, the role, validate, write, remember, answer. Every page write answers `"page": {"draft_revision"}` beside its own answer, and no answer carries settings, layouts or titles (5.5). Every write also answers `"purge"` (4.12): written below without a value, it is `{"account": null, "names": [], "directory": false}` (`_no_purge()`), because any draft change leaves what visitors see alone; only `update_element` (a switch between for-you and public), `set_shown`, `publish` and `unpublish` can answer a real one.

**Reads:**

1. **`identity.draft(page_id uuid)`** (stable; any role). Answers:
   - `{"page": {"id", "account_id", "theme", "layout", "settings_revision", "draft_revision", "published_revision", "live_version" (number or null), "published_at"}`;
   - `"elements": [views of every element, removed ones included (each stays live until the next Publish), oldest first]`;
   - `"links": [{"id", "slug", "title", "listed", "position", "placements": [{"element", "position", "layout"}]}]`;
   - `"limits": {"elements": elements_per_page_max, "links": links_per_page_max, "page_bytes": page_bytes_max}}`.

**The page:**

2. **`identity.update_page(request_id uuid, page_id uuid, settings_revision integer, changes jsonb)`** (any role):
   1. `changes` holds one or more of:
      - `theme`: null, or `{"element", "version", "settings"}`, checked as `add_element` checks an element;
      - `layout`: an object passing `_layout_ok(_, 4096)`.
   2. A stale `settings_revision` gives `HZI05`.
   3. Update, `settings_revision + 1`, `_bump_draft`.
   4. Answer `{"page": {"id", "settings_revision", "draft_revision"}, "purge"}`.

**Elements:**

3. **`identity.add_element(request_id uuid, page_id uuid, element text, version integer, kind text, settings jsonb, link_id uuid, before_element_id uuid)`** (any role):
   1. Validate:
      - `_element_key_ok` else 22023; a key starting `custom/` gives `HZI10` `custom_later`;
      - the version is in range, else 22023;
      - `kind` is a known kind, else 22023; `with_visitors` gives `HZI10` `not_with_visitors` until P1.2c redefines this call (section 7);
      - `settings` null means the default;
      - `octet_length(settings::text) > 32768` gives `HZI06` `element_too_big`;
      - otherwise `_settings_ok` false gives 22023 `'Settings are {"tokens": {...}, "slots": {...}} with allowed names and safe values'`.
   2. Elements not removed on the page `>= elements_per_page_max` gives `HZI06` `elements`.
   3. `link_id` null means the root link. A link of another page gives `P0002`.
   4. Insert, then `_place(link, element, before_element_id, '{}')`. Bump unless `for_you`.
   5. Answer `{"element": {"id", "revision"}, "placement": {"link_id", "position"}, "page": {"draft_revision"}, "purge"}`.
4. **`identity.update_element(request_id uuid, element_id uuid, revision integer, changes jsonb)`** (any role):
   1. Lock the page, then the element row (`for update`).
   2. A removed element gives `HZI10` `removed`.
   3. A stale `revision` gives `HZI05` with detail the current revision.
   4. `changes` holds one or more of `settings`, `version` and `kind`, each checked as `add_element` checks it (so a change to `with_visitors` is refused until P1.2c).
   5. Update, `revision + 1`, `changed_at`, `changed_by`. Bump if the old or the new kind isn't `for_you`.
   6. When the kind changes between `for_you` and a public kind and `_live_has`, the live page changes at once (the public read withholds an element that is for-you now), so the purge is `{"account": id, "names": [current name], "directory": false}`; otherwise it is empty.
   7. Answer `{"element": {"id", "revision"}, "page": {"draft_revision"}, "purge"}`.
5. **`identity.remove_element(request_id uuid, element_id uuid)`** (any role):
   1. An element already removed answers as it is, `"removed": "at_publish"`.
   2. Delete its placements, and `_renumber` each link they were on.
   3. If `_live_has`, set `removed_at`: it stays on the live page, can still be hidden at once, and goes at the next Publish or Unpublish. Otherwise delete the element (its entries go with it, P1.2c).
   4. Bump unless `for_you`.
   5. Answer `{"element": {"id"}, "removed": "deleted" | "at_publish", "page": {"draft_revision"}, "purge"}`. The purge clears nothing even for a live element: it stays on the live page until the next Publish, and only a hide (`set_shown`) takes it off at once. A retry after the element is gone gets this answer from the first replay.
6. **`identity.set_shown(request_id uuid, element_id uuid, shown boolean)`** (any role; removed elements too, so a removed element still live can be hidden at once):
   1. Update only when the value changes.
   2. When it changed and `_live_has`, the purge is `{"account": id, "names": [current name], "directory": false}`; otherwise it is empty.
   3. Never `_bump_draft`.
   4. Answer `{"element": {"id", "shown"}, "purge"}`.

**Links:**

7. **`identity.add_link(request_id uuid, page_id uuid, slug text, title text, listed boolean)`** (any role):
   1. The slug is normalised like a name. `_slug_ok` false gives 22023; a reserved slug gives `HZI08` `reserved`.
   2. `links_per_page_max` reached gives `HZI06` `links`.
   3. The title is one line of at most 60 characters, or null. `listed` defaults to true.
   4. The position is the largest plus 1.
   5. `links_one_slug` gives `HZI08` `taken`. Bump.
   6. Answer `{"link": {"id", "slug", "listed", "position"}, "page": {"draft_revision"}, "purge"}`.
8. **`identity.update_link(request_id uuid, link_id uuid, changes jsonb)`** (any role):
   1. `changes` holds one or more of:
      - `slug`, `title` and `listed`, checked as in 7;
      - `before_link_id` (uuid or null), which moves the link before another non-root link, or to the end.
   2. On the root link, any of these gives `HZI07`.
   3. Renumber the links densely from 1, keeping the root at 0. Bump.
   4. Answer as `add_link`.
9. **`identity.remove_link(request_id uuid, link_id uuid)`** (any role): the root gives `HZI07`. Delete (its placements go with it), renumber the links, bump. Answer `{"link": {"id"}, "removed": true, "page": {"draft_revision"}, "purge"}`. A retry after the link is gone gets this answer from the first replay.

**Placements:**

10. **`identity.place_element(request_id uuid, link_id uuid, element_id uuid, before_element_id uuid)`** (any role):
    - the link and the element must share a page, else `P0002`;
    - a removed element gives `HZI10` `removed`;
    - `before = element` answers as it is;
    - otherwise `_place`, and bump unless `for_you`;
    - answer `{"link_id", "placements": [element ids in order], "page": {"draft_revision"}, "purge"}`.
11. **`identity.unplace_element(request_id uuid, link_id uuid, element_id uuid)`** (any role): delete, `_renumber`, bump unless `for_you`. Answer as `place_element`.
12. **`identity.set_placement_layout(request_id uuid, link_id uuid, element_id uuid, layout jsonb)`** (any role): `_layout_ok(layout, 2048)` else 22023. Update, bump unless `for_you`. Answer `{"link_id", "element_id", "page": {"draft_revision"}, "purge"}`.

**Publishing:**

13. **`identity.publish(request_id uuid, page_id uuid, draft_revision integer)`** (any role while the page is live; owner or admin to put it online):
    1. A null revision gives 22023. When the page has no live version (never published, or taken offline), `_require(account, who, 'admin')`, else 42501 `'Only owners and admins can put this page online'`.
    2. A revision that isn't the page's gives `HZI05` with detail the current one.
    3. `s := _snapshot(page)`. If `octet_length(s::text) > page_bytes_max`, raise `HZI06` `page_too_big`, with the size in the hint.
    4. If the live version's snapshot `= s`, answer `{"version": {"number", "published_at"}, "unchanged": true, "purge": {"account": null, "names": [], "directory": false}}`.
    5. Otherwise, with one clock reading `t` and `was_live :=` whether the page had a live version:
       - insert the version (`number` = the page's largest plus 1, `draft_revision`, `published_at = t`, `published_by = who`);
       - set `live_version_id`, `published_revision` to the published `draft_revision`, `published_at = t`, and `first_published_at = coalesce(first_published_at, t)`;
       - delete the page's removed elements, none of which is in the new version;
       - delete the page's versions with `number <= new_number - versions_kept` that aren't the new one.
    6. Answer `{"version": {"number", "published_at"}, "unchanged": false, "purge": {"account": id, "names": [current name], "directory": not was_live and _in_directory(account)}}`.
14. **`identity.unpublish(request_id uuid, page_id uuid)`** (owner or admin):
    - a page that isn't live answers `{"page": {"id", "live": false}, "unchanged": true, "purge": {"account": null, "names": [], "directory": false}}`;
    - otherwise `d := _in_directory(account)`; clear the live columns; delete the page's removed elements; answer `{"page": {"id", "live": false}, "unchanged": false, "purge": {"account": id, "names": [current name], "directory": d}}`.

**Public reads (anyone, signed in or not, with or without a key):**

15. **`identity.public_page(username text, link text)`** (stable), in this order:
    1. **Normalise:** the name is normalised; the link is lower-cased and trimmed, and empty means null (the root). A name that fails its shape answers `{"found": false, "reason": "no_name"}`, and a link that fails its shape answers `{"found": false, "reason": "no_link"}`, neither reading a table.
    2. **The name's row:**
       - none, `reserved`, `held` with no account, or `held` whose `held_until` has passed: `{"found": false, "reason": "no_name"}`;
       - `held` with an account, and still running: `{"found": false, "redirect": {"username": <its current name>, "link": slug}}`, or `no_name` if it has no current name.
    3. **The page:** no live version gives `{"found": false, "reason": "unpublished"}`.
    4. **The link, reading the stored snapshot once for each part it needs** (5.1; facts 24 and 25):
       - read the live version's `number`, `published_at` and `snapshot -> 'links'` in one statement, into variables (`ver_number`, `ver_at`, `links_doc`). The link is the one in `links_doc` whose slug `is not distinct from` the requested one, or `{"found": false, "reason": "no_link"}`;
       - only then read `snapshot -> 'page'` and `snapshot -> 'elements'` in one statement, into `page_doc` and `els`;
       - every later statement reads these variables, never the stored snapshot, and no variable or row variable holds the stored snapshot itself. So a call reads the stored snapshot three times (once for a missing link), whatever its number of elements;
       - both statements see the same version: the call is `stable`, so its statements share one snapshot of the database, and a version never changes.
    5. **Withheld elements:** `withheld := array(select id from identity.page_elements where page_id = p.id and (not shown or kind = 'for_you'))`, by `page_elements_withheld`.
    6. **The answer:**
       - `{"found": true, "account": _account_view(a)`, with the current username;
       - `"page": page_doc`;
       - `"link": {"slug", "title", "listed"}`;
       - `"links": [{"slug", "title"} for each listed link in order]`, from `links_doc`;
       - `"elements": [{"id", "element", "version", "kind", "settings", "layout"} for each of the link's placements, in order, whose element isn't withheld]`, each element looked up in `els` by its ID;
       - `"version": {"number", "published_at"}}`, from `ver_number` and `ver_at`.
16. **`identity.directory(after_account uuid, size integer)`** (stable):
    - `size` is 1 to 100, default 50;
    - it lists accounts with `listed` and `claimed_at is not null` that have a live page, newest account first, after the cursor;
    - answers `{"accounts": [{"username", "display_name", "kind", "published_at"}], "next": uuid | null}`.

### 6.6 The tidy

Unchanged in P1.2b: removed elements are deleted by `remove_element`, `publish` and `unpublish`, never by age, so `identity._tidy()` keeps P1.2a's body and answer.

### 6.7 Rights

Never `revoke all` from `hrizzup_app` (5.7): it would take back P1.2a's six grants.

```sql
revoke all on all tables in schema identity from public, anon, authenticated, service_role;
revoke all on all functions in schema identity from public, anon, authenticated, service_role;
grant execute on function identity.draft(uuid), identity.update_page(uuid, uuid, integer, jsonb),
  identity.add_element(uuid, uuid, text, integer, text, jsonb, uuid, uuid),
  identity.update_element(uuid, uuid, integer, jsonb), identity.remove_element(uuid, uuid),
  identity.set_shown(uuid, uuid, boolean), identity.add_link(uuid, uuid, text, text, boolean),
  identity.update_link(uuid, uuid, jsonb), identity.remove_link(uuid, uuid),
  identity.place_element(uuid, uuid, uuid, uuid), identity.unplace_element(uuid, uuid, uuid),
  identity.set_placement_layout(uuid, uuid, uuid, jsonb), identity.publish(uuid, uuid, integer),
  identity.unpublish(uuid, uuid), identity.public_page(text, text), identity.directory(uuid, integer)
  to hrizzup_app;
```

That is 16 new calls, and 22 in `identity`.

### 6.8 Before opening

- **Run the checks:** `infra/slots/slot db test` passes, and so does `pnpm check`.
- **Record timings in the pull request,** on the slot's database with a page of 250 elements, each about 2 KB, on 3 links: `public_page` (on the root link and on another), `draft`, `publish` and `place_element`, from `explain (analyze, buffers)`.
- **How to time.** A single call, or a fresh connection for each call, never sees the plan a pooled connection keeps (fact 24), so:
  1. run `vacuum analyze` on `identity`'s tables first;
  2. time each call on one connection, each call in its own transaction, in three runs of at least 12 calls: after `set plan_cache_mode = force_custom_plan`, after `set plan_cache_mode = force_generic_plan`, and with the default;
  3. report, for each call and run, the first call and the worst call, each with its buffers. A generic-plan run far above the custom-plan run means a per-row read of a large value (5.1).

  Every later milestone that records timings does the same.
- **Targets:** under 20 ms for `public_page` and `place_element`, under 50 ms for `draft`, and under 300 ms for `publish`. Each applies to the worst call of all three runs, the first call included. A page of 20 elements should be well under a millisecond or two for each read.
- **A miss** goes back to the expert. It never loosens a limit. It is never hidden by pinning a plan mode in a function's definition (`set plan_cache_mode`), which plans every statement on every call and leaves the per-row work in place: the statement is fixed instead (5.1).

## 7. The rules for P1.2c: the shared store

This lands in its own `[risky]` pull request, before the first element that holds data is used on a page (P1.3 or later). Until then, no element may be added as `with_visitors`: `add_element` and `update_element` refuse that kind with `HZI10` `not_with_visitors` until this pull request redefines them. P1.2b builds that refusal.

1. **`identity.settings` gains** `entries_per_element_max integer not null default 10000` (1 to 1,000,000).
2. **`identity.element_entries`:**

| Column | Type and rule |
|---|---|
| `id` | `uuid primary key default common.uuid7()` (version 7 check) |
| `element_id`, `page_id` | `uuid not null` |
| `author_account_id` | `uuid references identity.accounts (id) on delete cascade` (a signed-in visitor's personal account; their entries go when they do) |
| `author_name` | `common.one_line`, `check (char_length(author_name) <= 60)` |
| `visitor_key` | `bytea`, `check (octet_length(visitor_key) = 32)`: the SHA-256 of the visitor's own random cookie (32 random bytes the server sets, `HttpOnly`, `Secure`, `SameSite=Lax`). The cookie is random, so its hash needs no secret, and a copy of the table can't be used to act as a visitor. Never answered |
| `entry_key` | `text`, `check (entry_key ~ '^[A-Za-z0-9_-]{1,64}$')`. Never answered |
| `body` | `jsonb not null`, `check (jsonb_typeof(body) = 'object' and octet_length(body::text) <= 4096)` |
| `state` | `text not null default 'shown'`, `check (state in ('shown', 'waiting', 'hidden'))` |
| `visibility` | `text not null`, `check (visibility in ('public', 'people'))`: `people` entries are read only by the page's people |
| `created_at`, `changed_at` | `timestamptz not null default clock_timestamp()` |

   Constraints:
   - `element_entries_element foreign key (element_id, page_id) references identity.page_elements (id, page_id) on delete cascade`;
   - `element_entries_author check ((author_account_id is null) = (author_name is not null) and (author_account_id is not null or visitor_key is not null))`;
   - `element_entries_one_per_key unique (element_id, entry_key)`.

   Indexes:
   - `element_entries_by_element (element_id, id desc)`: a full index for the cascade from an element, the cap and the people's read;
   - `element_entries_public (element_id, id desc) where state = 'shown' and visibility = 'public'`: the public read;
   - `element_entries_by_author (author_account_id) where author_account_id is not null`.
3. **Who acts, for the replay** (5.5, step 1): `auth.uid()` when someone is signed in; otherwise a UUID made from the first 16 bytes of `visitor_key` (`encode(substring(visitor_key from 1 for 16), 'hex')::uuid`), so a retry needs no table read and each visitor's request IDs are their own. Neither gives 22023 `'An anonymous entry needs a name and a visitor key'`.
4. **`identity.add_entry(request_id uuid, element_id uuid, body jsonb, author_name text, visitor_key bytea, entry_key text, state text, visibility text)`** (anyone):
   1. Who, replay, lock the element row (`for no key update`), replay again, `P0002` if missing.
   2. The element must be in the live version (`_live_has`), shown, not removed and of kind `with_visitors` now, else `HZI10` `not_with_visitors`.
   3. A signed-in visitor with a personal account writes as it, with `author_name` null. Anyone else, a signed-in visitor with no personal account included, needs `author_name` and `visitor_key`, else 22023.
   4. `state` is `shown` or `waiting`, and `visibility` is `public` or `people`: the server decides both from the element's record and settings.
   5. Entries of the element, in every state, `>= entries_per_element_max` gives `HZI11`. Hidden entries count too, so storage stays bounded; deleting makes room.
   6. With an `entry_key`: an existing entry with that key is replaced only when written by the same account or the same `visitor_key`, else `HZI12`.
   7. Answer `{"entry": {"id", "state", "created_at"}, "replaced": bool, "purge": {"entries": element_id}}`, never the body.
5. **The server derives `entry_key`, never the client:** from the element's record and the author. One entry per visitor uses `a_` and the account's ID without dashes, or `v_` and the hex of `visitor_key`'s first 16 bytes; one entry per choice (a booking's slot) uses `c_` and the choice's ID, checked against the record. Whatever key a request carries is ignored.
6. **`identity.entries(element_id uuid, before_id uuid, size integer)`** (stable; anyone):
   - `size` is 1 to 100, default 30;
   - shown, `public` entries of an element that is in the live version, shown, and of kind `with_visitors` now, newest first;
   - `author` is `{"username", "display_name"}` or `{"name"}`;
   - never `visitor_key` or `entry_key`;
   - otherwise `{"entries": [], "next": null}`.
7. **`identity.entries_for_people(element_id uuid, before_id uuid, size integer)`** (stable; any role on the page's account; the server sends it `private, no-store`): every entry, in every state and of both visibilities, newest first, as `{"entries": [{"id", "author", "body", "created_at", "state", "visibility"}], "next"}`. Never `visitor_key` or `entry_key`. A stranger gets 42501; a missing element `P0002`.
8. **`identity.moderate_entry(request_id uuid, entry_id uuid, action text)`** (any role on the page's account): who, replay, lock the entry row, replay again, `P0002` if missing, require `editor` on the entry's account. `action` is `show`, `hide` or `delete`. Answer `{"entry": {"id", "state"}, "purge": {"entries": element_id}}`, or `{"entry": {"id", "deleted": true}, ...}`. A retry of a delete after the entry is gone gets this answer from the first replay.
9. **`identity.delete_own_entry(request_id uuid, entry_id uuid, visitor_key bytea)`:** who (3), replay, lock the entry row, replay again, `P0002` if missing. Its signed-in author's personal account, or the same `visitor_key`, else 42501. Delete, remember, answer `{"entry": {"id", "deleted": true}, "purge": {"entries": element_id}}`.
10. **Caching:**
    - the public entries read is a GET with `Vercel-CDN-Cache-Control: max-age=10, stale-while-revalidate=60`, tagged `identity:entries:<element id>` and `identity:acct:<account id>`, so every purge of the account (its deletion included) clears it;
    - a new entry *invalidates* `identity:entries:<element id>` (seconds of delay are fine);
    - `moderate_entry` and `delete_own_entry` *delete* it, after the commit and again 2 seconds later (section 4.12);
    - `entries_for_people` is never cached;
    - the page's own tags are never touched by entries.
11. **Rate limits:**
    - Redis `<env>:rate:identity-entry:<visitor ID>` at 10 a minute, where the visitor ID is the house's keyed hash of the visitor's address (`product/web/lib/social/limits.ts`, keyed by the existing visitor-limits key), so clearing cookies doesn't reset it and no key holds an address; and `<env>:rate:identity-entry-element:<element id>` at 120 a minute; each with its window's expiry;
    - Cloudflare Turnstile on anonymous entries, as sign-in uses it.
12. **Entries never appear** in a snapshot, `public_page`, the text form, the structured labels or the MCP page read.
13. **Rights:** as 6.7, granting the 5 new calls, `add_entry(uuid, uuid, jsonb, text, bytea, text, text, text)`, `entries(uuid, uuid, integer)`, `entries_for_people(uuid, uuid, integer)`, `moderate_entry(uuid, uuid, text)` and `delete_own_entry(uuid, uuid, bytea)`. That makes 27 calls in `identity`.

## 8. What P1.3, P1.4 and P1.5 must do with this model

### P1.3, elements in the repository

- **Each element taken in gets a typed record in code.** The indie kit's `slots` are prose, so this is P1.3's real work (fact 8). The record holds:
  - its `key` (the indie kit's `id`) and `version` (1 to start);
  - its allowed `kinds` and default kind;
  - each token: type (colour, length, time, number, font stack from the system stacks the kit allows, a keyword with its options, or a **choice**), default and label;
  - each slot: name, kind (`text` with a maximum, `long_text`, `number`, `boolean`, `choice`, `date`, `link`, `profile_link`, `list` of a shape with a maximum count, `group`), default and label;
  - for `with_visitors`, its `data` contract (the entry shape, one per visitor or per choice or neither, moderation before or after, and the entries' visibility, `public` or `people`);
  - which slots carry its words for the plain-text form;
  - its source links and the indie kit's commit.
- **Choice tokens:** a token whose library default or variants can't pass `_css_value_ok` (fact 8: escaped characters, `url("data:...")` shapes, values over 200 characters) is a `choice`. Each option has a `name` (`[a-z0-9]+(-[a-z0-9]+)*`, at most 40 characters, the value settings store), a label and its CSS `value`, copied from the library. The renderer writes the option's `value`, never the stored name, and the default option's value when the stored name isn't one. An escaped character may stay escaped in the value, since the value is our code.
  - Changed by `elements.md` section 19, item 2: when the stored name isn't an option, the renderer drops the token, so the stylesheet's own value applies (the default option's, unless the person's variant sets its own).
- **One validator in shared code** checks settings against the exact `(key, version)`. It refuses unknown names, wrong types, unknown choices and over-limit values, and checks link addresses as section 4.9 says. It is at least as strict as `_settings_ok`, so the database's check never fires for a value it passed.
- **A test proves the records fit the database:** every record's default settings pass `identity._settings_ok` on the slot's database.
- **No version is removed before launch.**

### P1.4, pages at `hrizzup.com/username`

- **Drawing a page:**
  - draw only from `identity.public_page`;
  - an element whose `(key, version)` isn't in the code is skipped for visitors and shown as a placeholder to its people, never an error page;
  - a choice token is drawn with its option's value from the record (P1.3);
  - a page with no shown element draws the account's name alone.
- **Tagging, purging and edge life:** tag as section 4.12 says (the lists with `identity:directory`), purge by each answer's `purge` after the call commits, with its retries, and again about 2 seconds later in `waitUntil`, and give every copy an edge life of at most an hour. The tags must reach the page's ISR output (for example through Next's `cacheTag` or `unstable_cache`'s tags), and P1.4 proves on its preview, with a test, that a publish and a hide each clear the page at once (within about 2 seconds everywhere, by the rules of pages.md section 12; changed in P1.4b from the first preview's evidence).
- **Answers that aren't a page:**
  - `redirect` answers 307;
  - `no_name`, `no_link` and `unpublished` answer 404 pages, cached for the edge life, like every identity answer, and tagged with the name (*changed in P1.4b from the first preview's evidence: pages.md, section 13, change 14*);
  - an address in capitals answers 308 to its lower-case form (a fixed rule, never a name's state).
- **`noindex`:** an unlisted account, an unlisted link and an unclaimed profile are marked `noindex`.
- **The members' view:** the members' for-you elements and their own unpublished state come from `draft()` in a separate `private, no-store` request after the page loads; nothing of it goes into the page's HTML or any shared cache.
- **Making pages before the builder (P2) exists:**
  - **The founder's two pages** (a personal page and a business page, P1.4's done-test) come from a staging seed script, `product/web/scripts/seed-pages.ts` (`pnpm --filter @hrizzup/web seed-pages`), run on this Mac with staging's keys (`infra/doppler/run stg`). It refuses any project but staging's, as `e2e/support/test-accounts.ts` does. It makes its own staging test sign-in the same way (no password, no Google identity), then runs the identity calls through `@hrizzup/db`'s `transaction()` signed in as it, exactly as the server does, from page files in `product/web/scripts/pages/`, which hold made-up content only, since the repository is public. The script owns that sign-in and everything it made. A re-run replaces each page's elements and links from its file and publishes again, keeping the accounts and their names, since deleting would hold the names 30 days.
  - **A check never reaches staging's database except through the preview** (fact 21). So the screen check only reads the founder's two pages (shared things are only read), and the test that proves a publish and a hide clear the page at once makes its own account and page through the preview's own write path, as the run's own fresh account (`e2e/support/run.ts`). Its names come from the run's key; it makes its account unlisted before its first publish, and keeps it, as every run account is kept.
  - That write path is new public call shapes (next bullet), so the expert designs it with P1.4 before it is built.
- **Public call shapes:** any `/api/v1` procedure, or MCP tool, over these calls lives in `product/packages/api` (its contract and `openapi.json`), where the breaking-change check allows only additions once it merges (fact 22). P1.4's write procedures are signed-in only and `mcp: false` until P3.2's key scope; each passes the request ID through, acts on `purge` itself, and answers the rest of the call's answer.
- **Rate limits** (Upstash, `@upstash/ratelimit`, sliding windows, keys with IDs only, each expiring with its window):
  - `<env>:rate:identity-write:<user id>` at 120 a minute;
  - `<env>:rate:identity-publish:<account id>` at 10 a minute;
  - `<env>:rate:identity-name-check:<user id, or the house's visitor ID from product/web/lib/social/limits.ts>` at 30 a minute.
- **The guard for new addresses:** add `product/web/app/[username]/...` sub-routes only with a matching word in `reserved-slugs.ts`, and land its migration first.

### P1.5, the machine-readable identity

- Build each form only from `public_page` and `directory`, under section 4.11's exclusions and address rule.
- A page's forms carry the page's tags; `llms.txt`, the sitemaps and MCP search carry `identity:directory`, and a purge whose `directory` is true clears them.
- The MCP read tools are published calls of the contract in `product/packages/api`, from which the MCP server makes its tools (fact 22), so their shapes are designed by the expert with P1.5 and protected once merged.

## 9. Edge cases

| # | Case | What must happen |
|---|---|---|
| 1 | `"  Alice "` is claimed | Normalised to `alice` |
| 2 | `ab`, `a__b`, `_ab`, `ab_`, `123`, `ab.c`, `ab-c`, `äbc` | 22023 with the rule in words |
| 3 | A site address, a trust word, `hrizzup_fan`, `hr1zzup` | `HZI01` `reserved` |
| 4 | Two people claim one name at the same moment | One succeeds; the other gets `HZI01` `taken` |
| 5 | A second rename within 30 days | `HZI02`, with seconds left |
| 6 | Renaming back to one's own old name while it is held | `HZI01` `taken` until the hold ends; taking it back early comes later (section 4.15) |
| 7 | Someone else claims a held name | `HZI01` `taken` |
| 8 | A visit to a held name | 307 to the same link under the current name |
| 9 | A hold that has ended but whose row the daily tidy hasn't deleted | The name is free: `username_available` says so, a claim takes it (deleting the old row first), and a visit answers 404 instead of redirecting |
| 10 | An account is deleted | Every name it had is held 30 days from the deletion, with no forwarding; all its copies are deleted at once, and the lists too if it was in them |
| 11 | A sign-in is deleted in Supabase's dashboard | Section 4.3's backstop deletes every claimed account it was the last owner of (in P1, every account it made); copies age out within an hour |
| 12 | The deleted sign-in's token is still valid | Every new write gets 42501 (no membership); `create_account` gets 42501 (no `auth.users` row); a retry of a write that already succeeded answers its stored answer |
| 13 | A second personal account | `HZI03` `person_account` |
| 14 | The 4th account in 24 hours, even when the first three were deleted, or the 11th owned business | `HZI03` `per_day` (with seconds) or `owned_accounts` |
| 15 | An email that isn't confirmed | `HZI04` |
| 16 | Emoji, right-to-left text or a 300-character name as a display name | Emoji and right-to-left text are accepted; over 80 characters, or a direction-override character, gets 22023 |
| 17 | The 251st element | `HZI06` `elements` |
| 18 | Settings of 32,769 bytes | `HZI06` `element_too_big` |
| 19 | A token value with `url(`, `image-set(`, `;`, `}`, `<`, `\`, `/*` or `//`, or a quote or parenthesis that doesn't close (`"abc`, `rgb(1 2 3`, `a)b(`) | 22023 |
| 20 | A library token whose values can't pass the check (`"\2665"`, a `url("data:...")` shape, a 1,034-character gradient) | Offered only as a fixed choice: settings store the option's name, and the renderer writes the value from the record |
| 21 | Two editors change the same element | The second gets `HZI05` with the current revision; nothing is overwritten |
| 22 | Two editors move different elements on one link | Both apply in turn; positions stay 0 to n-1 with no gaps or repeats |
| 23 | Moving an element to the end | It is last: moving `b` in `a b c d e` gives `a c d e b` |
| 24 | A publish after someone else's change | `HZI05`; the builder shows what changed and asks again |
| 25 | Publishing an unchanged draft | `unchanged: true`; no new version; no purge |
| 26 | An editor publishes a page that isn't live (never published, or taken offline) | 42501; an owner or admin puts it online |
| 27 | Hiding a live element | Gone from the page at the next request (the copies are deleted after the commit, and again 2 seconds later) |
| 28 | A live element is switched to for-you | Gone from the live page at once, like hiding, with the same purge; anything typed into it afterwards never reaches visitors, because the page draws the snapshot; switching it back shows its published settings again at once |
| 29 | Removing a live element | It leaves every link in the draft, stays on the live page until the next Publish or Unpublish, which deletes it; hiding takes it down at once |
| 30 | Removing an element that isn't live | Deleted at once with its placements (and its entries); the links it was on stay dense |
| 31 | Removing, renaming or unlisting the root link | `HZI07` |
| 32 | A link slug that is reserved or already used | `HZI08` `reserved` or `taken` |
| 33 | Everything hidden | `found: true` with no elements; the renderer draws the name alone |
| 34 | An unpublished page | `found: false`, `unpublished`; a 404 that says it isn't published yet |
| 35 | An unlisted account or link | Readable at its address, `noindex`, absent from every list |
| 36 | `public_page('../x')`, `'%00'` or 300 characters | `found: false`, `no_name`, with no table read |
| 37 | A request ID reused with other input | `HZC01` |
| 38 | A retry after success | The same answer; nothing is done twice, even when the target is gone since: retrying `delete_account`, `remove_link`, `remove_element` or an entry's deletion answers the stored answer, never `P0002` |
| 39 | Two copies of one request at the same moment | The second waits on the lock, then answers the first's stored answer from its second replay |
| 40 | `custom/...` in P1 | `HZI10` `custom_later` |
| 41 | Deleting a live version, directly | Refused by `pages_live_version` |
| 42 | Changing any version, directly | Refused by `page_versions_guard` |
| 43 | Deleting an account directly while it still has names | Refused by the foreign key; only `_delete_account` deletes |
| 44 | A placement linking two pages, directly | Refused by the composite foreign keys |
| 45 | A for-you element placed on a link | Never in a snapshot or the public read; changing it never raises `draft_revision` |
| 46 | `delete_account` and `publish` at the same moment | Publish waits on the page lock, then finds no page (`P0002`), unless it is a retry, which answers its stored answer |
| 47 | The owner check fires at commit as the app's role, or as Supabase Auth's role when a sign-in is deleted | It reads the tables as their owner (`security definer`), so the commit succeeds, or fails only for a missing owner (23514) |
| 48 | A purge that fails three times | The change still stands; the person is told it may take up to an hour |
| 49 | A regeneration that read the old rows before the commit and stored its copy after the first purge | The second purge, about 2 seconds later, deletes it |
| 50 | A listed, live account is unlisted, renamed, taken offline or deleted | It leaves the directory, `llms.txt` and the sitemaps at once (`identity:directory` is deleted); a later publish of a page already online may show its new `published_at` there up to an hour late |
| 51 | A deadlock between `auth.users`' deletion and `delete_account` | Postgres ends one; the server's transaction is retried (fact 2); the dashboard's deletion can simply be repeated |
| 52 | A sign-in that creates and deletes accounts, or renames, to block names | Bounded: 3 new accounts a day however many are deleted; an account has at most 2 names in its first 30 days and at most 4 at any time (its current name and 3 held from renames); a deleted account's names are held 30 days. So one sign-in blocks at most 224 names at once: 180 from the 90 accounts it can make in 30 days, and 44 from at most 11 older ones. Reclaiming and abuse handling come later (section 13) |
| 53 | A publish on a preview | Clears only the preview's copies; staging shows it within the hour |
| 54 | A tribute's maker deletes their account (P4) | The tribute stays, labelled, with `made_by` null |
| 55 | A new site page's word is already someone's username | Before launch, the migration's `on conflict (name) do nothing` leaves staging's test account as it is. After launch, never without the founder (section 13) |
| 56 | A signed-in visitor with no personal account writes an entry (P1.2c) | They write as an anonymous visitor, with a typed name and their visitor cookie |
| 57 | An entry of an element whose record says only the page's people may read it (P1.2c) | Never in the public entries read or any form; in `entries_for_people` for the page's people |
| 58 | A visitor's request names an entry key (P1.2c) | Ignored: the server derives the key from the record and the author |
| 59 | A pooled connection that has run `public_page` more than five times, so it keeps a generic plan | As fast as its first five calls: each call reads the stored snapshot at most three times, whatever its number of elements (5.1; 6.5's 15.4; test 16) |

## 10. Tests that must exist

All pgTAP files go in `infra/supabase/tests/` in the house style:
- `begin; ... rollback;`;
- calls run through `pg_temp.as_app(account, api_key, query)` and `pg_temp.fails(...)`, as `social_join.test.sql` does;
- sign-ins are inserted into `auth.users` with `email_confirmed_at`;
- **a deferred check is fired as the role that really commits** (fact 20), because `pg_temp.as_app` resets the role first and would fire it as the test's own role:
  - `pg_temp.as_app_checked(account, query)` runs the query as `hrizzup_app`, then `set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner immediate` before resetting the role, then sets the two back to `deferred`. It names the two, since `set constraints all` would also change the `deferrable initially immediate` order constraints for the rest of the file;
  - a check that a sign-in's deletion queues is fired under `set local role anon`, the stand-in for `supabase_auth_admin`, which the tests can't take. The test first asserts that neither role has usage on schema `identity`, so the stand-in is faithful.

### P1.2a

1. **`common_blocks.test.sql`:**
   - `common.one_line` and `common.plain_text` have the same constraints as `agreement`'s, by name, with `pg_get_constraintdef` text equal once the schema names are swapped;
   - `common.passes_code_checks` and `agreement.passes_code_checks` have equal `prosrc`, and so do `common.uuid7` and `social._uuid7`;
   - 1,000 `common.uuid7()` are distinct, version 7, and ordered by their first 48 bits across milliseconds;
   - `common._replay` and `common._remember`: the same input answers the stored result, and another input gives `HZC01`.
2. **`identity_grants.test.sql`,** properties, not lists (as `social_grants.test.sql`):
   - every `identity` function not starting with `_` is executable by `hrizzup_app`, and no helper is; every function that returns `trigger` starts with `_`;
   - the call count is exactly 6, which becomes 22 in P1.2b and 27 in P1.2c;
   - `anon`, `authenticated` and `service_role` can't use schema `identity` or `common`, or run anything in them;
   - nothing in either schema is open to everyone;
   - every call is `security definer` with `search_path=""`, takes only built-in types (`text`, `uuid`, `jsonb`, `integer`, `boolean`, `bytea`) and answers `jsonb`;
   - **every function in `identity` that returns `trigger` is `security definer` with `search_path=""`, and no role but its owner may run it** (fact 20: this covers every trigger function that reads a table, and the guards that don't);
   - no role has any right on any table of either schema;
   - `private.unprotected_tables()` is empty.
3. **`identity_accounts.test.sql`:**
   - **Creating each kind:** the answer's shape; one owner member; a current name; a page; a root link (slug null, position 0, listed); `claimed_at = created_at`; one `account_creations` row; `purge.directory` false.
   - **Refusals:**
     - a second personal account gives `HZI03` `person_account`;
     - with `owned_accounts_max` lowered to 2 in the test, a third business gives `owned_accounts`;
     - the 4th in a day gives `per_day`, with a hint over 0;
     - **three businesses created and deleted, then a fourth create on the same day gives `per_day`:** deleting doesn't free the count;
     - an email that isn't confirmed gives `HZI04`;
     - nobody signed in, or a key, gives 42501;
     - a bad kind gives 22023.
   - **Display names:**
     - accepted: `Zoë 🌸`, Arabic and Hebrew names, 80 characters;
     - refused (22023): 81 characters, `U+202E`, a trailing space, a line break.
   - **Fixed fields:** changing `kind` directly is refused (`accounts_fixed_fields`).
   - **The checks** that an unclaimed account is unlisted and that an account isn't its own maker each refuse a direct insert. Deleting a maker's account sets `made_by` null on what it made, and a tribute stays a tribute.
   - **`update_account`:** an admin may; an editor and a stranger get 42501; an unknown key in `changes`, or a non-boolean `listed`, gets 22023; the answer's `purge.directory` is false for an account whose page was never published. (Refusing `listed: true` on an unclaimed account is unreachable until P4 gives makers a role; P4's tests prove it.)
   - **Replays:** the same request ID gives the same answer, and other input gives `HZC01`.
4. **`identity_usernames.test.sql`:**
   - **Shapes:**
     - 3 and 30 characters are accepted;
     - 2 and 31 are refused;
     - `_ab`, `ab_`, `a__b`, `123`, `ab.c`, `ab-c` and `äbc` are refused;
     - `1abc` is accepted;
     - capitals and spaces are normalised.
   - **`_name_shape_ok` equals `usernames_shape`** over 40 sample names.
   - **Reserved words:** every seeded word gives `HZI01` `reserved`, and so do `hrizzup`, `hrizzup_fan`, `the_hriz_up`, `hr1zzup` and `hr1zup`.
   - **`username_available`** answers each reason.
   - **Renaming:**
     - only the owner may (an admin or an editor gets 42501);
     - the old name is held 90 days with the account;
     - `renamed_at` is set;
     - a second rename within 30 days gives `HZI02` with a hint over 0;
     - renaming to the current name answers `unchanged`;
     - a held name gives another account `HZI01` `taken`, and, with `rename_cooldown_days` set to 0 in the test, gives the account that holds it `HZI01` `taken` too.
   - **Ended holds:** with a hold's `held_until` set in the past directly, before any tidy, `username_available` says it is available, `create_account` claims it (its old row deleted first), and another account can rename to it.
   - **One current name per account,** by a direct insert, and lower case only.
   - **The purge lists** of create and rename.
5. **`identity_members.test.sql`:**
   - **Composite key and personal accounts:**
     - a member row with the wrong `account_kind` is refused by the foreign key;
     - a personal account refuses an `editor` and a second member;
     - one personal account per sign-in;
     - only `role` may change.
   - **The backstop (deleting from `auth.users`):**
     - a personal account's deletion removes the account, page and links, and holds the name 30 days with no account;
     - a business whose only owner's sign-in is deleted is deleted too;
     - an owner with an editor added directly: the owner's sign-in is deleted, and the account goes with the editor's row (P1 has no heir; P2.4 changes this test);
     - two owners added directly: the other stays, and nothing is deleted.
   - **The deferred owner check:**
     - demoting the only owner directly, then firing the two checks, gives 23514 `accounts_have_an_owner`;
     - an unclaimed account with no member passes;
     - **fired as the app's role:** `create_account` through `pg_temp.as_app_checked` raises nothing;
     - **fired as a role with no rights in `identity`:** neither `anon` nor `supabase_auth_admin` has usage on schema `identity` (asserted); then deleting a business owner's sign-in from `auth.users`, `set local role anon`, firing the two checks and `reset role` raises nothing, and the account is gone. Either check without `security definer` fails both with 42501, as the review proved.
6. **`identity_delete.test.sql`:**
   - the owner deletes: the account, members, page and links are gone;
   - every name is held 30 days from the deletion with `account_id` null, including one it held from a rename, whose longer hold is shortened to the same 30 days;
   - the answer's purge lists every name;
   - an admin gets 42501;
   - **a retry with the same request ID after the account is gone gives the same answer, not `P0002`;**
   - a direct `delete from identity.accounts` with names attached is refused.
7. **`identity_tidy.test.sql`:**
   - `common._tidy()` and `identity._tidy()` do exactly their work: a request 31 days old goes and one 29 days old stays; a hold past its end goes and one still running stays; a creation 25 hours old goes and one 23 hours old stays;
   - their answers are exact (`{"requests": 1}`, `{"names_released": 1, "creations_cleared": 1}`), and a second run gives zeros;
   - only their owner may run them, and neither is `security definer`.

   `daily_jobs.test.sql` and `social_media.test.sql` change only as 5.6 says: each exact expected object gains the new keys' zero values.
8. **`function_references.test.sql`:** its pattern gains `identity|common`, and it still passes.
9. **Vitest, `infra/supabase/tests/identity/reserved_names.test.ts`:** the fresh database's `reserved` rows equal `reserved-names.ts`' words exactly (and, from P1.2b, `identity.reserved_slugs` equals `reserved-slugs.ts`).
   - `@hrizzup/core` exports the lists from its index, and `@hrizzup/database` (`infra/supabase/package.json`) gains `"@hrizzup/core": "workspace:*"` as a dev dependency so the test imports them.
   - In the root `turbo.json`, `test:db` gains `"dependsOn": ["transit"]`, as `test` and `bundle-size` have, so the database's tests run again whenever a package they use changes (`@hrizzup/core` here, `@hrizzup/db` from test 11). That is the house's rule for tests (R16, M4; the founder, 18 November 2026; `.github/scripts/test_tests_follow_packages.py`): a task's hash holds only its own package's files and hand-listed inputs unless it waits for another task, so without the line the Remote Cache would answer for a changed package with an old pass. Its `inputs` stay as they are, and P1.2b needn't touch `turbo.json` again.
10. **Vitest unit tests (Quick checks):**
    - `product/packages/core/src/reserved-names.test.ts`: each list is sorted, has no repeats, and every word fits its shape (a username's, or a link slug's);
    - `product/web/lib/reserved-routes.test.ts`: every top-level folder of `product/web/app` that fits the username shape is in `reserved-names.ts`, leaving out route groups `(x)`, private folders `_x` and dynamic folders `[x]`; from P1.4, every folder under `app/[username]/` that fits the slug shape is in `reserved-slugs.ts`. It lives in the website so a new folder there re-runs it.
11. **Vitest, `infra/supabase/tests/identity/races.test.ts`,** with connections of its own. Every call goes through `@hrizzup/db`'s `transaction()`, so each commits for real as `hrizzup_app` with the claims set, as the server's do; it deletes the sign-ins it makes at the end:
    - two `create_account`s with one name at the same moment: exactly one succeeds, and the other gets `HZI01`;
    - five parallel creates by one sign-in with `accounts_per_day_max` at 3: exactly 3 succeed;
    - **a `create_account` that commits for real succeeds** (the owner check fires at that commit as `hrizzup_app`);
    - **two copies of one `delete_account` request at the same moment:** both answer the same stored answer, and the account is deleted once;
    - **deleting a business owner's sign-in, then committing under `set local role anon`:** the commit succeeds and the account is gone.

    `@hrizzup/database` gains `"@hrizzup/db": "workspace:*"` as a dev dependency for it; test 9's `transit` line then runs these tests again whenever `transaction()` changes.

### P1.2b

12. **`identity_elements.test.sql`:**
    - **`add_element`:**
      - it lands at the end of the root link, before a given element, or on a given link;
      - a link of another page gives `P0002`;
      - key shapes are checked, and `custom/x` gives `HZI10`;
      - versions 0 and 10000 give 22023; an unknown kind gives 22023;
      - the answer, and the stored `common.requests` row, hold the element's ID and revision only, never its settings.
    - **The envelope:**
      - refused: a missing `slots`, an extra key, 41 tokens, 61 slots, a bad token or slot name, a 201-character value, a non-string value;
      - each unsafe value of case 19 is refused, and so are `'abc`, `"\2665"` and `"> "`;
      - accepted: `rgb(1 2 3 / 50%)`, `"Comic Sans MS", cursive`, `clamp(1rem, 2vw, 3rem)`, `calc((1px + 2px) * 3)`, `"a(b"`, `var(--ik-accent)`, `linear-gradient(90deg, #fff 0%, #000 100%)`, `0.3s`, `-2px`, `heart` (a choice's stored name);
      - 32,768 bytes is accepted, and 32,769 gives `HZI06` `element_too_big`.
    - **The element limit,** lowered to 3: `HZI06` `elements`.
    - **`update_element`:**
      - a matching revision gives `revision + 1`;
      - a stale one gives `HZI05` with the current revision;
      - a removed element gives `HZI10`;
      - for-you changes leave `draft_revision` alone, and public changes raise it;
      - switching a live element to for-you answers the account's purge, and `public_page` withholds it at once; switching it back answers the purge, and `public_page` shows its published settings, not the new ones.
    - **Removing:**
      - an element not in the live version is deleted at once with its placements, and every link it was on stays dense;
      - a live one is marked removed, leaves every link in the draft, stays in `public_page` until the next publish, and can be hidden at once;
      - the next publish deletes it, and so does unpublish;
      - a retry of the removal after the element is gone answers the stored answer.
    - **`set_shown`:** it never changes `draft_revision`; it purges the account only for a live element.
13. **`identity_links.test.sql`:**
    - slug shapes are checked; reserved and taken slugs give `HZI08`; the 21st link gives `HZI06`;
    - every root change gives `HZI07`; a second root by a direct insert is refused (`links_one_slug`);
    - reordering keeps the root at 0 and the others dense from 1;
    - `remove_link` takes its placements;
    - a retry of `remove_link` after the link is gone answers the stored answer, not `P0002`.
14. **`identity_placements.test.sql`:**
    - **exact orders,** with positions 0 to n-1 after every step, from `a b c d e` on one link: moving `b` to the end gives `a c d e b`; then `d` before `a` gives `d a c e b`; then `a` before `b` gives `d c e a b`; then taking `c` off gives `d e a b`; moving the last element to the end leaves the order as it is;
    - one element on two links with different positions and layouts;
    - a direct placement across pages is refused;
    - placing a removed element gives `HZI10`;
    - a 2,049-byte layout or an array gives 22023.
15. **`identity_publish.test.sql`:**
    - **The snapshot** equals section 6.4's shape exactly for a fixture of every kind, shown and hidden, removed, placed and unplaced, on two links.
    - **Revisions and repeats:** a stale `draft_revision` gives `HZI05`; an unchanged draft answers `unchanged` with no new row; `published_revision` equals the `draft_revision` that was published.
    - **Pruning:** with `versions_kept` at 3, five publishes leave three versions, the live one included.
    - **The size limit,** lowered: `HZI06` `page_too_big`.
    - **Direct changes:** updating a version is refused, and deleting the live version is refused.
    - **Roles:** an editor (added directly) may publish a live page; an editor's publish on a page that isn't live (never published, or unpublished) gives 42501, and an owner's or admin's succeeds; `unpublish` gives an editor 42501, and an admin may.
    - **After unpublishing:** `public_page` answers `unpublished`, the page's removed elements are gone, and an owner's publish puts it back online.
    - **`purge.directory`:** true for the first publish and for unpublishing a listed account, and for `update_account`, `rename_account` and `delete_account` on a listed, live account; false for a republish of a page already online, and for an unlisted account.
16. **`identity_public_read.test.sql`:**
    - **The answer's shape and order:**
      - elements follow the link's order;
      - hidden elements are absent, and back after `set_shown(true)` with no publish;
      - an element switched to for-you is absent;
      - a removed element still live is present until the next publish;
      - `links` lists only listed links;
      - an unlisted link answers `listed: false`;
      - an unlisted account answers.
    - **Each `found: false` reason, and the redirect:**
      - the redirect carries the link's slug;
      - a held name of a deleted account answers `no_name`;
      - a held name whose hold has ended answers `no_name`, not a redirect, before any tidy;
      - junk input answers `no_name`.
    - **Who may call:** nobody signed in, and a key, may call `public_page` and `directory`.
    - **The members-only read:** `draft` gives a stranger 42501, and an editor gets everything, removed elements included.
    - **`directory`:** only listed, claimed and live accounts, newest first; the cursor pages through; the size is capped at 100.
    - **Reads that don't grow with the page** (facts 24 and 25; edge case 59). These counts come last in the file, after `set local plan_cache_mode = force_generic_plan`, the plan a pooled connection keeps:
      - **The fixture:** a new business account. It has 40 `for_visitors` elements, all on the root link, and a link `one` holding only the first. Element `i`'s settings are `{"tokens": {}, "slots": {"s": <the 30 values md5(i || '/' || g), g from 1 to 30, joined>}}`: 960 characters of hex, which barely compress. Then publish.
      - **The count:** `pg_temp.snapshot_reads(query text) returns bigint` answers the blocks the query fetches from `identity.page_versions`' TOAST table: `pg_stat_get_xact_blocks_fetched(<its reltoastrelid>)` after `execute query`, minus before.
      - **Assertion 1:** one read of the live snapshot (`select v.snapshot -> 'format'` from that page's live version) fetches at least one block. So the fixture's snapshot is stored out of line, and the count can see reads.
      - **Assertion 2:** `public_page` on the root link (40 elements) fetches exactly as many blocks as on `one` (1 element).
      - **Assertion 3:** `public_page` on the root link fetches at most three times one read.

      The first version read the stored snapshot 203 times for this fixture (3 + 40 + 4 × 40) and 8 times for `one`, so it fails assertions 2 and 3. The test counts reads, not time, so it can't flake.
17. **`identity_privacy.test.sql`:** for one page holding a for-you element, a hidden element, a removed element and a shown one, on two links:
    - the for-you element's ID appears in no version's snapshot;
    - the hidden and for-you IDs appear nowhere in `public_page`'s text for any link;
    - no answer of `public_page` or `directory` holds any member's sign-in ID.
18. **`identity_indexes.test.sql`:** `has_index` for every index named in sections 5.3, 6.1 and 6.3 (and 7 in P1.2c).
19. **`races.test.ts`** gains:
    - 20 parallel `place_element` calls on one link: positions end dense and unique;
    - `publish` racing `update_element`: the version holds the update, or the publish gets `HZI05`, never half of it;
    - two `set_shown` calls: the last to commit wins;
    - two copies of one `remove_link` request at the same moment: both answer the same stored answer.

### P1.2c

20. **`identity_entries.test.sql`:**
    - **Adding:** anonymous and signed-in entries are added; a non-live, hidden, removed or `for_visitors` element gives `HZI10`; the author rules give 22023; a signed-in visitor with no personal account must give a name and a visitor key, and is stored as anonymous.
    - **The answer** holds the entry's ID, state and time, never its body.
    - **The body:** an array is refused; 4,097 bytes is refused.
    - **Entry keys:** the same `entry_key` from the same visitor replaces the entry, and from another visitor gives `HZI12`.
    - **The cap,** lowered: `HZI11`, counting hidden entries too.
    - **Visibility:** a `people` entry never appears in `entries`, and appears in `entries_for_people` for an editor; a stranger gets 42501 from `entries_for_people`.
    - **Moderation:** an editor may moderate, and a stranger gets 42501.
    - **`delete_own_entry`:** by account and by `visitor_key`.
    - **Retries after deletion:** `moderate_entry`'s delete and `delete_own_entry`, retried after the entry is gone, answer the stored answer; `races.test.ts` gains two copies of one `delete_own_entry` at the same moment, both answering the same.
    - **Reading:** `entries` pages newest first and never shows `visitor_key` or `entry_key`.
    - **Deletion:** deleting the element or the page, or the author's account, removes their entries.
    - **Where entries never appear:** an entry's text appears in no snapshot and no `public_page` answer.
    - **The call count** becomes 27.

    The server's own tests, with the first element that holds data, prove that `entry_key`, `state` and `visibility` come from the record, never from the request.

## 11. How P1.2 splits into pull requests

| Order | Pull request | Size | Holds | Merges when |
|---|---|---|---|---|
| 1 | **P1.2a, "Accounts, people and names"** | `[risky]` | Section 5: `common`, the accounts, members, the creations log, names, the page and its root link, 6 calls, the tidy, `reserved-names.ts` with its two guards, and tests 1 to 11 | Its checks pass after the AI review. Nothing calls it yet |
| 2 | **P1.2b, "Elements, links and publishing"** | `[risky]` | Section 6: the elements, placements, versions, the rest of `pages`, 16 calls (22 in all), `reserved-slugs.ts`, and tests 12 to 19 | After P1.2a, rebased on `main` with its migration renamed after P1.2a's. P1.4's code follows it |
| 3 | **P1.2c, "The shared store"** | `[risky]` | Section 7: 5 calls (27 in all), and test 20 | Before the first element that holds data is used on a page |

- **Each only adds.** The only existing objects it changes are `private.tidy()`, by redefinition, and two tests' expected objects (5.6), both in P1.2a. Neither changes what staging does today.
- **The checks:** P1.2a changes `@hrizzup/core`, which the website and the app both ship, the root `turbo.json` and the lockfile; P1.2b changes `@hrizzup/core` again. So `affected.py` counts every part as touched, and all six required checks run in full for both (fact 21). P1.2c touches only the database and its tests, so the Screen, Speed and App journeys checks pass with a record there, and the Database check, Quick checks and the Secret check run in full.
- **The tracker:** P1.2 moves to done with P1.2b's merge, or with P1.2c's if P1.3 needs it in Phase 1.

## 12. For the founder

Each is already set to the recommendation; say if you want otherwise.

1. **Hiding and showing an element takes effect at once, and so do changes to your display name, your username and whether you're listed; other page edits wait for Publish.** Recommended: hiding is the daily switch, and it shouldn't also publish half-done edits.
2. **Usernames are 3 to 30 lower-case letters, digits and underscores, with at least one letter.** Recommended: no dots, hyphens or accents, which stops look-alike names and clashes with the site's own files.
3. **A username can change once a month; the old address forwards for 90 days, then anyone may take it. A deleted account's names are blocked for 30 days.** Recommended: printed links and QR codes keep working, without anyone hoarding names.
4. **Everyone who runs a business page may publish while it's online; only owners and admins can take it offline, put it back online or manage its people; only owners can rename or delete it.** Recommended: staff can post today's specials, but can't bring back a page an owner took down or delete the business.
5. **A "for you" element on a business page is shared by everyone who runs it.** Recommended: a team's to-do list is the common case; private things belong on a personal page.
6. **Each link (a view such as "work") keeps its own order.** Recommended: a view can put what matters to its audience first; the builder can still offer "same order as my main page".
7. **Limits:** 250 elements a page, 20 links, 10 business or organisation accounts per person, and 3 new accounts a day. Recommended: above your 200-element test, and enough to stop squatting; each is one line to change.
8. **Personal accounts are run by one person only, for now.** Recommended: one human per personal identity; helping someone else is P4's made-for profiles.
9. **Old published versions keep what you later removed (a phone number, say) until they age out; the newest 20 are kept, and nobody else can see them.** Recommended: P2's builder adds "forget my old versions", which deletes every version but the live one, so removing something personal can be made complete.

## 13. For the coordinator and the open questions

- **"Links" means two things.**
  - PLAN.md 3.1 defines links as views of the identity, each at its own address. The brief asked about "links to other platforms".
  - This note designs both: views as `identity.links` (section 4.5), and links to other platforms as typed slots (section 4.9).
  - Nothing contradicts PLAN.md.
- **P1.3 has more to do than copying.** The indie kit's slots are prose, not fields (fact 8), so each element taken in needs a typed record (section 8), and 12 token defaults become fixed choices. P1.4 can't check settings without them.
- **P1.4 needs a members' write path through the preview,** because no check reaches staging's database directly (fact 21) and the purge test must publish and hide for real. Its procedures are public call shapes, protected once merged (fact 22), so the expert designs them with P1.4.
- **Pictures:** none on a P1 page, since uploads belong to agents until P2.3 attaches them to accounts (section 4.14). If the founder's P1 test pages need a photo, P2.3's database change can move ahead of P1.4.
- **Open question to close in the Product brief:**
  - **Old:** "Rename `social` and `agreement`."
  - **New recommendation:** don't rename. Move each part out in the phase that touches it (P2.3 media, P5 agents), and drop both when empty (section 4.1).
- **For the founder's open questions,** each with a recommendation:
  - **Reclaiming dormant usernames:** recommended later, after launch, as a published policy (for example, no published page for a year and no sign-in). It needs the founder's word because it takes something from a person. Until then, one sign-in can block at most 224 names (edge case 52).
  - **A site page that needs a word someone already owns, after launch:** recommended to pick another word; taking a name back from a person is the founder's call, with notice to them.
- **The local database:** it wasn't reachable in these sessions (the Docker daemon isn't running). The review's two proved findings and their fixes were reproduced on a throwaway local PostgreSQL 16 instead (fact 20; section 6.4, `_place`). It was reachable for the timing in facts 24 to 26.
- **P1.2b's speed miss is ruled** (6.8; facts 24 to 26):
  - the builder changes `public_page` as 6.5's 15.4 says, adds test 16's read counts, and times as 6.8 says;
  - nothing else in either identity migration reads the same large value per row. `_live_has` and `publish` read the live snapshot once a call. `_snapshot`, `draft`, `_settings_ok`, the placement and link calls and every P1.2a call read only each row's own values, or inputs a call reads once.

## 14. Advisor

The advisor (Fable 5.2) wasn't available in this cloud session, for the first version or for this revision (no advisor tool was loaded), so it wasn't consulted and nothing changed because of it. The coordinator's own advisor moments, before committing to this design, cover it. The same holds for the ruling on P1.2b's speed miss (facts 24 to 26): no advisor tool was loaded in that session either.
