# Product: brief

**This brief replaces Claude Code's report:** read it after **Sync now** instead of asking the founder for one, and attach the files under "Read for detail" from GitHub for more.

> Rewritten 20 December 2026 in P1.4a's pull request (identity's write calls and the sample pages), after the founder locked the new product. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance, customise it with their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news, prediction markets, the Bitcoin perp) is retired and archived in the repository `hrizzup-v1` (you make it private; see For the founder).

## Where things stand

- **The reset (Phase 0) is done** apart from your test run 0: the first build is archived, its jobs stopped, its code and database tables removed.
- **Phase 1 (identity and pages) has started.** Its data model is designed; accounts, usernames, elements, links and publishing are in the database; the first eight library elements draw safely, checked at every width in both browser engines; and public pages at `hrizzup.com/username` are designed. Their first half (the calls that write a page, and three made-up sample pages that staging makes for itself) is in review; the pages themselves come next.
- **What stays on staging** (`staging.hrizzup.com`, Mumbai) is the new product's base: sign-in, API and agent keys, agents joining and being claimed, invites, media uploads, the admin console, the typed API (`/api/v1`, `llms.txt`, `skill.md`), the MCP server, and the app's sign-in shell. Production is still a quiet twin showing the holding page.

## Phase 1 progress

- **This session (the build thread):**
  - Latest merged: the first eight elements on screen ([#230](https://github.com/Zugzwang-world/hrizzup/pull/230)). In review: P1.4a, the write calls and the sample pages ([#231](https://github.com/Zugzwang-world/hrizzup/pull/231)).
  - Next: P1.4b, the pages at `hrizzup.com/username` themselves, once P1.4a's sample pages are on staging.
  - For you: the page frame for the design chat, the nine product choices below, and test run 0.

## Decisions in force

- **The new product, locked 19 December 2026** (PLAN.md): identity pages for people, businesses and organisations in one account system; a curated element library; the first site made with no AI; your own AI for everything custom; remix and explore; communities and event guest lists; profiles made for others, unlisted until claimed; an agent beta that makes introductions both people approve.
- **Never a model or tokens from Hrizzup.** People connect their own AI (copy-and-paste prompts, the connector, OpenRouter sign-in). The reader agent retired, because it ran on a model Hrizzup provided.
- **Parked:** marketing, monetisation, free and paid plans.
- **Every phase ends with your own test run,** from a test sheet in `docs/testing/`. Your report is the record.
- **The public API's one-time reset** (your decision card, 19 December 2026): the 19 retired v1 calls left once. The breaking-change check stays as strict for every other call.
- **Standing:** the repository stays public until launch (it keeps every check free); nothing paid; checks and budgets never looser; design only from your references; database changes first, adding only; never your own browser or logins; dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

- **The reset (Phase 0)** ([#220](https://github.com/Zugzwang-world/hrizzup/pull/220), [#221](https://github.com/Zugzwang-world/hrizzup/pull/221), [#224](https://github.com/Zugzwang-world/hrizzup/pull/224)): the first build archived, its jobs stopped, its code and database removed; the API keeps 28 calls.
- **Public pages are designed** (`docs/design/pages.md`, reviewed: 3 blocking and 19 should-fix findings fixed on paper): each page is a ready-made copy at the edge, cleared the moment its owner publishes or hides something; unknown addresses keep the fast "Page not found"; the pages stay dark on production until launch; and the frame around the elements is a plain placeholder until you give the design chat your references.
- **The calls that write a page, and three sample pages** ([#231](https://github.com/Zugzwang-world/hrizzup/pull/231), in review): five signed-in calls (make an account, rename it, add an element, show or hide it, publish), never usable with a key or by an AI tool yet; and made-up pages that staging builds for itself after each merge: `pim` (a person, all eight elements), `roundabout_radio` (a business with a "Repairs" view) and an unlisted 250-element page the speed check measures, since that is the largest page anyone can publish.
- **The first eight library elements are in the code** ([#229](https://github.com/Zugzwang-world/hrizzup/pull/229), design `docs/design/elements.md`): an about-me card, a blog list, a lace divider, three link boxes, a contact row and a moon phase, each with a typed record of what a person can change and one checker that agrees with the database. Each now draws safely on its own hidden test page ([#230](https://github.com/Zugzwang-world/hrizzup/pull/230)), matching the library's own page and checked at every width. Safari's engine caught the about-me card's photo leaving its box; the library fixed it and a new refresh tool took it in.
- **The identity database** ([#226](https://github.com/Zugzwang-world/hrizzup/pull/226) design, [#227](https://github.com/Zugzwang-world/hrizzup/pull/227), [#228](https://github.com/Zugzwang-world/hrizzup/pull/228)): people, businesses and organisations in one account system; usernames with 90-day forwarding; a page's draft, its links as views, and Publish saving a version that never changes; hiding applies at once; the public read at 13.7 ms at worst against a 20 ms target.
- **The build's skill files** ([#225](https://github.com/Zugzwang-world/hrizzup/pull/225)).

## Open questions

- **Members' own view of their page** (their for-you elements and unpublished state) moves from P1.4 to the builder (P2.1), where members first edit. Recommendation: yes (pages.md, open question 3).
- **Retired keys in Doppler** (`PERP_JOBS_SECRET` and the two Workers AI keys). M2 has merged, so: a session on the Mac removes them from staging, and you remove them from production (see For the founder). Only then do they leave the key list.
- **The Vercel firewall's four rules for the retired jobs.** Recommendation: remove them at the first release, through the pipeline, because they cover production too.
- **Cloudflare's bot-check widget is near its page's download budget** (about 486 KB of 500, after #221 cut 15 KB of ours). Recommendation: keep the budget; if the widget outgrows it again, count the widget apart from the page's own weight (your call, since it changes how a budget counts).
- **The kept `social` and `agreement` schemas.** Recommendation: don't rename them; each old part moves out when its phase touches it.
- **19 open Dependabot alerts on `main`** (2 critical), all in the lockfile, most likely build and test tools rather than anything the site serves. Recommendation: one small pull request bumps them during Phase 1 (hygiene, can be cut).

## For the founder

- **The page frame, for the design chat.** Once P1.4a merges, staging shows the sample pages at `/pim` and `/roundabout_radio`, made-up content in a deliberately plain frame (browser defaults, placeholder spacing). Recommendation: bring your references for the frame (column width, spacing, how narrow elements line up, the name heading, the list of views, a Hrizzup mark or none, dark mode) to the design chat. Nothing in P1.4 waits for it.
- **Make `hrizzup-v1` private and archive it** (GitHub still shows it public on 20 December): on GitHub, open the repository's Settings, then Danger Zone, then Change visibility, then Make private, and then Archive this repository.
- **Update this Claude project's instructions.** They still describe the news app. Recommendation: replace "What Hrizzup is" and the three-projects sections with PLAN.md section 1. Claude Code can draft the text.
- **Retire the Sourcing and News Desk Claude projects,** whose briefs were deleted in this reset.
- **Delete `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from Doppler `prd`** (M2 has merged): in Doppler, open the project `hrizzup`, then the config `prd`, and delete each of the three.
- **Your test run 0:** `docs/testing/p0.md`, about 20 minutes on staging.
- **Nine product choices for Phase 1** (`docs/design/data-model.md` section 12), each already set to Claude's recommendation (hiding is instant while other edits wait for Publish; usernames; monthly renames with 90 days of forwarding; business roles; limits; and others). Say if you want any of them otherwise.
- **One check change, waiting for your yes:** the layout check refuses the standard screen-reader-only text (text clipped to one pixel for blind visitors), so some library elements can't come in yet. Recommendation: allow exactly that pattern, with its own tests.

## What's next

1. P1.4a merges and staging builds the sample pages; then P1.4b, the pages at `hrizzup.com/username`, with the screen and speed checks and a test that a publish and a hide clear the page at once.
2. P1.5, the machine-readable identity (plain text, `llms.txt`, MCP read tools), then your test run 1.
3. P1.2c, the shared store, with the first element that holds data.
4. Your test run 0, whenever you're ready.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the phases.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/reset/database.md` and `docs/reset/code-removal.md`: the reset's design and decisions.
- `docs/design/data-model.md`, `docs/design/elements.md` and `docs/design/pages.md`: Phase 1's designs.
- `docs/status/product.md`: done, next and open questions.
- `docs/testing/p0.md`: your test sheet for Phase 0.
- `docs/history/`: the first build's plan, tracker and status.
