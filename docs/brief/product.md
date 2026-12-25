# Product: brief

**This brief replaces Claude Code's report:** read it after **Sync now** instead of asking the founder for one, and attach the files under "Read for detail" from GitHub for more.

> Rewritten 23 December 2026, after the founder's decisions of that day. PLAN.md wins any disagreement.

**Hrizzup** is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of elements with step-by-step guidance, customise it with their own AI, and any platform or agent can read it. What is on a page places its owner in communities, and a light agent makes introductions. The first build (news, prediction markets, the Bitcoin perp) is retired and archived in the repository `hrizzup-v1`.

## Where things stand

- **The plan is approved.** Version 1 of the product is due by mid-February 2027: the website builder in people's hands, remixing with their own AI working, and the agent in beta.
- **Phases 0 and 1 are built and on staging:** the reset; one account system for people, businesses and organisations; usernames; the first eight library elements; public pages at `hrizzup.com/username`; and a version of every page that AI agents read. Your test runs 0 and 1 are left.
- **Nothing is being built.** You're discussing the elements, the brain and the creative works first. The technical parts and the builder's design are set aside until you open them.
- **Staging** (`staging.hrizzup.com`, Mumbai) also keeps the base: sign-in, keys, agents, invites, uploads, the admin console, the typed API, the MCP server and the app's sign-in shell. Production still shows the holding page.

## Phase 2 progress

All seven technical parts are set aside until you open them. Each session then keeps its own line here (TRACKER.md, "The technical parts, built ahead", has what each builds).

- **The back end is the one to discuss first,** because the others build on it: the page calls (P2.1a), then the shared store (P1.2c).
- **Two parts end with a small step from you:** the remix engine and connector (one Claude Code session on your Mac), and element intake with sealed frames (one free web address). Intake also waits for your review of the first elements.

## Decisions in force

- **Nothing is built before you've discussed it and said go,** always (23 December 2026). Only your own words are a go.
- **The new product** (locked 19 December 2026) **and its order** (21 and 22 December): the website builder with no AI and the social side around it first, then people's own AI, then agents between people. The phases keep their numbers, so P4 comes before P3.
- **Two kinds of AI:** remixing whenever a person wants, and workflows each person keeps running on their own AI systems, never ours.
- **The marketplace:** find elements with their workflows, remix one, and place it on your page in one step, with credit that stays.
- **Creative works made with AI** are a third strand beside the element library and the brain.
- **Every element is our own, made by Opus 5.6** (23 December 2026), with outside sites as inspiration and reference only. Each remark from your review becomes a rule for the next ones.
- **The guiding never stops** (23 December 2026). After the first site, the builder keeps suggesting what to add or change, until the page is truly the person's own. Each suggestion also tells us something real about them, for the next one and, later, for their own agent. That agent remembers what they show on their page, with a line that says so and an off switch, and asks first about anything private (your yes for now; we look at it again with the agent).
- **Never a model or tokens from Hrizzup.** People connect their own AI (copy-and-paste prompts, the connector, OpenRouter sign-in).
- **Parked:** marketing, monetisation, free and paid plans.
- **Every phase ends with your own test run,** from a test sheet in `docs/testing/`. Your report is the record.
- **Standing:** the repository stays public until launch (it keeps every check free); nothing paid; checks and budgets never looser; design only from your references; database changes first, adding only; never your own browser or logins; dark mode only for Hrizzup's own screens, while people's pages can take any style.

## What changed in the latest session

- **Your idea that the guiding never stops is now a product rule** ([#237](https://github.com/Zugzwang-world/hrizzup/pull/237)), with what a person's agent remembers and its own milestone, P2.2b.
- **Your other decisions of 23 December** ([#236](https://github.com/Zugzwang-world/hrizzup/pull/236)): your go before anything is built, elements of our own, and what is open for now.
- **An empty folder for your journal** ([#238](https://github.com/Zugzwang-world/hrizzup/pull/238), 25 December). Nothing else goes in it while this repository is public.

No code changed in any of them.

## Open questions

The first one waits for your answer. The others come up when we discuss the part they belong to, and nothing is built on them before you decide.

- **How fast must a page update reach every visitor?** Our test promises 2 seconds, but Vercel's page cache takes 1.0 to 2.1, so about one full check run in three fails at random (`docs/design/pages-t19.md`). Recommendation: promise "within about 3 seconds". Keeping 2 means moving pages off that cache, a milestone of its own.
- **What goes into the first site, and what is only suggested later?** We settle it at the end of your review of the elements. Recommendation: the first site gets what has to impress anyone in the first seconds (surfaces, backgrounds, ordinary objects), few and chosen by hand. Whatever depends on the person is a suggestion.
- **Can visitors play and sign guestbooks without an account?** Recommendation: yes, behind the bot check.
- **What does an address look like?** Recommendation: `hrizzup.com/name` for everyone, with the kind of page shown on it.
- **Which names should be held back?** Recommendation: Claude Code drafts a few hundred, and you add to them.
- **May AI companies train on public pages by default?** Recommendation: no, and a person can opt in.
- **What counts as one verified human for an agent?** Recommendation: a claimed page, plus a verified email or passkey, plus rate limits, stated plainly as not proof of personhood.
- **Four upkeep items, each with its recommendation in the status file:** agents reading staging's `.md` addresses meet the bot check; the firewall keeps four rules for the retired jobs; Cloudflare's bot-check widget is near its page's download budget; and 20 Dependabot alerts are open (2 critical, most likely in build and test tools).

## For the founder

- **Open the technical parts when you're ready, the back end first.** Recommendation: by about 27 December. They take about a week, and each day later comes out of the time for the screens that follow.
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

1. Your review of the first elements, with the talks on the brain and the creative works.
2. The technical parts, once you open them: one discussion each, then building on your go, about a week in all.
3. The change to the 2-second test, once you answer.
4. Your test runs 0 and 1.
5. The builder's screens, from your references, then the first site with no AI.

## Read for detail

- `PLAN.md`: the product, its rules, the technical design and the order of work.
- `TRACKER.md`: every milestone with its done-test and status.
- `docs/status/product.md`: done, next and open questions.
- `docs/design/`: Phase 1's designs (`data-model.md`, `elements.md`, `pages.md` with its three companions, `identity-machine.md`).
- `docs/testing/`: your test sheets.
- `docs/reset/` and `docs/history/`: the reset's notes, and the first build's plan, tracker and status.
