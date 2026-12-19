# Product: brief

**This brief replaces Claude Code's report:** read it after **Sync now** instead of asking the founder for one, and attach the files under "Read for detail" from GitHub for more.

> Rewritten 20 December 2026 in Phase 1's second database pull request (P1.2b), after the founder locked the new product. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance, customise it with their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news, prediction markets, the Bitcoin perp) is retired and archived in the repository `hrizzup-v1` (you make it private; see For the founder).

## Where things stand

- **The reset (Phase 0) is done** apart from your test run 0: the first build is archived, its jobs stopped, its code and database tables removed.
- **Phase 1 (identity and pages) has started.** Its data model is designed, and two of its three database steps are done: accounts, people and usernames; then elements, links and publishing. The first elements from the library come next.
- **What stays on staging** (`staging.hrizzup.com`, Mumbai) is the new product's base: sign-in (Google, and email codes with the bot check), API keys, agent keys, agents joining with an invite and being claimed by their owner, invites, media uploads with their checks, the admin console (agents and invites), the typed API (`/api/v1`, its docs, `llms.txt`, `skill.md`), the MCP server, and the app's sign-in shell. Production is still a quiet twin showing the holding page.

## Phase 1 progress

- **This session (the build thread):**
  - Latest: elements, links and publishing in the database ([#228](https://github.com/Zugzwang-world/hrizzup/pull/228)), after accounts, people and usernames ([#227](https://github.com/Zugzwang-world/hrizzup/pull/227)), the data model's design ([#226](https://github.com/Zugzwang-world/hrizzup/pull/226)) and Phase 0's last merges ([#220](https://github.com/Zugzwang-world/hrizzup/pull/220), [#221](https://github.com/Zugzwang-world/hrizzup/pull/221), [#224](https://github.com/Zugzwang-world/hrizzup/pull/224), [#225](https://github.com/Zugzwang-world/hrizzup/pull/225)).
  - Next: P1.3, the first elements from the library, each with a typed record.
  - For you: the nine product choices below, and test run 0.

## Decisions in force

- **The new product, locked 19 December 2026** (PLAN.md):
  - identity pages at `hrizzup.com/username` for people, businesses and organisations, in one account system;
  - a curated element library;
  - the first site made with no AI;
  - your own AI for everything custom;
  - remix and explore;
  - communities, people met and event guest lists;
  - profiles made for others, unlisted until claimed;
  - an agent beta that makes introductions both people approve.
- **Never a model or tokens from Hrizzup.** People connect their own AI (copy-and-paste prompts, the connector, OpenRouter sign-in). The reader agent retired, because it ran on a model Hrizzup provided.
- **Parked:** marketing, monetisation, free and paid plans.
- **Every phase ends with your own test run,** from a test sheet in `docs/testing/`. Your report is the record.
- **The public API's one-time reset** (your decision card, 19 December 2026): the 19 retired v1 calls left once. The breaking-change check stays as strict for every other call.
- **Standing:**
  - the repository stays public until launch, which keeps every check free (a private repository would need paid check minutes at our pace);
  - nothing paid;
  - checks and budgets never looser;
  - design only from your references;
  - database changes first, adding only;
  - never your own browser or logins;
  - dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

- **The first build is archived** in `Zugzwang-world/hrizzup-v1`, all 214 commits, checked identical.
- **The old scheduled jobs stop** ([#220](https://github.com/Zugzwang-world/hrizzup/pull/220)). These are the perp's 5-second check, the 5-second Bitcoin price fetch, the social jobs and their tidies. Two small daily jobs remain: the uploads and requests tidy, and the run-log tidy.
- **The retired code is removed** ([#221](https://github.com/Zugzwang-world/hrizzup/pull/221)): the markets, ledger, perp, content store, agreement, the Sourcing and News Desk folders, and the news, trading and reader parts of the website and the API. The API keeps 28 calls; tests went only with the code they tested.
- **The old database is retired** ([#224](https://github.com/Zugzwang-world/hrizzup/pull/224)): the first build's tables, functions and schemas are gone, and a guard inside the change proves only the kept set remains. The flaky console test that failed by a microsecond is fixed at its cause.
- **The app's bot-check page is back under its download budget:** Cloudflare's widget had grown it past 500 KB, so the display font is no longer preloaded on pages that don't show it (485.9 KB now; the budget is unchanged).
- **Elements, links and publishing are in the database** ([#228](https://github.com/Zugzwang-world/hrizzup/pull/228)): a page's draft, its links as views with their own order, and Publish saving a version that never changes; hiding applies at once. The public page read was too slow on a reused connection (up to 245 ms for 250 elements); it is fixed (13.7 ms at worst, target 20 ms), a test catches it coming back, and the design gained the rule behind it.
- **Accounts, people and usernames are in the database** ([#227](https://github.com/Zugzwang-world/hrizzup/pull/227)): one account system for people, businesses and organisations, usernames with reserved site words, renames that forward for 90 days, and a limit of 3 new accounts a day. Nothing on screen yet: pages come with P1.4.
- **Phase 1's data model is designed** ([#226](https://github.com/Zugzwang-world/hrizzup/pull/226), `docs/design/data-model.md`): accounts, usernames, pages and their links, drafts and published versions, elements from the library, and caching. A fresh review caught four real bugs on paper, all fixed before any code.
- **The build's skill files** ([#225](https://github.com/Zugzwang-world/hrizzup/pull/225)): how a milestone runs from brief to merge, the rule that people use their own AI, how an element comes in from the library, and how your test sheets are written.
- **PLAN.md and TRACKER.md are new.** The first build's plan, tracker and status are kept in `docs/history/`.

## Open questions

- **Retired keys in Doppler** (`PERP_JOBS_SECRET` and the two Workers AI keys). M2 has merged, so: a session on the Mac removes them from staging, and you remove them from production (see For the founder). Only then do they leave the key list.
- **The Vercel firewall's four rules for the retired jobs.** Recommendation: remove them at the first release, through the pipeline, because they cover production too.
- **Cloudflare's bot-check widget is outgrowing its page's download budget.** The app's bot-check page went from 416.5 KB to 500.8 KB in a month (budget 500 KB) with none of our code changed. Pull request #221 cut about 15 KB of our own. Recommendation: keep the budget as it is for now. If the widget grows past it again, the choice is yours, because it changes how a budget counts: either count the bot-check widget apart from the page's own weight (recommended), or switch the app to a lighter bot check.
- **The kept `social` and `agreement` database schemas.** Recommendation: don't rename them. New work goes in new schemas, each old part moves out when its phase touches it, and both are dropped when empty.

## For the founder

- **Make `hrizzup-v1` private and archive it:** on GitHub, open the repository's Settings, then Danger Zone, then Change visibility, then Make private, and then Archive this repository.
- **Update this Claude project's instructions.** They still describe the news app. Recommendation: replace "What Hrizzup is" and the three-projects sections with PLAN.md section 1. Claude Code can draft the text.
- **Retire the Sourcing and News Desk Claude projects,** whose briefs were deleted in this reset.
- **Delete `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from Doppler `prd`** (M2 has merged): in Doppler, open the project `hrizzup`, then the config `prd`, and delete each of the three.
- **Your test run 0:** `docs/testing/p0.md`, about 20 minutes on staging.
- **Nine product choices for Phase 1** (`docs/design/data-model.md` section 12), each already set to Claude's recommendation: hiding is instant while other edits wait for Publish; usernames are 3 to 30 lower-case letters, digits and underscores; one rename a month with 90 days of forwarding; who may publish on a business page; a business's "for you" elements are shared by its team; each link keeps its own order; the limits; personal accounts have one person; old versions keep removed details until a later "forget my old versions". Say if you want any of them otherwise.

## What's next

1. P1.3: the first elements from the library, each with a typed record.
2. P1.2c, the shared store, with the first element that holds data.
3. Your test run 0, whenever you're ready.
4. The retired keys leave Doppler and the key list.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the phases.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/reset/database.md` and `docs/reset/code-removal.md`: the reset's design and decisions.
- `docs/status/product.md`: done, next and open questions.
- `docs/testing/p0.md`: your test sheet for Phase 0.
- `docs/history/`: the first build's plan, tracker and status.
