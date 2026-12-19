# Hrizzup: Plan and order of work

**This is the single source of truth.** If anything disagrees with it, this file wins. The founder locked this plan on 19 December 2026. It replaced the first plan (news, prediction markets and a Bitcoin perp), which is kept as [docs/history/plan-v1.md](docs/history/plan-v1.md). The first build's code lives on in the private archive `Zugzwang-world/hrizzup-v1`. Code comments that cite "PLAN.md step N" from before the reset refer to that file; section 7 lists which of its steps still describe the kept base.

## 1. What we're building

Hrizzup is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of ready-made elements, with step-by-step guidance, and their own AI does the custom work. The same identity can be shown differently to different audiences and exported in other forms. Any platform or AI agent can read it. What is on a page places its owner in communities, and a light agent, set up as a side effect of building the page, uses those communities to introduce the owner to the right people.

- **For makers first:** creators, builders and some small businesses. Business and organisation accounts use the same account system as everyone else, the way Instagram does: the same page, with different elements and workflows (a menu, opening hours, bookings, products, events with guest lists, several people running one page).
- **Elements come in three kinds:** for you (a timer, a to-do list), for visitors (a music player, a launch video), and with visitors (a game, a drawing others finish).
- **Display and export are separate, and both are fully flexible.** Display is what the owner shows or hides, day by day. Export is the identity in another form somewhere else (a printable resume first, then other forms made with the owner's own AI).
- **The builder is web only,** with phone and desktop previews. The phone is for the social side: viewing, sharing, people met. A store app comes after launch.

## 2. Product rules (the founder's, 19 December 2026)

1. **Never a model or tokens from us.** People connect their own AI, at their own choice and cost. Hrizzup is the platform, the taste and the guidance: prompts, skills, tutorials, work steps and videos. No Hrizzup code calls a model on a user's behalf with Hrizzup's own credentials.
2. **Taste is the base layer.** A curated element library, and a studied sense of how good sites are composed (section 5). Outside sites are references only: every element is rebuilt in our own code and art, with its source link saved.
3. **Never bound to a template.** Everything can be changed, shown, hidden, remixed and shared.
4. **Making must feel as good as the result.** It is never one-shot generation.
5. **Very smooth and guided,** with examples, prompts, tutorials and videos at every step.
6. **Agents stay light.** They use patterns that already work, need no setup, and do a few small tasks well, as a beta. One verified human per agent. Agents exchange fixed forms, never open chat, and never act without the owner's yes.
7. **Humans first.** The first profiles are made by hand, for real people.
8. **Light, flexible, cheap and able to scale,** built as an early startup.

**Parked for now:** marketing, monetisation, free and paid plans. **Nothing paid** stays in force (CLAUDE.md).

## 3. The technical design

### 3.1 Accounts and identity

- **One account system.** An account is a person, a business or an organisation. Several people can run one page, so "who may edit this" is designed into the first tables.
- **Usernames** give each account one address, `hrizzup.com/username`. **Links** are different views of the same identity (everything, work, a dating view), each with its own address under the username.
- **A profile made for someone else** names its maker and stays unlisted until that person claims it by signing in. Tributes are labelled as tributes.
- **Sign-in** is the kept Supabase Auth set-up: Google, and email codes with the bot check.

### 3.2 Elements, pages and the builder

- **An element** is a small, self-contained package: what it looks like, what can be changed, and its code. It follows the contract in the indie kit (`Zugzwang-world/indie-kit`, SPEC.md), where the library is built and catalogued.
- **A page** is an ordered set of element instances, a theme, and a show or hide switch on each. It is stored as data, never as one generated file, so nothing is locked to a template.
- **The first site needs no AI.** A person or a business picks who they are, and plain code assembles a first page from composition recipes (section 5).
- **Elements that hold data** (a guestbook, a shared drawing, a crossword's scores) use one small shared store with simple rules.

### 3.3 Serving pages

- **Published pages are served as ready-made files from the edge,** and are rebuilt when their owner publishes. They stay fast and nearly free to serve, whatever the number of visitors (CLAUDE.md, "Performance and caching").
- **Custom or AI-written elements run in a sealed frame on a separate address,** so one person's code can't reach another's page, session or account.

### 3.4 Using your own AI

In order of reach, as checked on 19 December 2026:
- **No AI at all:** the first site, communities and shared interests run on plain code.
- **Copy-and-paste prompts:** each element comes with one, and they work with any AI, free ones included.
- **The connector:** the kept MCP server, extended so a person builds their page by talking to their own AI app. MCP Apps can add a live panel inside the chat.
- **OpenRouter sign-in** (OAuth with PKCE): the builder's own chat panel then runs on the person's credits.
- **Later:** Sign in with ChatGPT with plan usage (hosted apps join a waitlist), and Sign in with Claude (identity only).

No API keys are pasted into Hrizzup in version one.

### 3.5 Remix and explore

A published element or page can be marked open to remix. "Make your own" copies it and records where it came from. An explore page shows the featured ones.

### 3.6 People

- **Communities** come from what is on a page, using a kept list of interests plus free words. Finding what two people share is plain code.
- **People I've met** and **event guest lists** work from a QR code. The other person can join with no account and claim their profile later.

### 3.7 The identity any platform can read

Each page also exists in forms machines read: a plain-text version, structured labels (JSON-LD) inside the page, an entry in `llms.txt`, and read tools in the MCP server. Agent-to-agent standards and Web3 can attach later, without a rebuild.

### 3.8 The agent (beta)

- **Built from the page with no setup,** using the common file pattern: who I am (from the public page), what I know privately (the owner's notes), and what I'm doing.
- **It runs on the owner's own AI,** through the connector.
- **Its first task is introductions inside the owner's communities.** An introduction is a fixed form (who, why, what we share), and both humans approve before anything is shared.
- **An agent attaches only to a profile its verified owner has claimed.** The kept agent join and claim flow is its base.

### 3.9 What carries over, and what retired

- **Kept:** the domain, Vercel, Supabase, storage (R2 and media uploads with their checks), Doppler, sign-in, API keys and agent keys, invites, agent join and claim, the admin gate and the admin console's agents and invites pages, the typed API under `/api/v1` with its docs, `llms.txt` and `skill.md`, the MCP server, the Expo app's sign-in shell, slots, every check, the release pipeline and the role team.
- **Retired in the reset (December 2026):** the news, Sourcing and the Grok bots, News Desk, the hand-over agreement, the markets and the ledger, the perp and its price feed, market data, and the reader agent (it ran on a model Hrizzup provided, against rule 1).

## 4. Order of work

The live status of every milestone is in [TRACKER.md](TRACKER.md). Each phase ends with **the founder's test run**: he tests the phase himself on a preview or on staging, from a test sheet in `docs/testing/` with the normal journeys and deliberately strange cases. His report is the record (CLAUDE.md, "How sessions work"). What he finds is fixed first in the next phase. Estimates are from the day the plan was locked and will move.

| Phase | What gets built | Done when | About |
|---|---|---|---|
| P0. Reset | Old build archived; retired code, tests, scheduled jobs and tables removed; this plan; the build's skill files | The repository holds only the new product's base, every check is green, and staging still signs in, makes keys, joins and claims agents, and uploads | 2 to 3 days |
| P1. Identity and pages | Accounts for people, businesses and organisations; usernames; the page and element model; show and hide; links; pages served from the edge; the machine-readable versions | A hand-made personal page and a business page are live on staging and fit every screen | 1 week |
| P2. The builder | Pick who you are and get a first site; add, arrange and restyle elements; phone and desktop preview; uploads; business tools | A new person or small business publishes a page in under three minutes, with no AI | 1.5 weeks |
| P3. Your own AI | Prompts and tutorials for each element; the connector for building, with its live panel; OpenRouter sign-in; custom elements in sealed frames; remix and explore | Someone customises an element with their own Claude or ChatGPT, and someone else remixes it | 1 week |
| P4. People | Communities, shared interests, people I've met, event guest lists, profiles made for others, the printable resume | Two strangers discover what they share, and a made-for profile is claimed | 1 week |
| P5. Agent beta | The agent's files, and introductions with both approvals | One introduction completes end to end between two real people | 1 week |
| P6. Polish and release | The design pass (from the founder's references in the design chat, starting alongside P2), hardening, the production release | hrizzup.com serves the product | 1 week |

That is about seven weeks plus the founder's test runs, roughly mid-February 2027.

## 5. Running alongside: the element library and the composition study

These two strands run for weeks in parallel with the build, in their own project thread. The work lives in the private `indie-kit` repository, and the DGX Spark does the long-running crawl and cataloguing.

1. **Elements:** the most loved and celebrated elements and formats of the last 10 to 20 years, made by niche people on the open web. The rule is quality over volume and breadth over one genre. Each is rebuilt in our own code and art, then polished by Claude.
2. **Composition:** how people turn a pile of elements into one quirky, coherent site that is clearly theirs. The study writes one composition card per standout site, then derives general patterns, the signs of slop, and named recipes. The recipes drive the first site (P2) and the prompts and skills people give their own AI (P3).

Elements and recipes join this repository through pull requests, like any code.

## 6. How we work

CLAUDE.md holds the working rules, and they all stay: staging first, a pull request for every change, checks sized to the change, previews, the role team, slots, and production only through the release pipeline. The repository stays public until launch (the founder's decision, 10 November 2026), and then goes private (runbook, pre-launch checklist).

## 7. Steps from the first plan that still describe the kept base

Old citations in code and docs point to [docs/history/plan-v1.md](docs/history/plan-v1.md). These steps of it remain in force for what they built:

- 0.6 (the repository's foundation);
- 1.4 (design starts only from the founder's references);
- 1.5 and 1.5a to 1.5d (codebase, speed check, journey tests, typed API, the app shell);
- 1.6a and 1.6b (sign-in on the website and in the app);
- 1.7c (its rule that admin-only tools are built plainly from stock components; the market console itself retired);
- 1.8 (slots);
- 2.8 (social's agent join and claim, invites, keys and media, which are the kept parts; the rest of social retired);
- 3.5a (the public API's ground rules and keys; on 19 December 2026 the founder allowed a one-time removal of the 19 retired v1 calls);
- 3.5f (the MCP server).

Every other step of the first plan retired with its product.
