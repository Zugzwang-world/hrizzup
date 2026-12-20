# Hrizzup: the tracker

> This file shows where every milestone of [PLAN.md](PLAN.md) stands. Claude Code keeps it current: each milestone moves to "done" in the pull request that finishes it, with that pull request's link. Every milestone has a done-test, and every phase ends with the founder's own test run. The GitHub milestone for each phase groups its pull requests. The first build's tracker is kept as [docs/history/tracker-v1.md](docs/history/tracker-v1.md).

Last updated: 19 December 2026

**Status words:** `waiting` (not started), `building` (a pull request is open or being built), `done` (merged, with its done-test passed), `cut` (dropped, with a one-line reason).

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
| P1.2 | The database for P1.1, in three pull requests that only add (design section 11): P1.2a accounts, people and names; P1.2b elements, links and publishing; P1.2c the shared store | The Database check proves every rule of the design | building: P1.2a done ([#227](https://github.com/Zugzwang-world/hrizzup/pull/227)), P1.2b done ([#228](https://github.com/Zugzwang-world/hrizzup/pull/228)); P1.2c comes with the first element that holds data |
| P1.3 | Elements in the repository: the indie kit's element contract, plus a first set from its starter collections | Each element renders alone, passes the screen check at every width, and keeps its source link | done, in two pull requests (design `docs/design/elements.md`): P1.3a the records and their validator ([#229](https://github.com/Zugzwang-world/hrizzup/pull/229)), P1.3b the elements on screen ([#230](https://github.com/Zugzwang-world/hrizzup/pull/230)) |
| P1.4 | Public pages at `hrizzup.com/username`, served from the edge; show and hide; links | A hand-made personal page and a business page are live on staging and fit every screen | done, in two pull requests (design `docs/design/pages.md`, with `pages-speed.md` and `pages-preview.md`): P1.4a the write calls and the sample pages ([#231](https://github.com/Zugzwang-world/hrizzup/pull/231)), P1.4b the pages themselves ([#232](https://github.com/Zugzwang-world/hrizzup/pull/232)) |
| P1.5 | The machine-readable identity: plain text, structured labels, `llms.txt`, MCP read tools | An agent reads a page through MCP and through its text version | done ([#233](https://github.com/Zugzwang-world/hrizzup/pull/233); design `docs/design/identity-machine.md`) |
| P1.6 | The founder's test run 1 | His report | waiting for his report (sheet: `docs/testing/p1.md`) |

## P2. The builder

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P2.1 | The builder: add, arrange, restyle, show and hide elements; phone and desktop preview | An element added in the builder appears on the published page | waiting |
| P2.2 | Pick who you are and get a first site, from composition recipes, with no AI | A new person publishes a page in under three minutes | waiting |
| P2.3 | Uploads in the builder (the kept media pipeline) | An image and a short video appear on a published page | waiting |
| P2.4 | Business tools: business starter collections and several editors on one page | Two people edit one business page; a café's first site comes out right | waiting |
| P2.5 | The founder's test run 2 | His report | waiting |

## P3. Your own AI

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P3.1 | A prompt and a short tutorial for each element (copy and paste) | A pasted result from a free AI lands as a working element | waiting |
| P3.2 | The connector for building (MCP tools to edit your page, with an MCP Apps panel) | A page is edited by talking to Claude and to ChatGPT | waiting |
| P3.3 | OpenRouter sign-in and the builder's chat on the person's own credits | A chat in the builder changes an element, billed to the person | waiting |
| P3.4 | Custom elements in sealed frames on a separate address | A hostile element can't reach its page's session or another page | waiting |
| P3.5 | Remix with provenance, and the explore page | Someone remixes an element, and its origin shows | waiting |
| P3.6 | The founder's test run 3 | His report | waiting |

## P4. People

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P4.1 | Communities from page content, and shared interests | Two strangers see what they share | waiting |
| P4.2 | QR: people I've met, and event guest lists, joining with no account | A guest joins from a QR code and claims their profile later | waiting |
| P4.3 | Profiles made for others: unlisted until claimed, tributes labelled | A made-for profile is claimed by the right person only | waiting |
| P4.4 | The printable resume, the first export | A page prints as a clean resume | waiting |
| P4.5 | The founder's test run 4 | His report | waiting |

## P5. Agent beta

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P5.1 | The agent's files, built from the page, running on the owner's own AI | An owner's agent answers from their page and private notes | waiting |
| P5.2 | Introductions as fixed forms, with both humans' approval | One introduction completes end to end between two real people | waiting |
| P5.3 | The founder's test run 5 | His report | waiting |

## P6. Polish and release

| # | Milestone | Done-test | Status |
|---|---|---|---|
| P6.1 | The design pass, from the founder's references in the design chat (it starts alongside P2) | Every screen readers see follows the approved design | waiting |
| P6.2 | Hardening: security review, speed budgets, every device | Nothing blocking launch | waiting |
| P6.3 | The production release (the founder starts it) | hrizzup.com serves the product | waiting |

## Alongside the build

| Strand | Where | Status |
|---|---|---|
| The element library: celebrated elements and formats, rebuilt in our own code and art | `indie-kit` repository; the DGX Spark; its own project thread | running |
| The composition study: composition cards, patterns, slop signs, recipes | `indie-kit` repository; its own project thread | running |
