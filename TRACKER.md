# Hrizzup: the tracker

> This file shows where every milestone of [PLAN.md](PLAN.md) stands. Claude Code keeps it current: each milestone moves to "done" in the pull request that finishes it, with that pull request's link. Every milestone has a done-test, and every phase ends with the founder's own test run. The GitHub milestone for each phase groups its pull requests. The first build's tracker is kept as [docs/history/tracker-v1.md](docs/history/tracker-v1.md).

Last updated: 28 December 2026

**Status words:** `waiting` (not started), `building` (a pull request is open or being built), `done` (merged, with its done-test passed), `cut` (dropped, with a one-line reason). Nothing moves to `building` before the founder has discussed it and said go (CLAUDE.md, "Nothing is built before the founder's go").

**Working order** (PLAN.md section 4, approved 22 December 2026): P2, P4, P3, P5, P6. The phases keep the numbers they were locked with, so this page lists P4 before P3. The technical parts of all of them can be built ahead, each on the founder's go: the table "The technical parts, built ahead" has the list.

---

## P0. Reset (GitHub milestone "New Hrizzup, Phase 0: Reset")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P0.1 | Copy the first build into the archive `Zugzwang-world/hrizzup-v1` | The copy holds all 214 commits of `main` and `staging`, and its files are identical to the original | done, 19 Dec 2026 (pushed and compared; no pull request needed) |
| P0.2 | Stop the retired scheduled jobs (M1 in [docs/reset/database.md](docs/reset/database.md)) | Fresh database: only `cron-history` and `daily-tidy` scheduled; the five retired job functions gone; every database test passes | done: [#220](https://github.com/Zugzwang-world/hrizzup/pull/220) |
| P0.3 | Remove the retired code, tests and docs; this plan and tracker; the working rules ([docs/reset/code-removal.md](docs/reset/code-removal.md)) | Every check green; the code calls only the 29 kept database calls; staging still signs in, makes keys, joins and claims agents, and uploads | done: [#221](https://github.com/Zugzwang-world/hrizzup/pull/221) |
| P0.4 | Retire the old database (M2) | Fresh database and staging hold exactly the kept set; sign-up no longer runs a trigger of ours | done: [#224](https://github.com/Zugzwang-world/hrizzup/pull/224) |
| P0.5 | The build's skill files: a milestone from brief to merge, the rule that people use their own AI, bringing in an element, the founder's test sheets (the page model's skill follows P1.1; the release steps' skill comes with Phase 6) | Each skill file is in `.claude/skills/`; the coordinator loads it, and a role reads the one its brief names | done: [#225](https://github.com/Zugzwang-world/hrizzup/pull/225) |
| P0.6 | The founder's test run 0: sign-in, keys, agent join and claim, uploads and the admin console on staging after the reset | His report, from the test sheet `docs/testing/p0.md` | waiting |

## P1. Identity and pages (GitHub milestone "New Hrizzup, Phase 1: Identity and pages")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P1.1 | The data model's design (the expert): accounts (person, business, organisation) and who may edit them, usernames, pages, element instances, links, show and hide, the machine-readable forms | Design note merged, with its rejected alternatives and the tests that must exist | done: [#226](https://github.com/Zugzwang-world/hrizzup/pull/226) |
| P1.2 | The database for P1.1, in three pull requests that only add (design section 11): P1.2a accounts, people and names; P1.2b elements, links and publishing; P1.2c the shared store | The Database check proves every rule of the design | building: P1.2a done ([#227](https://github.com/Zugzwang-world/hrizzup/pull/227)), P1.2b done ([#228](https://github.com/Zugzwang-world/hrizzup/pull/228)); P1.2c is next, on the founder's go |
| P1.3 | Elements in the repository: the indie kit's element contract, plus a first set from its starter collections | Each element renders alone, passes the screen check at every width, and keeps its source link | done, in two pull requests (design `docs/design/elements.md`): P1.3a the records and their validator ([#229](https://github.com/Zugzwang-world/hrizzup/pull/229)), P1.3b the elements on screen ([#230](https://github.com/Zugzwang-world/hrizzup/pull/230)) |
| P1.4 | Public pages at `hrizzup.com/username`, served from the edge; show and hide; links | A hand-made personal page and a business page are live on staging and fit every screen | done, in two pull requests (design `docs/design/pages.md`, with `pages-speed.md` and `pages-preview.md`): P1.4a the write calls and the sample pages ([#231](https://github.com/Zugzwang-world/hrizzup/pull/231)), P1.4b the pages themselves ([#232](https://github.com/Zugzwang-world/hrizzup/pull/232)) |
| P1.5 | The machine-readable identity: plain text, structured labels, `llms.txt`, MCP read tools | An agent reads a page through MCP and through its text version | done ([#233](https://github.com/Zugzwang-world/hrizzup/pull/233); design `docs/design/identity-machine.md`) |
| P1.6 | The founder's test run 1 | His report | waiting for his report (sheet: `docs/testing/p1.md`) |

## P2. The builder (GitHub milestone "New Hrizzup, Phase 2: The builder")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P2.1a | The page calls: everything the builder does, through the typed API; a whole page written in one checked call; version history and restore | Everything the builder does can be done through the API, and any kept version can be restored | building (his go, 28 Dec 2026; the page's format and the calls: [#250](https://github.com/Zugzwang-world/hrizzup/pull/250); the database: [#248](https://github.com/Zugzwang-world/hrizzup/pull/248)) |
| P2.1b | The builder's working parts, on a plain page only admins see: autosave, undo and publish; settings panels made from each element's record; show and hide; previews at phone and desktop widths | On staging, an admin builds a page from nothing, changes every setting of the first eight elements, undoes it all and publishes | building (his go, 28 Dec 2026; built into the real screens, P2.1c, instead of a plain page) |
| P2.1c | The builder's screens, from the founder's references: add, arrange, restyle, show and hide elements; phone and desktop preview | An element added in the builder appears on the published page, on every device | building (his go, 28 Dec 2026; he asked Claude to design the first cut's screens; the design from his references comes later: [#241](https://github.com/Zugzwang-world/hrizzup/pull/241), [#247](https://github.com/Zugzwang-world/hrizzup/pull/247)) |
| P2.2 | A first site with no AI: a person says who they are, and plain code assembles a whole page from the brain's cards, packs and rules | Twenty very different test people each get a page that passes the automatic checks with no AI running; then a new person publishes a page in under three minutes | building (his go, 28 Dec 2026; three first pages by plain code: [#268](https://github.com/Zugzwang-world/hrizzup/pull/268), with the core elements [#277](https://github.com/Zugzwang-world/hrizzup/pull/277); the ways of coming in stay open with him) |
| P2.2b | Suggestions after the first site: for each element, what to add or change next, written ahead by the brain (PLAN.md section 2, rule 9) | On a test person's page a suggestion fits what is already there, taking it changes the page, and the next one follows from the answer, with no AI running | building (his go, 28 Dec 2026; the brain: [#242](https://github.com/Zugzwang-world/hrizzup/pull/242), [#244](https://github.com/Zugzwang-world/hrizzup/pull/244), [#249](https://github.com/Zugzwang-world/hrizzup/pull/249)) |
| P2.3 | Uploads in the builder (the kept media pipeline) | An image and a short video appear on a published page | building (his go, 28 Dec 2026; photographs and sound; video is a link for now) |
| P2.4 | Business tools: business starter collections and several editors on one page | Two people edit one business page; a café's first site comes out right | waiting |
| P2.5 | Live elements: a small set of engines (lists, votes, game state, messages) and live play between two people | Two browsers finish a game on staging, and a forged move is refused | waiting (after P1.2c) |
| P2.6 | The founder's test run 2 | His report | waiting |

## P4. People and the marketplace (GitHub milestone "New Hrizzup, Phase 4: People and the marketplace")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P4.1 | Communities from page content, and shared interests | Two strangers see what they share | waiting |
| P4.2 | QR: people I've met, and event guest lists, joining with no account | A guest joins from a QR code and claims their profile later | building (his go, 28 Dec 2026; people I've met; event guest lists wait) |
| P4.3 | Profiles made for others: unlisted until claimed, tributes labelled | A made-for profile is claimed by the right person only | building (his go, 28 Dec 2026; as gifts) |
| P4.4 | The printable resume, the first export | A page prints as a clean resume | waiting |
| P4.5 | The marketplace: find elements, pages and recipes with their workflows; remix one; place it on your page in one step; credit that can't be edited away | Someone remixes an element and places it on their page in one step, and its origin shows | building (his go, 28 Dec 2026; first cut) |
| P4.6 | The founder's test run 3 | His report | waiting |

## P3. Your own AI (GitHub milestone "New Hrizzup, Phase 3: Your own AI")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P3.1a | The remix engine: about ten named changes to a page, each checked against the element's record, described in plain English and undone in one step | Every change on the sample pages gives a valid page or a clear refusal, and undo gives back the exact page | building (his go, 28 Dec 2026; [#243](https://github.com/Zugzwang-world/hrizzup/pull/243), [#245](https://github.com/Zugzwang-world/hrizzup/pull/245)) |
| P3.1b | A prompt and a short tutorial for each element (copy and paste) | A pasted result from a free AI lands as a working element | building (his go, 28 Dec 2026; copy and paste both ways) |
| P3.2 | The connector for building (MCP tools to read, preview, change and undo your page, with an MCP Apps panel), and its sign-in | A page is edited by talking to Claude and to ChatGPT | building (his go, 28 Dec 2026; Claude and ChatGPT) |
| P3.3 | OpenRouter sign-in and the builder's chat on the person's own credits | A chat in the builder changes an element, billed to the person | building (his go, 28 Dec 2026; with free models too) |
| P3.4 | Custom elements in sealed frames on a separate address | A hostile element can't reach its page's session or another page | building (his go, 28 Dec 2026; merged: [#246](https://github.com/Zugzwang-world/hrizzup/pull/246), a hostile element was tried against it; the separate address comes later) |
| P3.5 | Remix with provenance, and the explore page | | cut: it became the marketplace, P4.5 (where the data model says P3.5, read P4.5) |
| P3.6 | Workflows that a person's own AI keeps running with their page, each built and shown by us first | A person sets one up from our recipe, and it runs on their own AI without us | waiting |
| P3.7 | The founder's test run 4 | His report | waiting |

## P5. Agent beta (GitHub milestone "New Hrizzup, Phase 5: Agent beta")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P5.1 | The agent's files, built from the page, running on the owner's own AI, and what it remembers (PLAN.md section 2, rule 10) | An owner's agent answers from their page and private notes | waiting |
| P5.2 | Introductions as fixed forms, with both humans' approval | One introduction completes end to end between two real people | waiting |
| P5.3 | The founder's test run 5 | His report | waiting |

## P6. Polish and release (GitHub milestone "New Hrizzup, Phase 6: Polish and release")

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P6.1 | The design pass, from the founder's references in the design chat (it starts with the builder on a phone, P2.1c) | Every screen readers see follows the approved design | waiting |
| P6.2 | Hardening: security review, speed budgets, every device | Nothing blocking launch | waiting |
| P6.3 | The production release (the founder starts it) | hrizzup.com serves the product | waiting |

## The technical parts, built ahead

They need no design from the founder, so they can be built ahead of the screens, in about a week. On 23 December 2026 he set them aside. On 25 December he asked for the back end and the builder to run side by side with the elements and the first sites, overnight (CLAUDE.md, "How a day runs"). The plan for that is being put to him, and none of these rows has his go yet. Each row is one session: it opens with a discussion, and it builds only once he has said go for it. At most four run at once, and only the first changes the database, so it's the one to discuss first. Each session moves its own milestones above.

| Session | Builds | Waits for, besides his go |
|---|---|---|
| 1. Back end | P2.1a, then P1.2c, then the stored data behind P2.3, P4.5, P4.1 to P4.3 and P5.2 | nothing |
| 2. Remix engine and connector | P3.1a, P3.1b, P3.2 | P2.1a, for the connector's tools; at the end, one session on the founder's Mac to switch on staging's sign-in server |
| 3. The builder's working parts | P2.1b | P2.1a, to save |
| 4. Element intake and sealed frames | element intake (below), P3.4 | the library's record format; at the end, one free web address from the founder |
| 5. Live elements | P2.5 | P1.2c |
| 6. The first site's engine | P2.2, then the plain code of P2.2b | P2.1a |
| 7. People, the marketplace and introductions: the plain code | P4.1 to P4.3, P4.5, P5.2 | their stored data |

## Alongside the build

| Strand | Where | Status |
|---|---|---|
| The element library: celebrated elements and formats, each one our own, finished one set at a time to production standard, in one home for every element | `indie-kit` repository; the DGX Spark; its own project thread | the first set is finished and reviewed; about a hundred more, made in the one-day run that ended on 24 December 2026, wait for the founder's look; more on his go |
| Element intake: the second version of the element record and where the library's files live, then weekly batches into Hrizzup | this repository | waiting (for the founder's go; his review of the first set settles the record's format) |
| The brain: composition cards, patterns, slop signs and recipes, every choice the first site needs worked out ahead, and what to suggest after it | `indie-kit` repository; its own project thread | waited for the one-day element run, now finished; the discussion with the founder comes next, then training on his go |
| Creative works made with AI, each with its maker's link and the workflow behind it (added 22 December 2026) | `indie-kit` repository; its own project thread | its plan is with the founder; set aside until after 3 January 2027 |
| The hunt for AI workflows people built and love, for P3.6 | `indie-kit` repository; the creative works' thread | in the same plan; set aside until after 3 January 2027 |
