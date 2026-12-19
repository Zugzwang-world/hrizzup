# Phase 1's data model (P1.1)

The expert's design note for TRACKER P1.1, written 19 December 2026 on `main` at `b0671ee`. It designs Hrizzup's accounts (a person, a business, an organisation) and who may run each one, usernames, pages, the elements on them, links, show and hide, publishing, the shared store for elements that hold data, and what the machine-readable forms may use. The builder writes P1.2's migrations and tests from it. Anything it doesn't settle goes back to the expert and is never guessed. Later phases attach where section 4.14 says, without rewriting what P1 builds.

PLAN.md wins any disagreement. Two places where this note reads PLAN.md and the coordinator's brief differently are named in section 13.

## 1. The decision

- **Two new schemas.**
  - `identity` holds the product's model: accounts, their people, usernames, pages, links, the elements on pages, and published versions.
  - `common` holds the shared building blocks the new product uses: version 7 IDs, the plain-text rules and request IDs. They are copied from the kept ones, so nothing new depends on `social` or `agreement`.
  - Both follow the house pattern: row-level security on, no policies, no table rights. Every read and write is a `security definer` function that answers `jsonb` and is granted to `hrizzup_app`.
- **One account system.**
  - An account is a person, a business or an organisation, fixed when it is made.
  - People reach an account only through `identity.account_members`, which holds a sign-in and a role: `owner`, `admin` or `editor`.
  - A personal account has exactly one member, its owner. A sign-in has at most one personal account. Constraints prove both.
- **One namespace for names.**
  - `identity.usernames` holds every name in use: current names, names held after a rename or a deletion, and names reserved for the site. Its primary key alone makes a name impossible to take twice.
  - A name is 3 to 30 lower-case ASCII letters, digits and underscores, with at least one letter.
  - After a rename, the old name forwards to the new one for 90 days; then anyone may take it.
- **One page per account; links are its views.**
  - The page owns the elements.
  - Each link is an address that shows its own chosen elements in its own order. `hrizzup.com/username` is the root link; `hrizzup.com/username/work` is another.
- **Draft rows, immutable published versions.**
  - Editors change rows. **Publish** freezes the public part of the draft into one `jsonb` snapshot (`identity.page_versions`) and points the page at it.
  - A visitor's page is one call: `identity.public_page(username, link)`.
  - Show and hide is a live switch that applies at once. Every other change waits for Publish.
  - A for-you element never enters a snapshot.
- **Elements by reference.**
  - An element on a page names its library element and its version (`audio/album-shelf-flip`, 1), and holds its owner's settings: `{"tokens": {...}, "slots": {...}}`.
  - The code's element records are the only definition of what each version takes. The server checks settings against that exact version before every write.
  - The database checks the envelope: names, sizes and safe CSS values.
- **Caches.**
  - Every cached copy of an identity address is tagged with its account and its name.
  - Every change visitors could see *deletes* those copies, so an old copy is never served again.
  - No page content goes into Redis.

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
   - the request-ID pattern: `social.requests` with `social._replay` and `social._remember` (`social.sql:366-378`, `906-934`);
   - `private.utc()` (moved there by the reset's M2);
   - `agreement.one_line` and `agreement.plain_text`, with `agreement.passes_code_checks` (`20261109115247_content_store.sql:117-149`). They refuse control, direction (`U+202A` to `U+202E`, `U+200E`, `U+200F`) and invisible characters, and accept emoji and right-to-left letters.
5. **The daily tidy:**
   - `private.tidy()` runs daily as the `daily-tidy` job (`20261219143000_stop_retired_jobs.sql:51-76`);
   - `daily_jobs.test.sql` (about lines 148 and 154) and `social_media.test.sql` (about line 614) assert its answer exactly.
6. **`function_references.test.sql` checks only the schemas named in its pattern** (line 25), so new schemas must be added to it.
7. **Uploads belong to agents:** `social.media.agent_id` is `not null` and upload keys are `social/<agent>/<media>` (`social.sql:454-496`; `20261118174000_social_media.sql`). A page can't use an upload until P2.3 attaches media to accounts.
8. **The element library's records** (`indie-kit/index.json`, 1,158 elements, generated 18 December 2026):
   - every `id` is `category/slug` in `[a-z0-9-]`, 52 characters at most;
   - `tokens` run from 0 to 23 per element (median 10), every name is `--ik-[a-z0-9-]+` and 21 characters at most;
   - `slots` are **free-text descriptions** ("the ALBUMS table in script.js (name, band, art class, four tracks)"), up to 17 per element, not typed fields;
   - there is **no version field**.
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
13. **The local Supabase database wasn't reachable from this session** (the Docker daemon isn't running), so the migrations are this note's record of the kept schema.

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

## 3. The model at a glance

| Table | One row is | Key links |
|---|---|---|
| `identity.accounts` | a person, a business or an organisation | `made_by` → `accounts` (P4) |
| `identity.account_members` | one sign-in's role on one account | → `auth.users` (cascade), → `accounts` (id, kind) |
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
| Read the draft and the versions; change elements, links, the theme and the layout; show and hide; publish | yes | yes | yes |
| Take the page offline (unpublish); change the display name and whether the account is listed | yes | yes | no |
| Add or remove editors and admins (P2.4) | yes | yes | no |
| Add or remove owners; change the username; delete the account | yes | no | no |
| Leave (P2.4) | yes, unless the last owner | yes | yes |

- **Every claimed account always has an owner.** A deferred constraint trigger checks this at commit (section 5.3).
- **Creating accounts:**
  - creating any account needs a confirmed email (`auth.users.email_confirmed_at`), as claiming an agent does;
  - a sign-in may own at most 10 business and organisation accounts (`settings.owned_accounts_max`);
  - it may create at most 3 accounts in 24 hours (`settings.accounts_per_day_max`);
  - calls are made only from a signed-in session, never with an API key (P3.2 widens this; section 4.14).

**Rejected alternatives:**
- **`accounts.person_user_id` for people and members only for businesses:** that gives two permission paths, and each check gets two branches.
- **A table per kind:** PLAN.md says one account system.
- **A changeable kind:** it would break "one personal account per sign-in" and the structured labels' meaning; a person who starts a business makes a business account.
- **Helpers on personal accounts in P1:** one human per personal identity (PLAN.md rule 6's spirit); P4's made-for profiles use the maker path instead (section 4.14).
- **A kind copy kept by a trigger:** triggers drift; the composite foreign key proves it.
- **Only owners and editors:** a café needs someone who manages staff without being able to delete the business.
- **Editors may not publish:** the café's staff must be able to publish today's specials. The founder may choose otherwise (section 12).

### 4.3 When the last owner goes

**Decision:**
- **The normal flows (P2.4's leave and remove, and a later "delete my sign-in" flow) refuse to leave a claimed account without an owner.** The last owner hands over first, or deletes the account.
- **The backstop, for a sign-in deleted outside our flows** (Supabase's dashboard, the auth admin API): an `after delete` trigger on `account_members`, `identity._member_gone()`, runs when an owner's row goes and no owner is left.
  1. **A personal account:** the account is deleted (section 5.5, `_delete_account`).
  2. **A business or organisation with other members:** the earliest-added admin becomes owner, or else the earliest-added editor.
  3. **No member left:** the account is deleted.
- **What deletion means:**
  - its names become held for 30 days with no forwarding;
  - its page, links, elements, placements, versions and entries go by cascade;
  - nothing of it stays readable.
- **The cached copies:** our own flows delete the cached copies at once. The backstop can't reach Vercel, so its copies age out within the edge life (one hour, section 4.12).

**Rejected alternatives:**
- **Freezing an ownerless account:** nobody could ever fix or delete it.
- **Always deleting a business when its last owner goes:** a café would lose its page because one person left.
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
- **Reserved words:**
  - **The exact list** lives once, in code (`product/packages/core/src/reserved-names.ts`), and the migration seeds the same words. It holds every top-level folder of `product/web/app` that fits the shape, plus the words in section 5.3.
  - **A pattern:** any name whose underscores are removed, with `0`, `1`, `3`, `4`, `5` and `7` read as `o`, `i`, `e`, `a`, `s` and `t`, matching `hriz+up`. This catches the brand and its look-alikes.
  - **Addresses that need no reserving:** those with a dot or a hyphen (`llms.txt`, `sign-in-test`) can never be usernames.
  - **Two guards** keep the list complete (section 10).
  - **Changing the list:** a new route's word is added by a migration first, in its own pull request, as every database change is, with `on conflict (name) do nothing`. Before launch that is all it takes, since staging holds no real people. After launch, a new top-level page uses a word that is already reserved (the list covers the planned ones); a new word that someone may already own goes to the founder first (section 13).
- **Renaming** (owners only):
  - at most once every 30 days (`rename_cooldown_days`);
  - the old name becomes `held` for 90 days (`rename_hold_days`) and its address answers a **temporary** redirect (307) to the same link under the new name;
  - during the hold the account may take the old name back at any time, which doesn't count against the 30 days and doesn't reset them;
  - when the hold ends (the daily tidy), the name is free for anyone.
- **Deleting an account:** its current and held names become `held` for 30 days with no account and no forwarding, then go free.
- **Squatting limits:**
  - one current name per account;
  - one personal account per sign-in;
  - 10 business and organisation accounts owned;
  - 3 new accounts a day;
  - one rename a month;
  - a held name blocks everyone else.

  Reclaiming dormant names is later and needs the founder (section 13).

**Rejected alternatives:**
- **Dots** (Instagram's): `name.txt` collides with file addresses like `llms.txt` and `robots.txt`.
- **Hyphens:** `john-doe` and `john_doe` would be two different people, which makes impersonation easy.
- **Accented or non-Latin letters:** look-alike spoofing (homographs). Display names carry any script instead.
- **`citext`:** an extension and its rules, where a lower-case-only shape is simpler and exact.
- **Names on `accounts` plus a separate holds table:** uniqueness across two tables needs advisory locks on every path.
- **Freeing an old name at once** (GitHub's): printed links and QR codes break, and someone else could catch the old name's visitors.
- **Holding old names forever:** hoarding.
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
- **Publish** (`identity.publish`, any role):
  - It is given the `draft_revision` the publisher last saw, and is refused (`HZI05`) if anyone changed the draft since. So nobody publishes a colleague's half-done edit unknowingly.
  - It builds the snapshot (section 6.4).
  - If the snapshot equals the live one, it answers `unchanged` and makes nothing.
  - Otherwise it writes `page_versions` number `n + 1` and points `pages.live_version_id` at it.
  - It keeps the newest 20 versions (`versions_kept`) and never deletes the live one.
- **Unpublish** (admin or owner) clears the live pointer. Publishing again restores it.
- **Versions are immutable:** a trigger refuses any update to one. They are the page's history, the source P2's "restore a version" reads, and what P3's remixes copy.

**Rejected alternatives:**
- **One `jsonb` document per page as the draft:** two editors collide on every save, there is no stable row for a guestbook's entries to hang on, and there are no foreign keys.
- **"Published" columns on each element row:** no history, the live page becomes a query over hundreds of rows, and keeping a link's live order consistent needs more of the same.
- **No draft at all (live editing):** a half-done edit goes live, and P2 needs drafts and publishing.
- **Version rows per element** (a CMS's per-document drafts): many more rows and joins, for granularity only show and hide needs, and show and hide gets it directly (section 4.8).
- **Real-time co-editing (operational transforms or CRDTs):** far beyond "two people edit one business page"; revisions give the same safety.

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
  - **Tokens:** at most 40. Each name is `--ik-[a-z0-9]+(-[a-z0-9]+)*`, at most 48 characters. Each value is a string of 1 to 200 characters that `identity._css_value_ok` passes (section 6.2).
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

### 4.8 Show, hide and remove

**Decision:**
- **Hidden** (`page_elements.shown = false`) is the daily switch. It applies to the live page **at once**, on every link, without Publish (founder's choice, section 12).
  - The snapshot keeps hidden public elements, and `public_page` leaves them out by reading the live switch.
  - A hidden element keeps its settings, its placements and its entries.
  - Hiding deletes the cached copies.
- **Removed** (`removed_at` set) is an edit, like any other, and goes live at the next Publish. Hiding first takes an element down at once.
  - A removed element keeps everything for 30 days (`removed_days`) and can be restored.
  - After that the daily tidy deletes it, with its placements and entries, **unless it is still in the live version**.
  - At most 250 removed elements per page (`removed_elements_max`). Removing beyond that deletes the oldest removed ones not in the live version.
- **Taking an element off one link** (`unplace_element`) is neither: it stays on the page and on its other links.
- **Scheduled windows** (shown from one time until another) are later, as an additive change (section 4.14).

**Rejected alternatives:**
- **Hide waits for Publish:** the daily switch would also publish every unrelated half-done edit, or need a second click. The founder may choose it (section 12).
- **Hidden elements left out of the snapshot:** showing one again would need its published settings, which would exist nowhere.
- **Removal deletes at once:** a mistaken removal would take a guestbook's entries while the live page still shows the guestbook.
- **Windows now:** every cached copy would need an end moment, for a feature PLAN.md doesn't name.

### 4.9 Links to other platforms

PLAN.md's "links" are views (section 4.5). Links *to other platforms* (Instagram, GitHub, a shop) are something else.

**Decision:**
- **Where they live:** they are slot values, not a table. An element record marks a slot as `link` (a plain link) or `profile_link` (this person elsewhere).
  - The server accepts only `https:`, `http:`, `mailto:` and `tel:` addresses, at most 2,048 characters, with no user name or password, and with a domain name as the host: no IP address, no `localhost`.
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
  - names its author: a signed-in visitor's personal account, or an anonymous visitor's typed name plus a keyed hash of their visitor cookie, never shown.
- **An optional `entry_key`** makes entries "one per key", for a visitor's vote or best score.
- **The owner's people** show, hide or delete entries.
- **Entries are read separately from the page,** from their own short-lived cached read, so a busy guestbook never makes the page itself change.
- **A for-you element's data is its own settings,** private by being for-you; it needs no store.

**Rejected alternatives:**
- **A table per data-holding element:** a migration for every element.
- **Entries inside the element's settings:** visitors' writes would fight the owner's edits and change the draft.
- **A key-value store in Redis:** Redis is never the only copy (blueprint, rule 4).

### 4.11 The machine-readable forms

**Decision:**
- **Built only from the public read:** the plain text, the structured labels inside the page, the `llms.txt` entry and the MCP read tools (P1.5) are all built from `identity.public_page` and `identity.directory`, the same answers the page is drawn from. Never from the draft, a snapshot or a table.
- **They never include:**
  - a for-you element or its data;
  - a hidden or removed element;
  - an unlisted link or account in any list (`llms.txt`, sitemaps, MCP search, the directory);
  - the members, their roles, sign-in IDs or emails;
  - drafts, version history or settings revisions;
  - visitors' entries or authors (unless a later decision adds entries as their own form, never with `visitor_key`).
- **An unlisted link or account** still has its own forms at its own address, each marked `noindex`.
- **Structured labels:**
  - `ProfilePage`, with `mainEntity` `Person` or `Organization`;
  - `name` from the display name;
  - `alternateName` from the username;
  - `identifier` from the account ID;
  - `sameAs` from the profile links;
  - `dateCreated` from the account and `dateModified` from the live version.
- **Addresses:** a form's address must never be a possible username or link slug. Use a dot suffix, which neither can have, or a reserved slug (section 6.3).

**Rejected alternatives:**
- **Building the forms from the snapshot:** the snapshot holds hidden elements.
- **Listing every page in `llms.txt`:** unbounded. The directory read pages through listed accounts instead.

### 4.12 Caching and invalidation

**Decision, layer by layer** (CLAUDE.md, "Performance and caching"):

| Layer | What it holds | What clears it |
|---|---|---|
| Device | Page HTML with `Cache-Control: public, max-age=0, must-revalidate`, so a browser always asks again. Element code and styles under versioned file names, kept a year. Members' answers (`draft`, for-you parts) are `private, no-store` | A new file name; the edge's answer |
| Edge (Vercel; ISR in P1.4) | Each identity address's rendered page, its forms and its 404, tagged `identity:acct:<account id>` (every address built from the account) and `identity:name:<username>` (every answer for that address, including 404s and redirects). Edge life at most one hour as a backstop | Deleted (never served stale) by the tags each write answers in `purge` (below) |
| Server data cache | Nothing in P1. If MCP reads ever need it, Vercel's Runtime Cache (`'use cache: remote'`) with the same tags, which the same purge clears (fact 16) | The same purge |
| Redis | Rate limits only (section 8, P1.4) | Each key's own expiry |
| Database | The source of truth: one call per page, by indexes (section 6.1) | — |

**The purge contract:**
- Every write call answers `"purge": {"account": "<uuid>" | null, "names": ["<username>", ...]}`.
- Whenever `account` is set, `names` also holds the account's current name, so a cached 404 for one of its addresses (a link just published, a page just put back online) clears too.
- The server deletes `identity:acct:<account>` and each `identity:name:<n>`: in a Server Action with `updateTag`, in a route with `revalidateTag(tag, { expire: 0 })` or `dangerouslyDeleteByTag` (facts 16 and 17).
- It awaits the purge and retries a failure twice, after 200 ms and 1 s (a `429` is the documented case).
- If the purge still fails, the call has still succeeded. The answer then tells the person the change may take up to an hour to show everywhere.

| Change | `purge.account` | `purge.names` |
|---|---|---|
| create an account | — | the new name (a cached 404) |
| rename | the account | old and new names |
| change the display name or whether the account is listed | the account | its current name |
| delete the account | the account | every name it had |
| publish (when not unchanged), unpublish | the account | its current name |
| show or hide an element that is in the live version | the account | its current name |
| any other draft change, any for-you change | — | — |

**Why delete, not invalidate:** Vercel recommends invalidating. But an owner who hides or removes something expects it gone, and an invalidated copy is served once more. ISR's request collapsing keeps a delete from sending a crowd to the database (fact 16).

**Edge lives belong to each environment** (fact 16):
- a change made on a preview doesn't clear staging's copies, and the other way round;
- staging and previews share the database, so a change shows on the other side within the hour.

**Rejected alternatives:**
- **Pages in Redis:** a third copy to clear on every change, for a read that is one indexed call and already sits behind the edge.
- **A revision number in every cache key:** every read would first need a database trip to learn it.
- **`invalidateByTag` (serve stale) for identity tags:** see "Why delete" above.
- **No edge life backstop:** a failed purge would leave a hidden element visible indefinitely.

### 4.13 Limits

All are data in `identity.settings`, changed only by migrations in P1, except the per-element sizes, which are `CHECK`s.

| Limit | Value | Why |
|---|---|---|
| Elements on a page (not removed; hidden and for-you count) | 250 | Above the founder's "a page with 200 elements" test (concept, section 4) |
| Removed elements kept per page | 250, each for 30 days | Restoring without unbounded rows |
| Links per page | 20 | A switcher stays readable |
| One element's settings | 32 KB as text | A full café menu fits |
| One page's published snapshot | 1 MB as text | About twice a full page (250 elements of about 2 KB each). The speed budget (fact 11) is met by P1.4 drawing below-the-screen elements later and measuring its test pages, never by raising this limit |
| A placement's layout / the page's layout | 2 KB / 4 KB | Layout words, not content |
| Tokens / slots per element | 40 / 60 | Library maximums are 23 and 17 (fact 8) |
| Versions kept per page | 20, plus the live one | History without unbounded storage |
| Display name / link title | 80 / 60 characters | Long business names fit |
| Owned business and organisation accounts per sign-in | 10 | Squatting |
| New accounts per sign-in per 24 hours | 3 | Squatting |
| Renames | one per 30 days; old name held 90 days | Section 4.4 |
| A deleted account's names | held 30 days | Section 4.4 |
| Entries per element (P1.2c) / entry body | 10,000 / 4 KB | Section 7 |

### 4.14 Where later phases attach

| Phase | What it adds | What P1 already holds for it |
|---|---|---|
| **P2.1, the builder** | Uses P1.2b's calls; a "restore version n" that turns a version into draft calls | Draft rows with revisions, immutable versions, `draft()`, `page_version()` |
| **P2.2, first site from recipes** | `identity.replace_draft(request_id, page_id, draft_revision, document)`, designed with P2.2: it replaces the public part of the draft in one call, and decides where for-you elements go | Calls that create elements, links and placements, which `replace_draft` composes |
| **P2.3, uploads** | `social.media` gains `account_id` (nullable, → `identity.accounts`), and `agent_id` becomes nullable with a check that exactly one owner is set; then the move to schema `media`. Also `page_elements.media_ids uuid[]` (the server lists the uploads an element's slots name; the database checks each is a ready upload of the same account). The snapshot gains a `media` map of each upload's public facts (key, size, placeholder, description); the renderer treats a missing map as empty. And `accounts.picture_media_id` | Stable account IDs; snapshots built in one place (`_snapshot`); a format number (`page_versions.format`) |
| **P2.4, several editors** | `identity.member_invites`, on the pattern of `social.invites` (email, code stored as a hash, expiry, used or revoked); `invite_member`, `accept_invite`, `set_member_role`, `remove_member`, `leave_account`, enforcing the roles table and section 4.3; and an `identity.account_events` log of who changed whom | `account_members` with roles, the owner check at commit, the last-owner trigger |
| **P3.2, the connector** | A key scope for page editing (`keys.api_keys.scope` widened, as `docs/reset/database.md` section 10 planned); `identity._session_user()` then accepts a key with that scope for page calls, and only that function changes | One function decides who is acting |
| **P3.4, custom elements** | `identity.custom_elements` (owner, versions, its code's storage key, its own record, review state); elements on pages refer to `custom/<id>`; P1's refusal of `custom/` lifts; the renderer sends them to the sealed frame | `element_key` accepts `custom/<uuid>` by shape; the settings envelope; kinds |
| **P3.5, remix** | `page_elements.remix_open boolean` and origin columns (`origin_account_id`, `origin_element_id`, `origin_version` number, `origin_root_element_id`, each without a foreign key, so an origin's deletion never breaks a remix), plus a copy of the origin's name for attribution; the snapshot gains `remix_open` and `origin`, which are optional keys | Immutable versions; remixes copy only from `public_page` (shown, public elements of a live version), never from a draft |
| **P4.1, communities** | The account's interests, recomputed at each Publish from the new version's public content | Publish is the one moment public content changes; `listed` keeps unlisted accounts out |
| **P4.2, people met and guest lists** | `people.*` tables; guests as unclaimed personal accounts (no member, `claimed_at` null, unlisted); QR codes carry an account ID or a claim code, never a username; `public_page` by account ID | Accounts may exist with no member and no username (the constraints allow both); every claimed-account rule exempts unclaimed ones |
| **P4.3, made-for profiles** | Making a profile for someone (`made_by` set, `claimed_at` null, `listed` false), claim codes on the agents' claim pattern (hash, expiry, the claimant's confirmed email must match), `_role()` granting the maker's members `editor` while unclaimed, and what happens when the claimant already has a personal account (recommended: offer to move the made-for page's elements into it). Tributes keep `tribute = true` and are labelled | `accounts.made_by`, `tribute`, `claimed_at`, `listed`, and the check that an unclaimed account is unlisted; `public_page` already answers `claimed`, `made_by` and `tribute` |
| **P4.4, the resume** | An export from `public_page`, or from the draft if the owner asks; its own decision | — |
| **P5, the agent** | `social.agents.account_id` (→ a claimed personal account), then the move to schema `agents`; the agent's private notes and tasks as owner-only tables; "who I am" built from the plain-text form | Stable account IDs, `claimed_at`, the plain-text form built only from public data |
| **Scheduled show and hide (later)** | `page_elements.show_from` and `show_until` (nullable); `public_page` filters by them and answers `next_change_at`; P1.4's edge life is capped at that moment | The switch is already live state, read at serve time |

## 5. The rules for P1.2a: accounts, people and names

### 5.1 The migration

- **The file:** `infra/supabase/migrations/<UTC now>_identity_accounts.sql`, with its name in `newest-migration.txt`, and a header comment in the house style saying what it adds and why.
- **One transaction:** the file is one implicit transaction. Nothing in it uses a transaction block.
- **Statement order:**
  1. `common` (5.2);
  2. schema `identity` and `identity.settings`;
  3. tables in this order: `accounts`, `account_members`, `usernames` (with its seed), `pages`, `links`;
  4. trigger functions and triggers;
  5. helpers;
  6. calls;
  7. the tidy (5.6);
  8. rights (5.7).
- **Functions:**
  - every function has `set search_path = ''` and names every object by schema;
  - in PL/pgSQL, a variable never shares a column's name: qualify arguments as `<function>.<argument>`, as the house does;
  - every `create function` is followed by a `comment on function` in plain words.

### 5.2 `common`

1. `create schema common;`, then a comment ("Shared building blocks of the new product: IDs, plain-text rules, request IDs. Reached only through the functions that use them."), then `revoke all on schema common from public;`.
2. **`common.uuid7()`:** `social._uuid7()`'s definition byte for byte (`social.sql:38-52`), renamed.
3. **`common.passes_code_checks(value text)`:** `agreement.passes_code_checks`' definition byte for byte, renamed.
4. **`common.one_line` and `common.plain_text`:** `agreement.one_line` and `agreement.plain_text` byte for byte, each constraint keeping its name, with `common.passes_code_checks` in place of `agreement.passes_code_checks`, and their comments.
5. **`common.requests`:** as `social.requests` (`social.sql:366-378`), except:
   - `call` is checked with `'^[a-z_]{1,30}\.[a-z_]{1,40}$'`, a schema then a call, like `identity.publish`;
   - the age index is named `requests_by_age`.
6. **`common._replay(actor uuid, request_id uuid, call text, params jsonb) returns jsonb` and `common._remember(...) returns void`:** `social._replay` and `social._remember` byte for byte on `common.requests`. The only difference is that a different input under a used ID raises `'This request ID was already used for a different request'` with errcode `HZC01`.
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
| `created_by` | `uuid` (the sign-in that made it: a record with no foreign key) |
| `renamed_at` | `timestamptz` (the last rename that counted against the cooldown) |

Constraints:
- `accounts_id_kind unique (id, kind)`;
- `accounts_unclaimed_unlisted check (claimed_at is not null or not listed)`;
- `accounts_not_own_maker check (made_by is distinct from id)`;
- `accounts_claimed_after_made check (claimed_at is null or claimed_at >= created_at)`;
- `accounts_renamed_after_made check (renamed_at is null or renamed_at >= created_at)`.

Indexes:
- `accounts_by_creator (created_by, created_at) where created_by is not null`;
- `accounts_by_maker (made_by) where made_by is not null`;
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

Triggers:
1. `account_members_guard`, `before update`: only `role` may change (23514, `account_members_fixed_fields`).
2. `account_members_gone`, `after delete for each row`, runs `identity._member_gone()`, which is `security definer`, never granted, and does this in order:
   1. It locks the account with `select ... for no key update`, and returns if the account is gone (a cascade from its deletion) or the deleted row wasn't an owner.
   2. It returns if another owner remains, or `claimed_at` is null.
   3. It picks the heir: members ordered by admin first, then `added_at`, then `user_id`.
   4. If there is one, it makes the heir `owner`; otherwise it runs `identity._delete_account(id)`.
3. `account_members_have_an_owner` and `accounts_have_an_owner`: constraint triggers, `deferrable initially deferred`, `after update or delete` on `account_members` and `after insert or update of claimed_at` on `accounts` (so P4's claim is checked too).
   - Each raises 23514 (constraint `accounts_have_an_owner`) when the affected account exists, `claimed_at is not null`, and no member is `owner`.
   - Use one function per table, or read the account's ID through `to_jsonb(new)`, so neither reads a field its row doesn't have.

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
- `usernames_held_by_account (account_id) where state = 'held'`;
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
- `public_revision integer not null default 0 check (public_revision >= 0)`: raised by every change visitors can see; the ETag;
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
4. **`identity._lock_account(account uuid) returns identity.accounts`:** `for no key update`; raises `no_data_found` (P0002) `'No such account'`.
5. **Names:**
   - `identity._normal_name(value text) returns text` (immutable): `lower(btrim(value))`;
   - `identity._name_shape_ok(value text) returns boolean` (immutable): exactly `usernames_shape`'s expression, null-safe (null is false);
   - `identity._name_reserved(value text) returns boolean` (immutable): `pg_catalog.translate(pg_catalog.replace(value, '_', ''), '013457', 'oieast') ~ 'hriz+up'`.
6. **`identity._current_name(account uuid) returns text`** (stable).
7. **`identity._account_view(a identity.accounts) returns jsonb`** (stable): `{"id", "kind", "username" (current or null), "display_name", "listed", "claimed": claimed_at is not null, "tribute", "made_by": null | {"username", "display_name"}, "created_at": private.utc(created_at)}`.
8. **`identity._delete_account(account uuid) returns jsonb`.** In order:
   1. It collects the account's names.
   2. `update identity.usernames set state = 'held', account_id = null, held_until = greatest(coalesce(held_until, now), now + deleted_name_hold_days days) where account_id = account`, where `now` is one clock reading.
   3. `delete from identity.accounts where id = account`.
   4. It answers `{"account_id", "names": [...]}`.

### 5.5 Calls (granted to `hrizzup_app`; `security definer`; answer `jsonb`)

Each write call:
- takes `request_id uuid` first;
- locks first: the account row, or an advisory lock for creation;
- replays (`common._replay(who, request_id, 'identity.<call>', params)`, where `params` never holds what the server makes afresh);
- validates in the order given, raising the first failure;
- writes;
- remembers (`common._remember`);
- answers.

Times are `private.utc(...)`. A unique violation is never raised bare: it is caught by its constraint name and mapped to its code.

1. **`identity.username_available(username text)`** (stable; anyone, signed in or not). It answers `{"username": normalised, "available": bool, "reason": null | "shape" | "reserved" | "taken"}`:
   - `shape` when `_name_shape_ok` fails;
   - `reserved` for a `reserved` row or `_name_reserved`;
   - `taken` for a `current` or `held` row.
2. **`identity.create_account(request_id uuid, kind text, username text, display_name text)`:**
   1. `who := _session_user()`.
   2. `pg_advisory_xact_lock(hashtextextended('identity:accounts:' || who, 0))`.
   3. Replay.
   4. `auth.users.email_confirmed_at` for `who`: no row is 42501; null is `HZI04`.
   5. `kind` in the three, else 22023.
   6. `display_name` must cast to `common.one_line` and be at most 80 characters, else 22023 `'A display name is one line of at most 80 characters'`. Catch the cast's 23514 and re-raise it as this.
   7. The name, normalised: shape else 22023 `'A username is 3 to 30 letters, digits and underscores, with a letter, and no underscore at either end or twice in a row'`; `_name_reserved` gives `HZI01`, detail `reserved`.
   8. Limits:
      - a person who already has a personal account gets `HZI03`, detail `person_account`;
      - a business or organisation when `who` owns `owned_accounts_max` of them gets `HZI03`, `owned_accounts`;
      - `accounts_per_day_max` accounts with `created_by = who` in the last 24 hours gets `HZI03`, `per_day`, with the seconds until one frees up in the hint.
   9. One clock reading `t`. Insert the account (`claimed_at = t`, `created_at = t`, `created_by = who`), the member (`owner`), the name (`current`, `since = t`), the page, and the root link (slug null, position 0).
      - A unique violation on `usernames_pkey` gives `HZI01`, with detail `reserved` when that row is `reserved`, else `taken`.
      - A violation on `account_members_one_person_account` gives `HZI03`, `person_account`.
   10. Remember.
   11. Answer `{"account": view, "role": "owner", "page": {"id"}, "root_link": {"id"}, "purge": {"account": null, "names": [name]}}`.
3. **`identity.update_account(request_id uuid, account_id uuid, changes jsonb)`** (owner or admin):
   1. Lock the account, require `admin`, replay.
   2. `changes` must be an object with one or more keys of `display_name` (as in 2.6) and `listed` (boolean; true on an unclaimed account is refused 22023), else 22023.
   3. Update, and raise the page's `public_revision`.
   4. Answer `{"account": view, "purge": {"account": id, "names": [current name]}}`.
4. **`identity.rename_account(request_id uuid, account_id uuid, username text)`** (owner):
   1. Lock the account, require `owner`, replay. Normalise and shape-check as in 2.7.
   2. If the name is the account's current name, answer `{"account": view, "unchanged": true, "purge": {"account": null, "names": []}}`.
   3. `mine :=` a `held` row of this name with this `account_id`.
   4. If not `mine`:
      - `_name_reserved` gives `HZI01` `reserved`;
      - if `renamed_at > now - rename_cooldown_days`, raise `HZI02` with the seconds left in the hint.
   5. The old current row becomes `held`, `held_until = now + rename_hold_days`. Then:
      - if `mine`, that row becomes `current` (`held_until` null, `since = now`);
      - otherwise insert it as `current`. A unique violation gives `HZI01` (`reserved` or `taken`, as in 2.9).
   6. If not `mine`, set `renamed_at = now`. Raise `public_revision`.
   7. Answer `{"account": view, "old": old, "new": new, "held_until", "purge": {"account": id, "names": [old, new]}}`.
5. **`identity.delete_account(request_id uuid, account_id uuid)`** (owner): lock, require `owner`, replay, `_delete_account`, remember. Answer `{"deleted": {"account_id"}, "purge": {"account": id, "names": [...]}}`.
6. **`identity.my_accounts()`** (stable; signed in). Answers `{"accounts": [{"account": view, "role", "page": {"id"}}]}`, the personal account first, then by display name.

**Refusals:**

| Code | When | Detail or hint |
|---|---|---|
| `HZI01` | The username isn't available | detail `taken` or `reserved` |
| `HZI02` | Renamed too recently | hint: seconds left |
| `HZI03` | An account limit | detail `person_account`, `owned_accounts` or `per_day` (hint: seconds) |
| `HZI04` | Confirm your email first | — |
| `HZI05` | Changed by someone else since you looked | detail: the current revision |
| `HZI06` | A page limit | detail `elements`, `removed`, `links`, `element_too_big` or `page_too_big` |
| `HZI07` | The root link can't be removed, renamed, retitled, moved or unlisted | — |
| `HZI08` | That link slug isn't available on this page | detail `taken` or `reserved` |
| `HZI09` | The last owner can't leave or step down (P2.4) | — |
| `HZI10` | This element can't be used that way | detail `removed`, `custom_later` or `not_with_visitors` |
| `HZI11` | This element's entries are full (P1.2c) | — |
| `HZI12` | That entry key belongs to someone else (P1.2c) | — |
| `HZC01` | Request ID reused for a different request | — |
| `42501` | Not signed in, signed with a key, or not allowed | — |
| `P0002` | No such account, page, element or link | — |
| `22023` | An input breaks its rule; the message says the rule | — |

### 5.6 The daily tidy

1. **`identity._tidy() returns jsonb`** (not `security definer`; owner only). It deletes `identity.usernames` rows with `state = 'held' and held_until < clock_timestamp()` and answers `{"names_released": n}`. P1.2b redefines it (6.6).
2. **`private.tidy()`:** redefine it with `create or replace`, copying `20261219143000_stop_retired_jobs.sql:51-67` byte for byte. Change only the `return` to `jsonb_build_object('requests', requests_gone, 'media_expired', media_expired, 'common', common._tidy(), 'identity', identity._tidy())`, and say so in its comment. `create or replace` keeps its owner and rights. The `daily-tidy` job is unchanged.
3. **Tests that assert `private.tidy()`'s answer:**
   - `daily_jobs.test.sql` and `social_media.test.sql` compare `answer - array['common', 'identity']` with their exact objects as today;
   - and they assert `answer ?& array['common', 'identity']`.

   Every assertion about their own keys stays exact; the new keys are asserted exactly in `identity_tidy.test.sql`. This is not a loosening: each test keeps all its own checks, and the two new keys gain their own.

### 5.7 Rights

```sql
revoke all on all tables in schema identity, common from public, anon, authenticated, service_role, hrizzup_app;
revoke all on all functions in schema identity, common from public, anon, authenticated, service_role, hrizzup_app;
grant usage on schema identity to hrizzup_app;   -- never on common
grant execute on function identity.username_available(text), identity.create_account(uuid, text, text, text),
  identity.update_account(uuid, uuid, jsonb), identity.rename_account(uuid, uuid, text),
  identity.delete_account(uuid, uuid), identity.my_accounts() to hrizzup_app;
```

## 6. The rules for P1.2b: elements, links and publishing

### 6.1 The migration and its indexes

- **The file:** `<UTC now>_identity_pages.sql`, after P1.2a's, in the same style.
- **Statement order:**
  1. the settings columns;
  2. shape helpers (6.2), which the tables' checks use;
  3. `reserved_slugs` and its seed;
  4. `page_elements`, `placements`, `page_versions`;
  5. the new columns of `pages` and its foreign key to its live version;
  6. the remaining helpers (6.4);
  7. calls (6.5);
  8. the tidy (6.6);
  9. rights (6.7).

**`identity.settings` gains:**

| Column | Default | Check |
|---|---|---|
| `elements_per_page_max` | 250 | 1 to 1,000 |
| `removed_elements_max` | 250 | 0 to 1,000 |
| `removed_days` | 30 | 1 to 365 |
| `links_per_page_max` | 20 | 1 to 100 |
| `page_bytes_max` | 1,048,576 | 65,536 to 8,388,608 |
| `versions_kept` | 20 | 2 to 1,000 |

Each is `integer not null`.

**Every read and sort, and its index:**

| Read | Index |
|---|---|
| A name → its row | `usernames_pkey` |
| An account's current or held names | `usernames_one_current`, `usernames_held_by_account` |
| Holds ending (tidy) | `usernames_hold_ending` |
| My accounts | `account_members_by_user` |
| An account's members, its owners, its heir | `account_members_pkey` (`account_id` first) |
| Accounts created by a sign-in today | `accounts_by_creator` |
| Profiles a maker made (P4), and `made_by`'s `set null` | `accounts_by_maker` |
| The directory, newest first | `accounts_directory`, then `pages_one_per_account` |
| An account's page | `pages_one_per_account` |
| A page's live version / a version's page | `pages_live_version` (unique, below) / `page_versions_id_page` |
| A link by slug | `links_one_slug` |
| A link's placements in order | `placements_order` (`link_id`, `position`) |
| An element's placements (cascade, moves) | `placements_by_element` |
| A page's elements, removed ones, hidden ones | `page_elements_on_page`, `page_elements_removed`, `page_elements_hidden` |
| Removed elements past their days (tidy) | `page_elements_removed_age` |
| Every use of an element version (upgrades) | `page_elements_by_element` |
| A page's versions, newest first | `page_versions_number` (`page_id`, `number`) |
| Requests by age (tidy) | `requests_by_age` |

### 6.2 Shape helpers (immutable; never granted)

1. **`identity._css_value_ok(v text) returns boolean`:** all of these hold:
   - `v` is not null;
   - `char_length(v)` is 1 to 200;
   - `v ~ '^[A-Za-z0-9 #%.,()+*/"''-]*$'`;
   - `v !~ '/\*|\*/|//'`;
   - `v !~* '(^|[^a-z0-9-])(-[a-z]+-)?(url|image|image-set|cross-fade|element|paint|src|expression)[[:space:]]*\('`.

   No `;`, `{`, `}`, `<`, `>`, `\`, `@`, `:` or `!` can appear, so a value can't leave its declaration, import anything or fetch anything.
2. **`identity._settings_ok(s jsonb) returns boolean` (SQL):** true when all of these hold:
   - `s` is an object whose keys are exactly `slots` and `tokens`;
   - both are objects;
   - there are at most 40 tokens and 60 slots;
   - every token name matches `'^--ik-[a-z0-9]+(-[a-z0-9]+)*$'` and is at most 48 characters;
   - every token value is a JSON string passing `_css_value_ok`;
   - every slot name matches `'^[a-z][a-z0-9_]{0,39}$'`;
   - `octet_length(s::text) <= 32768`.
3. **`identity._layout_ok(l jsonb, max integer) returns boolean`:** `jsonb_typeof(l) = 'object' and octet_length(l::text) <= max`.
4. **`identity._element_key_ok(k text) returns boolean`:** `k ~ '^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$' and char_length(k) <= 100`.
5. **`identity._slug_ok(s text) returns boolean`:** exactly `links_slug_shape`'s expression, null-safe.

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
| `removed_at` | `timestamptz`, `check (removed_at is null or removed_at >= created_at)` |

Constraints and indexes:
- `page_elements_id_page unique (id, page_id)`;
- `page_elements_on_page (page_id, created_at) where removed_at is null`;
- `page_elements_removed (page_id, removed_at) where removed_at is not null`;
- `page_elements_removed_age (removed_at) where removed_at is not null`;
- `page_elements_hidden (page_id) where not shown`;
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
| `published_revision` | `integer` |
| `published_at`, `first_published_at` | `timestamptz` |

Constraints:
- `pages_theme_pair check ((theme_element is null) = (theme_version is null))`;
- `pages_live_together check ((live_version_id is null) = (published_at is null) and (live_version_id is null) = (published_revision is null))`;
- `pages_first_publish check (live_version_id is null or first_published_at is not null)`;
- `pages_live_version foreign key (live_version_id, id) references identity.page_versions (id, page_id)` (no action);
- `pages_by_live_version unique (live_version_id) where live_version_id is not null`.

### 6.4 Helpers

1. **`identity._lock_page(page uuid, who uuid, least text) returns identity.pages`:**
   - `select ... for no key update`, or `P0002` `'No such page'`;
   - then `_require(account, who, least)`.

   Lock order everywhere: the account (only account calls), then the page, then element or link rows. Every draft write takes the page lock, so writes to one page run one at a time and a publish sees a whole draft.
2. **`identity._bump_draft(page uuid, who uuid)`:** `draft_revision + 1`, `draft_changed_at = now`, `draft_changed_by = who`. It is called exactly when a change can alter what Publish produces:
   - any change to a `for_visitors` or `with_visitors` element, or to its placements;
   - any change from or to such a kind;
   - any link change;
   - any theme or layout change.

   It is never called for a for-you element's settings or placements, or for `set_shown`.
3. **`identity._live_has(page identity.pages, element uuid) returns boolean`:** true when `page.live_version_id` is set and its snapshot's `elements` has the key `element::text`.
4. **`identity._place(link uuid, element uuid, before uuid, layout jsonb)`:**
   1. Delete the element's placement on `link` if it exists, keeping its layout when `layout` is null.
   2. `p :=` the position of `before` on `link` (`P0002` `'That element isn''t on this link'` when absent), or the count of placements when `before` is null.
   3. `update ... set position = position + 1 where link_id = link and position >= p`.
   4. Insert at `p`.
   5. Renumber the link densely: `row_number() over (order by position) - 1`, updating only rows that differ.

   The deferrable unique constraint makes steps 3 and 5 safe within one statement each (fact 15).
5. **`identity._element_view(e)`:** `{"id", "element", "version", "kind", "settings", "shown", "revision", "changed_at", "removed_at"}`.
6. **`identity._snapshot(page uuid) returns jsonb`** (stable). Exactly:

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

Each follows 5.5's order: who, lock, replay, validate, write, remember, answer. Every page call answers `"page": {"draft_revision"}` beside its own answer.

**Reads:**

1. **`identity.draft(page_id uuid)`** (stable; any role). Answers:
   - `{"page": {"id", "account_id", "theme", "layout", "settings_revision", "draft_revision", "published_revision", "live_version" (number or null), "published_at"}`;
   - `"elements": [views of every element, removed ones included, oldest first]`;
   - `"links": [{"id", "slug", "title", "listed", "position", "placements": [{"element", "position", "layout"}]}]`;
   - `"limits": {"elements": elements_per_page_max, "links": links_per_page_max, "page_bytes": page_bytes_max}}`.
2. **`identity.page_versions(page_id uuid, before_number integer, size integer)`** (stable; any role):
   - `size` is 1 to 50, default 20;
   - newest first;
   - answers `{"versions": [{"number", "published_at", "live", "draft_revision"}], "next": number | null}`.
3. **`identity.page_version(page_id uuid, number integer)`** (stable; any role): `{"version": {"number", "published_at", "format"}, "snapshot": {...}}`, or `P0002`.

**The page:**

4. **`identity.update_page(request_id uuid, page_id uuid, settings_revision integer, changes jsonb)`** (any role):
   1. `changes` holds one or more of:
      - `theme`: null, or `{"element", "version", "settings"}` checked as in 6.5.5;
      - `layout`: an object passing `_layout_ok(_, 4096)`.
   2. A stale `settings_revision` gives `HZI05`.
   3. Update, `settings_revision + 1`, `_bump_draft`.

**Elements:**

5. **`identity.add_element(request_id uuid, page_id uuid, element text, version integer, kind text, settings jsonb, link_id uuid, before_element_id uuid)`** (any role):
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
   5. Answer `{"element": view, "placement": {"link_id", "position"}}`.
6. **`identity.update_element(request_id uuid, element_id uuid, revision integer, changes jsonb)`** (any role):
   1. Lock the page, then the element row (`for update`).
   2. A removed element gives `HZI10` `removed`.
   3. A stale `revision` gives `HZI05` with detail the current revision.
   4. `changes` holds one or more of `settings`, `version` and `kind`, each checked as in 5 (so a change to `with_visitors` is refused until P1.2c).
   5. Update, `revision + 1`, `changed_at`, `changed_by`. Bump if the old or the new kind isn't `for_you`.
7. **`identity.remove_element(request_id uuid, element_id uuid)`** (any role):
   1. An element already removed answers as it is.
   2. Set `removed_at`, and bump unless `for_you`.
   3. Then, while the page has more than `removed_elements_max` removed elements, delete the oldest removed one for which `_live_has` is false.
8. **`identity.restore_element(request_id uuid, element_id uuid)`** (any role):
   - an element not removed answers as it is;
   - otherwise the element limit is checked as in 5.2 (`HZI06` `elements`), `removed_at` is cleared, and the draft is bumped unless the element is `for_you`.
9. **`identity.set_shown(request_id uuid, element_id uuid, shown boolean)`** (any role; removed elements too, so a removed element still live can be hidden at once):
   1. Update only when the value changes.
   2. When it changed and `_live_has`, raise `public_revision` and answer purge `{"account": id, "names": [current name]}`; otherwise `{"account": null, "names": []}`.
   3. Never `_bump_draft`.

**Links:**

10. **`identity.add_link(request_id uuid, page_id uuid, slug text, title text, listed boolean)`** (any role):
    1. The slug is normalised like a name. `_slug_ok` false gives 22023; a reserved slug gives `HZI08` `reserved`.
    2. `links_per_page_max` reached gives `HZI06` `links`.
    3. The title is one line of at most 60 characters, or null. `listed` defaults to true.
    4. The position is the largest plus 1.
    5. `links_one_slug` gives `HZI08` `taken`. Bump.
11. **`identity.update_link(request_id uuid, link_id uuid, changes jsonb)`** (any role):
    1. `changes` holds one or more of:
       - `slug`, `title` and `listed`, checked as in 10;
       - `before_link_id` (uuid or null), which moves the link before another non-root link, or to the end.
    2. On the root link, any of these gives `HZI07`.
    3. Renumber the links densely from 1, keeping the root at 0. Bump.
12. **`identity.remove_link(request_id uuid, link_id uuid)`** (any role): the root gives `HZI07`. Delete (its placements go with it), renumber, bump.

**Placements:**

13. **`identity.place_element(request_id uuid, link_id uuid, element_id uuid, before_element_id uuid)`** (any role):
    - the link and the element must share a page, else `P0002`;
    - a removed element gives `HZI10` `removed`;
    - `before = element` answers as it is;
    - otherwise `_place`, and bump unless `for_you`;
    - answer `{"link_id", "placements": [element ids in order]}`.
14. **`identity.unplace_element(request_id uuid, link_id uuid, element_id uuid)`** (any role): delete, renumber, bump unless `for_you`.
15. **`identity.set_placement_layout(request_id uuid, link_id uuid, element_id uuid, layout jsonb)`** (any role): `_layout_ok(layout, 2048)` else 22023. Update, bump unless `for_you`.

**Publishing:**

16. **`identity.publish(request_id uuid, page_id uuid, draft_revision integer)`** (any role):
    1. A null revision gives 22023. A revision that isn't the page's gives `HZI05` with detail the current one.
    2. `s := _snapshot(page)`. If `octet_length(s::text) > page_bytes_max`, raise `HZI06` `page_too_big`, with the size in the hint.
    3. If the live version's snapshot `= s`, answer `{"version": {"number", "published_at"}, "unchanged": true, "purge": {"account": null, "names": []}}`.
    4. Otherwise, with one clock reading `t`:
       - insert the version (`number` = the page's largest plus 1, `draft_revision`, `published_at = t`, `published_by = who`);
       - set `live_version_id`, `published_revision`, `published_at = t`, `first_published_at = coalesce(first_published_at, t)`, and `public_revision + 1`;
       - delete the page's versions with `number <= new_number - versions_kept` that aren't the new one.
    5. Answer `{"version": {...}, "unchanged": false, "purge": {"account": id, "names": [current name]}}`.
17. **`identity.unpublish(request_id uuid, page_id uuid)`** (owner or admin):
    - a page that isn't live answers as it is;
    - otherwise clear the live columns, raise `public_revision`, and purge the account and its current name.

**Public reads (anyone, signed in or not, with or without a key):**

18. **`identity.public_page(username text, link text)`** (stable), in this order:
    1. **Normalise:** the name is normalised; the link is lower-cased and trimmed, and empty means null (the root). A name that fails its shape answers `{"found": false, "reason": "no_name"}`, and a link that fails its shape answers `{"found": false, "reason": "no_link"}`, neither reading a table.
    2. **The name's row:**
       - none, `reserved`, or `held` with no account: `{"found": false, "reason": "no_name"}`;
       - `held` with an account: `{"found": false, "redirect": {"username": <its current name>, "link": slug}}`, or `no_name` if it has no current name.
    3. **The page:** no live version gives `{"found": false, "reason": "unpublished"}`.
    4. **The link:** the snapshot's link whose slug `is not distinct from` the requested one, or `{"found": false, "reason": "no_link"}`.
    5. **Hidden elements:** `hidden := array(select id from identity.page_elements where page_id = p.id and not shown)`.
    6. **The answer:**
       - `{"found": true, "account": _account_view(a)`, with the current username;
       - `"page": snapshot.page`;
       - `"link": {"slug", "title", "listed"}`;
       - `"links": [{"slug", "title"} for each listed link in order]`;
       - `"elements": [{"id", "element", "version", "kind", "settings", "layout"} for each of the link's placements, in order, whose element isn't in hidden]`;
       - `"version": {"number", "published_at"}`, `"public_revision"}`.
19. **`identity.directory(after_account uuid, size integer)`** (stable):
    - `size` is 1 to 100, default 50;
    - it lists accounts with `listed` and `claimed_at is not null` that have a live page, newest account first, after the cursor;
    - answers `{"accounts": [{"username", "display_name", "kind", "published_at"}], "next": uuid | null}`.

### 6.6 The tidy

Redefine `identity._tidy()` by copying P1.2a's body. Add the purge of removed elements: delete elements whose `removed_at` is older than `removed_days` and that aren't in their page's live version (`not` `_live_has`, written set-wise in one `delete ... using`). Answer `{"names_released": n, "elements_purged": m}`.

### 6.7 Rights

As in 5.7, for the new functions. Grant execute to `hrizzup_app` on the 19 calls of 6.5: `draft`, `page_versions`, `page_version`, `update_page`, `add_element`, `update_element`, `remove_element`, `restore_element`, `set_shown`, `add_link`, `update_link`, `remove_link`, `place_element`, `unplace_element`, `set_placement_layout`, `publish`, `unpublish`, `public_page` and `directory`. That makes 25 calls in `identity`.

### 6.8 Before opening

- **Run the checks:** `infra/slots/slot db test` passes, and so does `pnpm check`.
- **Record timings in the pull request,** on the slot's database with a page of 250 elements, each about 2 KB, on 3 links: `public_page`, `draft`, `publish` and `place_element`, from `explain (analyze, buffers)`.
- **Targets:** under 20 ms for `public_page` and `place_element`, under 50 ms for `draft`, and under 300 ms for `publish`. A page of 20 elements should be well under a millisecond or two for each read. A miss goes back to the expert; it never loosens a limit.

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
| `entry_key` | `text`, `check (entry_key ~ '^[A-Za-z0-9_-]{1,64}$')` |
| `body` | `jsonb not null`, `check (jsonb_typeof(body) = 'object' and octet_length(body::text) <= 4096)` |
| `state` | `text not null default 'shown'`, `check (state in ('shown', 'waiting', 'hidden'))` |
| `created_at`, `changed_at` | `timestamptz not null default clock_timestamp()` |

   Constraints:
   - `element_entries_element foreign key (element_id, page_id) references identity.page_elements (id, page_id) on delete cascade`;
   - `element_entries_author check ((author_account_id is null) = (author_name is not null) and (author_account_id is not null or visitor_key is not null))`;
   - `element_entries_one_per_key unique (element_id, entry_key)`.

   Indexes:
   - `element_entries_shown (element_id, id desc) where state = 'shown'`;
   - `element_entries_waiting (element_id, id desc) where state = 'waiting'`;
   - `element_entries_by_author (author_account_id) where author_account_id is not null`.
3. **`identity.add_entry(request_id uuid, element_id uuid, body jsonb, author_name text, visitor_key bytea, entry_key text, state text)`** (anyone):
   1. Lock the element row. Replay, with actor `auth.uid()`, or the element's ID when nobody is signed in.
   2. The element must be live (`_live_has`), shown, not removed and `with_visitors`, else `HZI10` `not_with_visitors`.
   3. A signed-in visitor writes as their personal account, with `author_name` null; anyone else needs `author_name` and `visitor_key`, else 22023.
   4. `state` is `shown` or `waiting`; the server decides it from the element's record and settings.
   5. Entries not hidden `>= entries_per_element_max` gives `HZI11`.
   6. With an `entry_key`: an existing entry with that key is replaced only when written by the same account or the same `visitor_key`, else `HZI12`.
   7. Answer `{"entry": {"id", "author", "body", "created_at", "state"}, "purge": {"entries": element_id}}`.
4. **`identity.entries(element_id uuid, before_id uuid, size integer)`** (stable; anyone):
   - `size` is 1 to 100, default 30;
   - shown entries of a live, shown element, newest first;
   - `author` is `{"username", "display_name"}` or `{"name"}`;
   - never `visitor_key`;
   - otherwise `{"entries": [], "next": null}`.
5. **`identity.moderate_entry(request_id uuid, entry_id uuid, action text)`** (any role on the page's account): `action` is `show`, `hide` or `delete`.
6. **`identity.delete_own_entry(request_id uuid, entry_id uuid, visitor_key bytea)`:** its signed-in author, or the same `visitor_key`.
7. **Caching:**
   - the entries read is a GET with `Vercel-CDN-Cache-Control: max-age=10, stale-while-revalidate=60`, tagged `identity:entries:<element id>`;
   - a new entry *invalidates* that tag (seconds of delay are fine);
   - `moderate_entry` and `delete_own_entry` *delete* it;
   - the page's own tags are never touched by entries.
8. **Rate limits:**
   - Redis `<env>:rate:identity-entry:<visitor ID>` at 10 a minute, where the visitor ID is the house's keyed hash of the visitor's address (`product/web/lib/social/limits.ts`, keyed by the existing visitor-limits key), so clearing cookies doesn't reset it and no key holds an address; and `<env>:rate:identity-entry-element:<element id>` at 120 a minute; each with its window's expiry;
   - Cloudflare Turnstile on anonymous entries, as sign-in uses it.
9. **Entries never appear** in a snapshot, `public_page`, the text form, the structured labels or the MCP page read.

## 8. What P1.3, P1.4 and P1.5 must do with this model

### P1.3, elements in the repository

- **Each element taken in gets a typed record in code.** The indie kit's `slots` are prose, so this is P1.3's real work (fact 8). The record holds:
  - its `key` (the indie kit's `id`) and `version` (1 to start);
  - its allowed `kinds` and default kind;
  - each token: type (colour, length, time, number, font stack from the system stacks the kit allows, or a keyword with its options), default and label;
  - each slot: name, kind (`text` with a maximum, `long_text`, `number`, `boolean`, `choice`, `date`, `link`, `profile_link`, `list` of a shape with a maximum count, `group`), default and label;
  - for `with_visitors`, its `data` contract (the entry shape, one per visitor or not, moderation before or after);
  - which slots carry its words for the plain-text form;
  - its source links and the indie kit's commit.
- **One validator in shared code** checks settings against the exact `(key, version)`. It refuses unknown names, wrong types and over-limit values, and checks link addresses as section 4.9 says. It is at least as strict as `_settings_ok`, so the database's check never fires for a value it passed.
- **No version is removed before launch.**

### P1.4, pages at `hrizzup.com/username`

- **Drawing a page:**
  - draw only from `identity.public_page`;
  - an element whose `(key, version)` isn't in the code is skipped for visitors and shown as a placeholder to its people, never an error page;
  - a page with no shown element draws the account's name alone.
- **Tagging, purging and edge life:** tag as section 4.12 says, purge by each answer's `purge` (with retries), and give every copy an edge life of at most an hour. The tags must reach the page's ISR output (for example through Next's `cacheTag` or `unstable_cache`'s tags), and P1.4 proves on its preview, with a test, that a publish and a hide each clear the page at once.
- **Answers that aren't a page:**
  - `redirect` answers 307;
  - `no_name`, `no_link` and `unpublished` answer 404 pages, cached at the edge for 60 seconds and tagged with the name;
  - an address in capitals answers 308 to its lower-case form (a fixed rule, never a name's state).
- **`noindex`:** an unlisted account, an unlisted link and an unclaimed profile are marked `noindex`.
- **The members' view:** the members' for-you elements and their own unpublished state come from `draft()` in a separate `private, no-store` request after the page loads; nothing of it goes into the page's HTML or any shared cache.
- **Rate limits** (Upstash, `@upstash/ratelimit`, sliding windows, keys with IDs only, each expiring with its window):
  - `<env>:rate:identity-write:<user id>` at 120 a minute;
  - `<env>:rate:identity-publish:<account id>` at 10 a minute;
  - `<env>:rate:identity-name-check:<user id, or the house's visitor ID from product/web/lib/social/limits.ts>` at 30 a minute.
- **The guard for new addresses:** add `product/web/app/[username]/...` sub-routes only with a matching word in `reserved-slugs.ts`, and land its migration first.

### P1.5, the machine-readable identity

Build each form only from `public_page` and `directory`, under section 4.11's exclusions and address rule. Each response carries the same tags as the page.

## 9. Edge cases

| # | Case | What must happen |
|---|---|---|
| 1 | `"  Alice "` is claimed | Normalised to `alice` |
| 2 | `ab`, `a__b`, `_ab`, `ab_`, `123`, `ab.c`, `ab-c`, `äbc` | 22023 with the rule in words |
| 3 | A site address, a trust word, `hrizzup_fan`, `hr1zzup` | `HZI01` `reserved` |
| 4 | Two people claim one name at the same moment | One succeeds; the other gets `HZI01` `taken` |
| 5 | A second rename within 30 days | `HZI02`, with seconds left |
| 6 | Taking back one's own held old name | Allowed at any time; the names swap; the cooldown is untouched |
| 7 | Someone else claims a held name | `HZI01` `taken` |
| 8 | A visit to a held name | 307 to the same link under the current name |
| 9 | A visit to a name after its hold ended | 404 until someone claims it; the claim's purge clears the cached 404 |
| 10 | An account is deleted | Its names are held 30 days with no forwarding; all its copies are deleted at once |
| 11 | A sign-in is deleted in Supabase's dashboard | Section 4.3's backstop: promote or delete; copies age out within an hour |
| 12 | The deleted sign-in's token is still valid | Every write gets 42501 (no membership); `create_account` gets 42501 (no `auth.users` row) |
| 13 | A second personal account | `HZI03` `person_account` |
| 14 | The 4th account in 24 hours, or the 11th owned business | `HZI03` `per_day` (with seconds) or `owned_accounts` |
| 15 | An email that isn't confirmed | `HZI04` |
| 16 | Emoji, right-to-left text or a 300-character name as a display name | Emoji and right-to-left text are accepted; over 80 characters, or a direction-override character, gets 22023 |
| 17 | The 251st element | `HZI06` `elements` |
| 18 | Settings of 32,769 bytes | `HZI06` `element_too_big` |
| 19 | A token value with `url(`, `image-set(`, `;`, `}`, `<`, `\`, `/*` or `//` | 22023 |
| 20 | Two editors change the same element | The second gets `HZI05` with the current revision; nothing is overwritten |
| 21 | Two editors move different elements on one link | Both apply in turn; positions stay 0 to n-1 with no gaps or repeats |
| 22 | A publish after someone else's change | `HZI05`; the builder shows what changed and asks again |
| 23 | Publishing an unchanged draft | `unchanged: true`; no new version; no purge |
| 24 | Hiding a live element | Gone from the page at the next request (the copies are deleted) |
| 25 | Removing a live element | Live until the next Publish; hiding takes it down at once |
| 26 | Restoring within 30 days | Back with its settings, placements and entries |
| 27 | A removed element still in the live version after 30 days | Kept until it leaves the live version |
| 28 | Removing, renaming or unlisting the root link | `HZI07` |
| 29 | A link slug that is reserved or already used | `HZI08` `reserved` or `taken` |
| 30 | Everything hidden | `found: true` with no elements; the renderer draws the name alone |
| 31 | An unpublished page | `found: false`, `unpublished`; a 404 that says it isn't published yet |
| 32 | An unlisted account or link | Readable at its address, `noindex`, absent from every list |
| 33 | `public_page('../x')`, `'%00'` or 300 characters | `found: false`, `no_name`, with no table read |
| 34 | A request ID reused with other input | `HZC01` |
| 35 | A retry after success | The same answer; nothing is done twice |
| 36 | `custom/...` in P1 | `HZI10` `custom_later` |
| 37 | Deleting a live version, directly | Refused by `pages_live_version` |
| 38 | Changing any version, directly | Refused by `page_versions_guard` |
| 39 | Deleting an account directly while it still has names | Refused by the foreign key; only `_delete_account` deletes |
| 40 | A placement linking two pages, directly | Refused by the composite foreign keys |
| 41 | A for-you element placed on a link | Never in a snapshot or the public read; changing it never raises `draft_revision` |
| 42 | `delete_account` and `publish` at the same moment | Publish waits on the page lock, then finds no page (`P0002`) |
| 43 | The tidy and a restore at day 30 | Whichever commits first wins; a restore after the purge gets `P0002` |
| 44 | A purge that fails three times | The change still stands; the person is told it may take up to an hour |
| 45 | A deadlock between `auth.users`' deletion and `delete_account` | Postgres ends one; the server's transaction is retried (fact 2); the dashboard's deletion can simply be repeated |
| 46 | A publish on a preview | Clears only the preview's copies; staging shows it within the hour |
| 47 | A sign-in that creates and deletes accounts, or renames, to block names | Bounded per confirmed email: 3 new accounts a day, each deleted account's names held 30 days, and at most 3 held old names per account from renames; reclaiming and abuse handling come later (section 13) |
| 48 | An element in the live version is changed to for-you | It stays public, with its published settings, until the next Publish; anything typed into it after the change never reaches visitors, because the page draws the snapshot; hiding takes it down at once |
| 49 | A tribute's maker deletes their account (P4) | The tribute stays, labelled, with `made_by` null |
| 50 | A new site page's word is already someone's username | Before launch, the migration's `on conflict (name) do nothing` leaves staging's test account as it is. After launch, never without the founder (section 13) |

## 10. Tests that must exist

All pgTAP files go in `infra/supabase/tests/` in the house style:
- `begin; ... rollback;`;
- calls run through `pg_temp.as_app(account, api_key, query)` and `pg_temp.fails(...)`, as `social_join.test.sql` does;
- sign-ins are inserted into `auth.users` with `email_confirmed_at`;
- a deferred check is proved with `set constraints all immediate`.

### P1.2a

1. **`common_blocks.test.sql`:**
   - `common.one_line` and `common.plain_text` have the same constraints as `agreement`'s, by name, with `pg_get_constraintdef` text equal once the schema names are swapped;
   - `common.passes_code_checks` and `agreement.passes_code_checks` have equal `prosrc`, and so do `common.uuid7` and `social._uuid7`;
   - 1,000 `common.uuid7()` are distinct, version 7, and ordered by their first 48 bits across milliseconds;
   - `common._replay` and `common._remember`: the same input answers the stored result, and another input gives `HZC01`.
2. **`identity_grants.test.sql`,** properties, not lists (as `social_grants.test.sql`):
   - every `identity` function not starting with `_` is executable by `hrizzup_app`, and no helper is;
   - the call count is exactly 6, which becomes 25 in P1.2b and 29 in P1.2c;
   - `anon`, `authenticated` and `service_role` can't use schema `identity` or `common`, or run anything in them;
   - nothing in either schema is open to everyone;
   - every call is `security definer` with `search_path=""`, takes only built-in types (`text`, `uuid`, `jsonb`, `integer`, `boolean`, `bytea`) and answers `jsonb`;
   - no role has any right on any table of either schema;
   - `private.unprotected_tables()` is empty.
3. **`identity_accounts.test.sql`:**
   - **Creating each kind:** the answer's shape; one owner member; a current name; a page; a root link (slug null, position 0, listed); `claimed_at = created_at`.
   - **Refusals:**
     - a second personal account gives `HZI03` `person_account`;
     - with `owned_accounts_max` lowered to 2 in the test, a third business gives `owned_accounts`;
     - the 4th in a day gives `per_day`, with a hint over 0;
     - an email that isn't confirmed gives `HZI04`;
     - nobody signed in, or a key, gives 42501;
     - a bad kind gives 22023.
   - **Display names:**
     - accepted: `Zoë 🌸`, Arabic and Hebrew names, 80 characters;
     - refused (22023): 81 characters, `U+202E`, a trailing space, a line break.
   - **Fixed fields:** changing `kind` directly is refused (`accounts_fixed_fields`).
   - **The checks** that an unclaimed account is unlisted and that an account isn't its own maker each refuse a direct insert. Deleting a maker's account sets `made_by` null on what it made, and a tribute stays a tribute.
   - **`update_account`:** an admin may; an editor and a stranger get 42501; an unknown key in `changes`, or a non-boolean `listed`, gets 22023. (Refusing `listed: true` on an unclaimed account is unreachable until P4 gives makers a role; P4's tests prove it.)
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
     - taking back the held name within the cooldown succeeds, swaps the names and leaves `renamed_at` unchanged;
     - renaming to the current name answers `unchanged`;
     - a held name gives another account `HZI01` `taken`.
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
     - owner, admin and editor: the admin becomes owner;
     - owner and two editors: the earliest editor becomes owner;
     - the owner alone: the account is deleted;
     - two owners: the other stays, and nobody is promoted.
   - **The deferred owner check:** demoting the only owner directly, then `set constraints all immediate`, gives 23514 `accounts_have_an_owner`. An unclaimed account with no member passes.
6. **`identity_delete.test.sql`:**
   - the owner deletes: the account, members, page and links are gone;
   - every name is held 30 days, with `account_id` null;
   - the answer's purge lists every name;
   - an admin gets 42501;
   - a replay after deletion gives the same answer;
   - a direct `delete from identity.accounts` with names attached is refused.
7. **`identity_tidy.test.sql`:**
   - `common._tidy()` and `identity._tidy()` do exactly their work, a request 31 days old and a hold past its end, and leave a request 29 days old and a hold still running;
   - their answers are exact, and a second run gives zeros;
   - only their owner may run them, and neither is `security definer`.

   `daily_jobs.test.sql` and `social_media.test.sql` change only as 5.6 says.
8. **`function_references.test.sql`:** its pattern gains `identity|common`, and it still passes.
9. **Vitest, `infra/supabase/tests/identity/reserved_names.test.ts`:** the fresh database's `reserved` rows equal `reserved-names.ts`' words exactly (and, from P1.2b, `identity.reserved_slugs` equals `reserved-slugs.ts`).
   - `@hrizzup/core` exports the lists from its index, and `@hrizzup/database` (`infra/supabase/package.json`) gains `"@hrizzup/core": "workspace:*"` as a dev dependency so the test imports them.
   - Add `$TURBO_ROOT$/product/packages/core/src/reserved-names.ts` (and P1.2b's `reserved-slugs.ts`) to the `test:db` task's `inputs` in the root `turbo.json`, beside `$TURBO_ROOT$/infra/slots/slots.py`, so changing a list runs this test.
10. **Vitest unit tests (Quick checks):**
    - `product/packages/core/src/reserved-names.test.ts`: each list is sorted, has no repeats, and every word fits its shape (a username's, or a link slug's);
    - `product/web/lib/reserved-routes.test.ts`: every top-level folder of `product/web/app` that fits the username shape is in `reserved-names.ts`, leaving out route groups `(x)`, private folders `_x` and dynamic folders `[x]`; from P1.4, every folder under `app/[username]/` that fits the slug shape is in `reserved-slugs.ts`. It lives in the website so a new folder there re-runs it.
11. **Vitest, `infra/supabase/tests/identity/races.test.ts`,** with two connections of its own, cleaning up the sign-ins and accounts it makes:
    - two `create_account`s with one name at the same moment: exactly one succeeds, and the other gets `HZI01`;
    - five parallel creates by one sign-in with `accounts_per_day_max` at 3: exactly 3 succeed.

### P1.2b

12. **`identity_elements.test.sql`:**
    - **`add_element`:**
      - it lands at the end of the root link, before a given element, or on a given link;
      - a link of another page gives `P0002`;
      - key shapes are checked, and `custom/x` gives `HZI10`;
      - versions 0 and 10000 give 22023; an unknown kind gives 22023.
    - **The envelope:**
      - refused: a missing `slots`, an extra key, 41 tokens, 61 slots, a bad token or slot name, a 201-character value, a non-string value;
      - each unsafe value of case 19 is refused;
      - accepted: `rgb(1 2 3 / 50%)`, `"Comic Sans MS", cursive`, `clamp(1rem, 2vw, 3rem)`, `var(--ik-accent)`, `linear-gradient(90deg, #fff 0%, #000 100%)`, `0.3s`, `-2px`;
      - 32,768 bytes is accepted, and 32,769 gives `HZI06` `element_too_big`.
    - **The element limit,** lowered to 3: `HZI06` `elements`.
    - **`update_element`:**
      - a matching revision gives `revision + 1`;
      - a stale one gives `HZI05` with the current revision;
      - a removed element gives `HZI10`;
      - for-you changes leave `draft_revision` alone, and public changes raise it.
    - **Removing and restoring:** remove and restore work; restoring over the limit gives `HZI06`; the removed cap deletes the oldest non-live removed elements and keeps a live one.
    - **`set_shown`:** it never changes `draft_revision`; it purges the account only for a live element.
13. **`identity_links.test.sql`:**
    - slug shapes are checked; reserved and taken slugs give `HZI08`; the 21st link gives `HZI06`;
    - every root change gives `HZI07`; a second root by a direct insert is refused (`links_one_slug`);
    - reordering keeps the root at 0 and the others dense from 1;
    - `remove_link` takes its placements.
14. **`identity_placements.test.sql`:**
    - adding, moving before, moving to the end and taking off a link leave positions dense, from 0, with no repeats, after every step;
    - one element on two links with different positions and layouts;
    - a direct placement across pages is refused;
    - placing a removed element gives `HZI10`;
    - a 2,049-byte layout or an array gives 22023.
15. **`identity_publish.test.sql`:**
    - **The snapshot** equals section 6.4's shape exactly for a fixture of every kind, shown and hidden, removed, placed and unplaced, on two links.
    - **Revisions and repeats:** a stale `draft_revision` gives `HZI05`; an unchanged draft answers `unchanged` with no new row.
    - **Pruning:** with `versions_kept` at 3, five publishes leave three versions, the live one included.
    - **The size limit,** lowered: `HZI06` `page_too_big`.
    - **Direct changes:** updating a version is refused, and deleting the live version is refused.
    - **Roles:** an editor may publish; `unpublish` gives an editor 42501, and an admin may.
    - **After unpublishing:** `public_page` answers `unpublished`, and publishing again works.
16. **`identity_public_read.test.sql`:**
    - **The answer's shape and order:**
      - elements follow the link's order;
      - hidden elements are absent, and back after `set_shown(true)` with no publish;
      - a removed element still live is present until the next publish;
      - `links` lists only listed links;
      - an unlisted link answers `listed: false`;
      - an unlisted account answers.
    - **Each `found: false` reason, and the redirect:**
      - the redirect carries the link's slug;
      - a held name of a deleted account answers `no_name`;
      - junk input answers `no_name`.
    - **Who may call:** nobody signed in, and a key, may call `public_page` and `directory`.
    - **Members-only reads:** `draft`, `page_versions` and `page_version` give a stranger 42501, and an editor gets everything, removed elements included.
    - **`directory`:** only listed, claimed and live accounts, newest first; the cursor pages through; the size is capped at 100.
17. **`identity_privacy.test.sql`:** for one page holding a for-you element, a hidden element, a removed element and a shown one, on two links:
    - the for-you element's ID appears in no version's snapshot;
    - the hidden and for-you IDs appear nowhere in `public_page`'s text for any link;
    - no answer of `public_page` or `directory` holds any member's sign-in ID.
18. **`identity_indexes.test.sql`:** `has_index` for every index named in sections 5.3, 6.1 and 6.3.
19. **`identity_tidy.test.sql`** gains:
    - a removed element older than 30 days and not live is purged with its placements;
    - a live one and a newer one stay;
    - the answer is exact.
20. **`races.test.ts`** gains:
    - 20 parallel `place_element` calls on one link: positions end dense and unique;
    - `publish` racing `update_element`: the version holds the update, or the publish gets `HZI05`, never half of it;
    - two `set_shown` calls: the last to commit wins.

### P1.2c

21. **`identity_entries.test.sql`:**
    - **Adding:** anonymous and signed-in entries are added; a non-live, hidden, removed or `for_visitors` element gives `HZI10`; the author rules give 22023.
    - **The body:** an array is refused; 4,097 bytes is refused.
    - **Entry keys:** the same `entry_key` from the same visitor replaces the entry, and from another visitor gives `HZI12`.
    - **The cap,** lowered: `HZI11`.
    - **Moderation:** an editor may moderate, and a stranger gets 42501.
    - **`delete_own_entry`:** by account and by `visitor_key`.
    - **Reading:** `entries` pages newest first and never shows `visitor_key`.
    - **Deletion:** deleting the element or the page, or the author's account, removes their entries.
    - **Where entries never appear:** an entry's text appears in no snapshot and no `public_page` answer.
    - **The call count** becomes 29.

## 11. How P1.2 splits into pull requests

| Order | Pull request | Size | Holds | Merges when |
|---|---|---|---|---|
| 1 | **P1.2a, "Accounts, people and names"** | `[risky]` | Section 5: `common`, the accounts, members, names, the page and its root link, six calls, the tidy, `reserved-names.ts` with its two guards, and tests 1 to 11 | Its checks pass after the AI review. Nothing calls it yet |
| 2 | **P1.2b, "Elements, links and publishing"** | `[risky]` | Section 6: the elements, placements, versions, the rest of `pages`, 19 calls, `reserved-slugs.ts`, and tests 12 to 20 | After P1.2a, rebased on `main` with its migration renamed after P1.2a's. P1.4's code follows it |
| 3 | **P1.2c, "The shared store"** | `[risky]` | Section 7 and test 21 | Before the first element that holds data is used on a page |

- **Each only adds.** The only existing objects it changes are `private.tidy()`, by redefinition, and two tests' comparisons (5.6), both in P1.2a. Neither changes what staging does today.
- **The checks:** each touches only the database and code that has no screen yet, so the Screen, Speed and App journeys checks pass with a record (CLAUDE.md, "Checks sized to the change"). The Database check, Quick checks and the Secret check run in full.
- **The tracker:** P1.2 moves to done with P1.2b's merge, or with P1.2c's if P1.3 needs it in Phase 1.

## 12. For the founder

Each is already set to the recommendation; say if you want otherwise.

1. **Hiding and showing an element takes effect at once; other edits wait for Publish.** Recommended: hiding is the daily switch, and it shouldn't also publish half-done edits.
2. **Usernames are 3 to 30 lower-case letters, digits and underscores, with at least one letter.** Recommended: no dots, hyphens or accents, which stops look-alike names and clashes with the site's own files.
3. **A username can change once a month; the old address forwards for 90 days, then anyone may take it. A deleted account's name is blocked for 30 days.** Recommended: printed links and QR codes keep working, without anyone hoarding names.
4. **Everyone who runs a business page may publish; only owners and admins can take it offline or manage its people; only owners can rename or delete it.** Recommended: staff can post today's specials without being able to delete the business.
5. **A "for you" element on a business page is shared by everyone who runs it.** Recommended: a team's to-do list is the common case; private things belong on a personal page.
6. **Each link (a view such as "work") keeps its own order.** Recommended: a view can put what matters to its audience first; the builder can still offer "same order as my main page".
7. **Limits:** 250 elements a page, 20 links, 10 business or organisation accounts per person, and 3 new accounts a day. Recommended: above your 200-element test, and enough to stop squatting; each is one line to change.
8. **If a business's last owner disappears outside the normal steps, its longest-serving admin (or else editor) takes over; with nobody left, the page is deleted.** Recommended: a café shouldn't lose its page because one person left.
9. **Personal accounts are run by one person only, for now.** Recommended: one human per personal identity; helping someone else is P4's made-for profiles.
10. **Scheduled show and hide (from one time until another) comes later.** Recommended: nothing in the plan needs it yet, and it fits in without a rebuild.

## 13. For the coordinator and the open questions

- **"Links" means two things.**
  - PLAN.md 3.1 defines links as views of the identity, each at its own address. The brief asked about "links to other platforms".
  - This note designs both: views as `identity.links` (section 4.5), and links to other platforms as typed slots (section 4.9).
  - Nothing contradicts PLAN.md.
- **P1.3 has more to do than copying.** The indie kit's slots are prose, not fields (fact 8), so each element taken in needs a typed record (section 8). P1.4 can't check settings without them.
- **Pictures:** none on a P1 page, since uploads belong to agents until P2.3 attaches them to accounts (section 4.14). If the founder's P1 test pages need a photo, P2.3's database change can move ahead of P1.4.
- **Open question to close in the Product brief:**
  - **Old:** "Rename `social` and `agreement`."
  - **New recommendation:** don't rename. Move each part out in the phase that touches it (P2.3 media, P5 agents), and drop both when empty (section 4.1).
- **For the founder's open questions,** each with a recommendation:
  - **Reclaiming dormant usernames:** recommended later, after launch, as a published policy (for example, no published page for a year and no sign-in). It needs the founder's word because it takes something from a person. Until then, how many names one person can block is bounded (edge case 47).
  - **A site page that needs a word someone already owns, after launch:** recommended to pick another word; taking a name back from a person is the founder's call, with notice to them.
  - **Personal data in old versions:** a person who removes their phone number and republishes still has it in up to 19 older versions. Recommended: P2's builder offers "forget my old versions", which deletes every version but the live one.
- **The local database:** it wasn't reachable in this session (the Docker daemon isn't running), so nothing here was read from it.

## 14. Advisor

The advisor (Fable 5.2) isn't available in this cloud session, so it wasn't consulted and nothing changed because of it. The coordinator's own advisor moment, before committing to this design, covers it.
