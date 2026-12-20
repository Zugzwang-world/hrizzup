# Product: brief

**This brief replaces Claude Code's report:** read it after **Sync now** instead of asking the founder for one, and attach the files under "Read for detail" from GitHub for more.

> Rewritten 20 December 2026 in P1.5's pull request (pages that AI agents can read), after the founder locked the new product. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance, customise it with their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news, prediction markets, the Bitcoin perp) is retired and archived in the repository `hrizzup-v1` (you make it private; see For the founder).

## Where things stand

- **The reset (Phase 0) is done** apart from your test run 0: the first build is archived, its jobs stopped, its code and database tables removed.
- **Phase 1 (identity and pages) has started.** Its data model is designed; accounts, usernames, elements, links and publishing are in the database; the first eight library elements draw safely, checked at every width in both browser engines; and public pages at `hrizzup.com/username` work: staging makes three made-up sample pages for itself, and serves each as a ready-made copy cleared within about 2 seconds of a change. Every page now also has a version AI agents read (P1.5): a text version at `/<name>.md`, labels search engines read, and two keyless MCP tools. Your test run 1 comes next; then Phase 2 waits for your approval of the master blueprint (your choice, 20 December).
- **Staging** (`staging.hrizzup.com`, Mumbai) also keeps the base: sign-in, keys, agents, invites, uploads, the admin console, the typed API, the MCP server and the app's sign-in shell. Production still shows the holding page.

## Phase 1 progress

- **This session (the build thread):**
  - Latest: the machine-readable identity ([#233](https://github.com/Zugzwang-world/hrizzup/pull/233)), after the pages at `hrizzup.com/username` ([#232](https://github.com/Zugzwang-world/hrizzup/pull/232)).
  - Next: your test run 1 (`docs/testing/p1.md`), then hold until you approve the blueprint.
  - For you: how fast a page update must reach everyone (open questions), the page frame for the design chat, and test run 0.

## Decisions in force

- **The new product, locked 19 December 2026** (PLAN.md): identity pages for people, businesses and organisations in one account system; a curated element library; the first site made with no AI; your own AI for everything custom; remix and explore; communities and event guest lists; profiles made for others, unlisted until claimed; an agent beta that makes introductions both people approve.
- **Never a model or tokens from Hrizzup.** People connect their own AI (copy-and-paste prompts, the connector, OpenRouter sign-in). The reader agent retired, because it ran on a model Hrizzup provided.
- **Parked:** marketing, monetisation, free and paid plans.
- **Every phase ends with your own test run,** from a test sheet in `docs/testing/`. Your report is the record.
- **The public API's one-time reset** (your decision card, 19 December 2026): the 19 retired v1 calls left once. The breaking-change check stays as strict for every other call.
- **Phase 2 waits for the blueprint** (your decision card, 20 December 2026): Phase 1 finishes with your test run 1, and the builder starts only after you approve the master blueprint.
- **Standing:** the repository stays public until launch (it keeps every check free); nothing paid; checks and budgets never looser; design only from your references; database changes first, adding only; never your own browser or logins; dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

- **Pages AI agents can read** ([#233](https://github.com/Zugzwang-world/hrizzup/pull/233), design `docs/design/identity-machine.md`):
  - **A text version** of every page and view, at `/pim.md` and `/roundabout_radio/repairs.md`. It is built from each element's words. The owner's words are fenced off and marked as data, so a page can't give an agent instructions.
  - **Labels inside each page** that search engines and agents read: a person, or an organisation for businesses.
  - **Two keyless read calls,** which are also MCP tools: read a page, and list the listed pages.
  - **`llms.txt` explains all of it.**
  All of it is built only from what the page shows publicly, is cleared on every change like the page, and is dark on production. Database checks prove nothing hidden, for-you, removed, unlisted or private appears in any of it.
- **Earlier in this session:**
  - **The reset** ([#220](https://github.com/Zugzwang-world/hrizzup/pull/220), [#221](https://github.com/Zugzwang-world/hrizzup/pull/221), [#224](https://github.com/Zugzwang-world/hrizzup/pull/224)) and the skill files ([#225](https://github.com/Zugzwang-world/hrizzup/pull/225)).
  - **The identity database** ([#226](https://github.com/Zugzwang-world/hrizzup/pull/226) to [#228](https://github.com/Zugzwang-world/hrizzup/pull/228)), whose public read takes 13.7 ms at worst against a 20 ms target.
  - **The first eight library elements,** drawn safely and checked at every width ([#229](https://github.com/Zugzwang-world/hrizzup/pull/229), [#230](https://github.com/Zugzwang-world/hrizzup/pull/230)).
  - **The write calls and three made-up sample pages** ([#231](https://github.com/Zugzwang-world/hrizzup/pull/231)).
  - **Pages at `hrizzup.com/username`** ([#232](https://github.com/Zugzwang-world/hrizzup/pull/232)): within every speed budget, after the 250-element page's parts below the first screen started drawing as you scroll.

## Open questions

- **How fast must a page update reach every visitor?** Across 14 measured updates, Vercel's page cache kept showing the old copy for 1.0 to 2.1 seconds. Our test promises 2 seconds, so about one run in three fails at random, and nothing in our code can make Vercel faster (`docs/design/pages-t19.md`). Recommendation: promise "within about 3 seconds" and set the test's limit to 3 seconds (your call, since it changes a test). The alternative keeps 2 seconds by moving pages off Vercel's page cache, a milestone of its own.
- **Agents reading staging's `.md` addresses meet the site's bot check** (your browser, the API and MCP don't). Recommendation: a Mac session adds two staging-only firewall rules.
- **Members' own view of their page** moves to the builder (P2.1). Recommendation: yes.
- **Retired keys in Doppler:** a session on the Mac removes them from staging, and you remove them from production (For the founder). Then they leave the key list.
- **The firewall's four rules for the retired jobs.** Recommendation: remove them at the first release, through the pipeline.
- **Cloudflare's bot-check widget is near its page's download budget** (about 486 KB of 500). Recommendation: keep the budget; if it outgrows it, count the widget apart (your call).
- **The kept `social` and `agreement` schemas.** Recommendation: don't rename them; each old part moves out when its phase touches it.
- **19 open Dependabot alerts** (2 critical), most likely in build and test tools. Recommendation: one small pull request bumps them (hygiene, can be cut).

## For the founder

- **The page frame, for the design chat.** Staging's sample pages (`/pim`, `/roundabout_radio`) use a deliberately plain frame. Recommendation: bring your references for it (column width, spacing, the name heading, the views list, dark mode) to the design chat. Nothing waits for it.
- **The admin console's "not found":** a stranger reading raw headers can still tell it exists in a few cases. Recommendation: accept (nothing of its content reaches a stranger).
- **Make `hrizzup-v1` private and archive it** (GitHub still shows it public on 20 December): on GitHub, open the repository's Settings, then Danger Zone, then Change visibility, then Make private, and then Archive this repository.
- **Update this Claude project's instructions,** which still describe the news app. Recommendation: replace them from PLAN.md section 1; Claude Code can draft it.
- **Retire the Sourcing and News Desk Claude projects,** whose briefs were deleted in this reset.
- **Delete `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from Doppler `prd`** (M2 has merged): in Doppler, open the project `hrizzup`, then the config `prd`, and delete each of the three.
- **Your test run 1:** `docs/testing/p1.md`, about 25 minutes on staging once #233 has merged. It reads the sample pages and their AI versions, and adds staging as a connector in your own Claude.
- **Your test run 0:** `docs/testing/p0.md`, about 20 minutes on staging.
- **Nine product choices for Phase 1** (`docs/design/data-model.md` section 12), each set to Claude's recommendation. Say if you want any otherwise.
- **One check change, waiting for your yes:** the layout check refuses the standard screen-reader-only text (text clipped to one pixel for blind visitors), so some library elements can't come in yet. Recommendation: allow exactly that pattern, with its own tests.

## What's next

1. Your test run 1 (`docs/testing/p1.md`); its failing rows are fixed first.
2. The test-limit change you choose for page updates, in one small pull request.
3. Then hold: Phase 2 (the builder) starts once you approve the master blueprint.
4. P1.2c, the shared store, with the first element that holds data.
5. Your test run 0, whenever you're ready.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the phases.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/reset/database.md` and `docs/reset/code-removal.md`: the reset's design and decisions.
- `docs/design/data-model.md`, `docs/design/elements.md`, `docs/design/pages.md` (with `pages-speed.md`, `pages-preview.md` and `pages-t19.md`), `docs/design/identity-machine.md`: Phase 1's designs.
- `docs/status/product.md`: done, next and open questions.
- `docs/testing/p0.md`: your test sheet for Phase 0.
- `docs/history/`: the first build's plan, tracker and status.
