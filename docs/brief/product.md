# Product: brief

**This brief replaces Claude Code's report:** read it instead of asking the founder for one. The files under "Read for detail" have more.

> Rewritten 25 December 2026, after the founder's decisions of that day. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance and their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news and prediction markets) is retired and archived in `hrizzup-v1`.

## Where things stand

- **The plan is approved.** Version 1 of the product is due by mid-February 2027: the website builder in people's hands, remixing with their own AI working, and the agent in beta.
- **Phases 0 and 1 are built and on staging:** the reset; one account system for people, businesses and organisations; usernames; the first eight library elements; public pages at `hrizzup.com/username`; and a version of every page that AI agents read. Your test runs 0 and 1 are left.
- **The elements:** about a hundred working ones were made in the one-day run that ended on 24 December. They wait for your look.
- **Nothing is being built in this repository.** You asked on 25 December for the lanes to run side by side overnight. The plan for them is being put to you, and each lane starts on your go.
- **Staging** (`staging.hrizzup.com`) also keeps the base: sign-in, keys, agents, uploads, the admin console, the API and the MCP server. Production still shows the holding page.

## Phase 2 progress

None of the seven technical parts has started. Each session keeps its own line here once you've said go for it (TRACKER.md lists what each builds).

- **The back end is the one to discuss first,** because the others build on it: the page calls (P2.1a), then the shared store (P1.2c).
- **Two parts end with a small step from you:** the remix engine and connector (one session on your Mac), and element intake with sealed frames (one free web address).

## Decisions in force

- **How a day runs** (25 December 2026): you talk and document by day, you talk a nightly report through, the agreed work runs until morning in lanes side by side (elements, first sites, the back end, the builder), and a morning report says what came of it.
- **Nothing is built before you've discussed it and said go,** always (23 December 2026). Only your own words are a go, and the nightly talk is where you give it.
- **Three product rules of 25 December:** making should feel as raw as pen and paper; people bring the story and we do the hard part; and everyone who builds here gets the experience you have building Hrizzup.
- **Code before repeated handwork** (25 December 2026): when a job keeps coming back, Claude proposes software for it.
- **The new product** (locked 19 December 2026) **and its order** (21 and 22 December): the website builder with no AI and the social side around it first, then people's own AI, then agents between people. The phases keep their numbers, so P4 comes before P3.
- **The marketplace:** find elements with their workflows, remix one, and place it on your page in one step, with credit that stays.
- **Creative works made with AI** are a third strand beside the elements and the brain. The hunt for them waits until after 3 January.
- **Every element is our own and does a real job** (23 December 2026), with outside sites as inspiration only. Opus 5.6 directs and judges them, and Sonnet 5.6 built the one-day run, your choice. Each of your remarks becomes a rule for the next ones.
- **The guiding never stops** (23 December 2026). After the first site, the builder keeps suggesting what to add or change, and each answer tells us something real about the person. Their agent remembers what they show on their page, with a line that says so and an off switch, and asks first about anything private (your yes for now).
- **Never a model or tokens from Hrizzup.** People connect their own AI, to remix whenever they want and to run workflows on their own systems.
- **Every phase ends with your own test run,** and your report is the record.
- **Standing:** marketing, monetisation and paid plans parked; the repository public until launch (it keeps every check free); nothing paid; checks and budgets never looser; design only from your references; database changes first, adding only; never your own browser or logins; dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

In [#239](https://github.com/Zugzwang-world/hrizzup/pull/239), with no code changed:

- **The instruction files follow your decisions of 25 December:** how a day runs, the three product rules, and code before repeated handwork.
- **The report now comes late at night,** so the files say "nightly talk" instead of "evening talk" ([#240](https://github.com/Zugzwang-world/hrizzup/pull/240)).
- **A wrong line is corrected:** they said every element is made by Opus 5.6.
- **The first product is out of the working instructions:** the role files, the brief's daily routine, the blueprint and the runbook still told sessions about it.

## Open questions

The first two wait for your answer. The others come up when we discuss the part they belong to, and nothing is built on them before you decide.

- **How fast must a page update reach every visitor?** Our test promises 2 seconds, but Vercel's page cache takes 1.0 to 2.1, so about one full check run in three fails at random (`docs/design/pages-t19.md`). Recommendation: promise "within about 3 seconds". Keeping 2 means moving pages off that cache, a milestone of its own.
- **How much of "talk, show pictures, and it's sorted" works for someone with no AI of their own?** Understanding speech and pictures takes a model, and we never provide one. Recommendation: free talk and pictures for people who connect their AI, and a few plain questions, sorted by our code, for everyone else.
- **What goes into the first site, and what is only suggested later?** We settle it at the end of your review of the elements. Recommendation: the first site gets what has to impress anyone in the first seconds (surfaces, backgrounds, ordinary objects), few and chosen by hand. The rest is a suggestion.
- **Five smaller ones, each with its recommendation:** visitors play and sign guestbooks without an account (yes, behind the bot check); one kind of address, `hrizzup.com/name`, for everyone (yes); names held back (Claude Code drafts a few hundred, you add); AI companies training on public pages (no, unless a person opts in); what counts as one verified human for an agent (a claimed page, a verified email or passkey, and rate limits, stated plainly as not proof).
- **Four upkeep items, each with its recommendation in the status file:** staging's `.md` addresses behind the bot check, four old firewall rules, the bot-check widget's size, and 20 open Dependabot alerts (2 critical, most likely in build and test tools).

## For the founder

- **Say go for each lane once its plan has been discussed, the back end first.** Recommendation: by about 27 December. They take about a week, and each day later comes out of the time for the screens.
- **Bring your references for the builder by about 28 December,** starting with how it looks on a phone. The frame around a page comes next.
- **Your test runs 0 and 1:** `docs/testing/p0.md` (about 20 minutes) and `docs/testing/p1.md` (about 25), both on staging. What you find is fixed first.
- **Decide by 20 January whether the first people start about 1 February, by invite.** Recommendation: yes. They need hrizzup.com itself, so it takes your "release" and two paid plans (Vercel Pro and Supabase Pro, about $45 a month in all).
- **Two small yeses:** let the layout check allow text meant only for screen readers, with its own tests (it keeps some library elements out today); and accept that raw headers can still give away that the admin console exists, since nothing of its content reaches a stranger. Recommendation: yes to both.
- **Make `hrizzup-v1` private and archive it** (still public on 25 December): on GitHub, its Settings, then Danger Zone, then Change visibility, and then Archive this repository.
- **Delete `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from Doppler:** the project `hrizzup`, the config `prd`. A Mac session removes them from staging.
- **Paste in this Claude project's new instructions** (the text is ready in the project's files; the current ones describe the news app), and retire the Sourcing and News Desk Claude projects.
- **Change this repository's public description on GitHub,** which still says "Personalized News before you Bet": on its page, the gear beside **About**.
- **Nine product choices for Phase 1** (`docs/design/data-model.md` section 12) follow Claude's recommendations. Say if you want any otherwise.

## What's next

1. Your look at the elements from the one-day run, then the talk on the brain.
2. The plan for the lanes, talked through with you. Each then builds overnight on your go.
3. The change to the 2-second test, once you answer.
4. Your test runs 0 and 1.
5. The builder's screens, from your references, then the first site with no AI.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the order of work.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/status/product.md`: done, next and open questions.
- `docs/design/`: Phase 1's designs (`data-model.md`, `elements.md`, `pages.md` with its three companions, `identity-machine.md`).
- `docs/testing/`: your test sheets.
- `docs/reset/` and `docs/history/`: the reset, and the first build's records.
