# Product: brief

**This brief replaces Claude Code's report:** read it after **Sync now** instead of asking the founder for one, and attach the files under "Read for detail" from GitHub for more.

> Rewritten 22 December 2026, after the founder approved version 1 of the master blueprint. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance, customise it with their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news, prediction markets, the Bitcoin perp) is retired and archived in the repository `hrizzup-v1`.

## Where things stand

- **The plan is approved.** Version 1 of the product is due by mid-February 2027: the website builder in people's hands, remixing with their own AI working, and the agent in beta.
- **Phases 0 and 1 are built and on staging:** the reset; one account system for people, businesses and organisations; usernames; the first eight library elements; public pages at `hrizzup.com/username`; and a version of every page that AI agents read. Your test runs 0 and 1 are left.
- **Phase 2 is open.** The technical parts that need no design from you come first, side by side. The builder's screens wait for your references.
- **Staging** (`staging.hrizzup.com`, Mumbai) also keeps the base: sign-in, keys, agents, invites, uploads, the admin console, the typed API, the MCP server and the app's sign-in shell. Production still shows the holding page.

## Phase 2 progress

The technical parts start on your go. Each session keeps its own line here (TRACKER.md, "The technical parts, built ahead", has what each builds).

- **1. Back end:** ready to start. Next: the page calls (P2.1a), then the shared store (P1.2c).
- **2. Remix engine and connector:** ready to start. Next: the remix engine (P3.1a). For you, at its end: one Claude Code session on your Mac, to switch on staging's sign-in server.
- **3. The builder's working parts:** ready to start (P2.1b).
- **4. Element intake and sealed frames:** ready to start (the element record, then P3.4). For you, at its end: one free web address.
- **5 to 7. Live elements; the first site's engine; people, the marketplace and introductions:** about a day later, once the back end has what they need.

## Decisions in force

- **The new product** (locked 19 December 2026) **and its order** (21 and 22 December): the website builder with no AI and the social side around it first, then people's own AI, then agents between people. The phases keep their numbers, so P4 comes before P3.
- **Two kinds of AI:** remixing whenever a person wants, and workflows each person keeps running on their own AI systems, never ours.
- **The marketplace:** find elements with their workflows, remix one, and place it on your page in one step, with credit that stays.
- **Creative works made with AI** are a third strand beside the element library and the brain.
- **How elements are sourced and made** follows the library's own rules, in the private `indie-kit` repository.
- **Never a model or tokens from Hrizzup.** People connect their own AI (copy-and-paste prompts, the connector, OpenRouter sign-in).
- **Parked:** marketing, monetisation, free and paid plans.
- **Every phase ends with your own test run,** from a test sheet in `docs/testing/`. Your report is the record.
- **Standing:** the repository stays public until launch (it keeps every check free); nothing paid; checks and budgets never looser; design only from your references; database changes first, adding only; never your own browser or logins; dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

- **The plan follows the approved blueprint** ([#234](https://github.com/Zugzwang-world/hrizzup/pull/234)). PLAN.md has the new order and dates. TRACKER.md has milestones for the marketplace, live elements, the remix engine and workflows, and a list of the technical parts that can be built ahead with what each one waits for. No code changed.
- **The build team moved to the models you approved** ([#PRNUM](https://github.com/Zugzwang-world/hrizzup/pull/PRNUM)): Opus 5.6 builds, reviews and designs, and Sonnet 5.6 scouts. Fable 5.2 now advises only when needed, where it used to be asked at fixed moments.

## Open questions

The first one waits for your answer. The build uses the recommendation on the others until you say otherwise.

- **How fast must a page update reach every visitor?** Our test promises 2 seconds. Vercel's page cache takes 1.0 to 2.1, so about one full check run in three fails at random, and nothing in our code can make it faster (`docs/design/pages-t19.md`). Recommendation: promise "within about 3 seconds". The alternative keeps 2 seconds by moving pages off that cache, a milestone of its own.
- **Can visitors play and sign guestbooks without an account?** Recommendation: yes, behind the bot check.
- **What does an address look like?** Recommendation: `hrizzup.com/name` for everyone, with the kind of page shown on it.
- **Which names should be held back?** Recommendation: Claude Code drafts a few hundred, and you add to them.
- **May AI companies train on public pages by default?** Recommendation: no, and a person can opt in.
- **What counts as one verified human for an agent?** Recommendation: a claimed page, plus a verified email or passkey, plus rate limits, stated plainly as not proof of personhood.
- **Agents reading staging's `.md` addresses meet the site's bot check** (your browser, the API and MCP don't). Recommendation: a Mac session adds two staging-only firewall rules.
- **The firewall's four rules for the retired jobs.** Recommendation: remove them at the first release, through the pipeline.
- **Cloudflare's bot-check widget is near its page's download budget** (about 486 KB of 500). Recommendation: keep the budget; if the widget outgrows it, count it apart (your call).
- **20 open Dependabot alerts** (2 critical), most likely in build and test tools. Recommendation: one small pull request bumps them (hygiene, can be cut).

## For the founder

- **Bring your references for the builder by about 28 December,** starting with how it looks on a phone. The frame around a page comes next (column width, spacing, the name heading, the views list, dark mode).
- **Your test runs 0 and 1:** `docs/testing/p0.md` (about 20 minutes) and `docs/testing/p1.md` (about 25), both on staging. What you find is fixed first.
- **Decide by 20 January whether the first people start about 1 February, by invite.** Recommendation: yes. They need hrizzup.com itself, so it takes your "release" and two paid plans (Vercel Pro and Supabase Pro, about $45 a month in all).
- **One check change, waiting for your yes:** the layout check refuses text meant only for screen readers, so some library elements can't come in yet. Recommendation: allow exactly that pattern, with its own tests.
- **The admin console's "not found":** a stranger reading raw headers can still tell it exists in a few cases. Recommendation: accept, since nothing of its content reaches a stranger.
- **Make `hrizzup-v1` private and archive it** (still public on 22 December): on GitHub, open its Settings, then Danger Zone, then Change visibility, then Make private, and then Archive this repository.
- **Delete `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from Doppler `prd`:** open the project `hrizzup`, then the config `prd`, and delete each of the three. A Mac session removes them from staging.
- **Update this Claude project's instructions,** which still describe the news app. Claude Code can draft them from PLAN.md section 1. Retire the Sourcing and News Desk Claude projects.
- **Nine product choices for Phase 1** (`docs/design/data-model.md` section 12), each set to Claude's recommendation. Say if you want any otherwise.

## What's next

1. The technical parts, on your go: four sessions first, then three, to about 3 January.
2. The change to the 2-second test, once you answer.
3. Your test runs 0 and 1.
4. The builder's screens, from your references, then the first site with no AI.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the order of work.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/status/product.md`: done, next and open questions.
- `docs/design/`: Phase 1's designs (`data-model.md`, `elements.md`, `pages.md` with its three companions, `identity-machine.md`).
- `docs/testing/`: your test sheets.
- `docs/reset/` and `docs/history/`: the reset's notes, and the first build's plan, tracker and status.
