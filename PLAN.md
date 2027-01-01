# Hrizzup: Plan and order of work

**This is the single source of truth.** If anything disagrees with it, this file wins. The founder locked this plan on 19 December 2026. On 22 December 2026 he approved version 1 of the master blueprint behind it, a private document in his Claude project that says what each part is and why. It set the order of work in section 4, and it keeps changing as the build goes: whenever the order or a rule changes, this file changes with it. This plan replaced the first plan (news, prediction markets and a Bitcoin perp), which is kept as [docs/history/plan-v1.md](docs/history/plan-v1.md). The first build's code lives on in the archive `Zugzwang-world/hrizzup-v1`. Code comments that cite "PLAN.md step N" from before the reset refer to that file; section 7 lists which of its steps still describe the kept base.

## 1. What we're building

Hrizzup is where a person, a business or an organisation builds a living identity page in their own style, at `hrizzup.com/username`. They build it from a curated library of ready-made elements, with step-by-step guidance, and their own AI does the custom work. The same identity can be shown differently to different audiences and exported in other forms. Any platform or AI agent can read it. What is on a page places its owner in communities, and a light agent, set up as a side effect of building the page, uses those communities to introduce the owner to the right people.

- **For makers first:** creators, builders and some small businesses. Business and organisation accounts use the same account system as everyone else, the way Instagram does: the same page, with different elements and workflows (a menu, opening hours, bookings, products, events with guest lists, several people running one page).
- **Elements come in three kinds:** for you (a timer, a to-do list), for visitors (a music player, a launch video), and with visitors (a game, a drawing others finish).
- **Display and export are separate, and both are fully flexible.** Display is what the owner shows or hides, day by day. Export is the identity in another form somewhere else (a printable resume first, then other forms made with the owner's own AI).
- **The builder is web only,** with phone and desktop previews. The phone is for the social side: viewing, sharing, people met. A store app comes after launch.

## 2. Product rules (the founder's, 19 December 2026)

1. **Never a model or tokens from us.** People connect their own AI, at their own choice and cost. Hrizzup is the platform, the taste and the guidance: prompts, skills, tutorials, work steps and videos. No Hrizzup code calls a model on a user's behalf with Hrizzup's own credentials.
2. **Taste is the base layer.** A curated element library, and a studied sense of how good sites are composed (section 5). Every element is our own, made by Claude, with outside sites as inspiration and reference only, and each one does a real job: it holds its owner's own things and gives people a reason to come back (the founder, 23 December 2026). Opus 5.6 directs and judges the elements. Sonnet 5.6 built those of the one-day run of 23 and 24 December, his choice; who builds the next ones is his call with each go. The library's own rules, in the private `indie-kit` repository, say how each one is made. Every element keeps its source link.
3. **Never bound to a template.** Everything can be changed, shown, hidden, remixed and shared.
4. **Making must feel as good as the result.** It is never one-shot generation.
5. **Very smooth and guided,** with examples, prompts, tutorials and videos at every step.
6. **Agents stay light.** They use patterns that already work, need no setup, and do a few small tasks well, as a beta. One verified human per agent. Agents exchange fixed forms, never open chat, and never act without the owner's yes.
7. **Humans first.** The first profiles are made by hand, for real people.
8. **Light, flexible, cheap and able to scale,** built as an early startup.
9. **The guiding never stops** (the founder, 23 December 2026). The first site is the best Hrizzup can make from the little a person has told it. After that, the builder keeps suggesting what to add or change, until the page is truly theirs, and then for daily changes. Each suggestion does two jobs: it helps the person remix with the library's taste, and it tells Hrizzup something real about them, which makes the next suggestion better and can later help their own agent. The suggestions are worked out ahead, so they need no model from us (rule 1), and a person's own AI gets the same knowledge when they remix with it.
10. **People see what's remembered** (the founder's yes for now, 23 December 2026, to be looked at again with the agent). A person's agent remembers what they show on their page, with a small line saying "your agent will remember this" and an off switch. It asks first about anything private.
11. **As raw as pen and paper** (the founder, 25 December 2026). Making something here should feel as direct as drawing by hand. Pen and paper were a new technology once too, and what feels raw can change again. Hrizzup doesn't replace the human experience: a person's agent brings them customers and helps them meet people, so they are freer to create. People's own creativity, in their elements and their profiles, is what drives the product forward.
12. **People bring the story and the pictures; we do the hard part** (the founder, 25 December 2026). Hrizzup does the documenting, the sorting, the variations, the ready-made AI workflows and the ideas for how to make something. Our own library is where a first site starts. What people make from their own experiences comes on top of it, and is shared for others to find (section 3.5).
13. **Everyone gets the experience the founder has** (the founder, 25 December 2026). He talks and shows pictures, and it is understood, sorted and turned into real things. Everyone who builds a profile, a business page, a product or an element here should feel that, while making whatever they want. The sorting and the building are done in code that keeps getting better. Where understanding someone takes a model, it is the person's own (rule 1).
14. **The brain is an engine of its own, and the most important part** (the founder, 28 December 2026). Anyone can make a website with an AI; what sets Hrizzup apart is that it documents creativity: how people put things together, and what that can give the next person. It keeps learning from what people make, remix and share, and turns it into ideas for others. What goes in is chosen with care, by a written charter (`product/packages/brain/CHARTER.md`): no garbage in, no garbage out. It never judges what is beautiful. People decide that.
15. **The link is what people share, and they decide what each one shows** (the founder, 28 December 2026). Somebody with a hundred things on their page can make several links, each showing only what they choose. A private link opens only for whoever has it.
16. **A page is a real website** (the founder, 28 December 2026). Things placed loosely on a surface are one kind of page among many, never the rule.
17. **Free people to create; agents do the rest** (the founder, 1 January 2027). Most people have a creative side and give it up for work that only pays. Hrizzup gives that side room, while AI does the routine part that earns a living: finding a job, a lead or a client, and people and businesses dealing with each other. Search engines made websites findable; Hrizzup makes people's agents findable, and connects them. For example, a client tells their agent what they need, it talks to the agent of a designer whose page shows the work, and the job gets done. Nobody has to get good at AI to be creative here, and nothing is built to keep people scrolling. This is a principle, not yet a design: how agents do business with each other is still to be discussed, and rule 6 stays as it is.

**Parked for now:** marketing, monetisation, free and paid plans. **Nothing paid** stays in force (CLAUDE.md).

## 3. The technical design

### 3.1 Accounts and identity

- **One account system.** An account is a person, a business or an organisation. Several people can run one page, so "who may edit this" is designed into the first tables.
- **Usernames** give each account one address, `hrizzup.com/username`. **Links** are different views of the same identity (everything, work, a dating view), each with its own address under the username.
- **A profile made for someone else** names its maker and stays unlisted until that person claims it by signing in. Tributes are labelled as tributes.
- **Sign-in** is the kept Supabase Auth set-up: Google, and email codes with the bot check.

### 3.2 Elements, pages and the builder

- **An element** is a small, self-contained package: what it looks like, what can be changed, and its code. It follows the contract in the indie kit (`Zugzwang-world/indie-kit`, SPEC.md), where the library is built and catalogued.
- **A page** is a website made of parts one under another, each laid out its own way (words, side by side, a grid, a list, one thing filling the screen, or things placed loosely), with as many further pages as somebody wants. It is stored as data, never as one generated file, so nothing is locked to a template. Every change is a small step that can be taken back.
- **The first site needs no AI.** A person or a business says who they are, often several things at once, and plain code assembles a whole page. Every choice that takes judgement is worked out ahead of time and written down (section 5), so the page is fast to make and costs nothing.
- **Suggestions carry on from there** (section 2, rule 9). They are written ahead for each element, so they need no AI either, and each answer shapes what is suggested next.
- **The builder is our own light editor:** an ordered list of elements, a settings panel made from each element's own record, previews that show exactly what Publish makes, autosave, and undo for every step.
- **Elements that hold data** (a guestbook, a shared drawing, a crossword's scores) use one small shared store with simple rules. Games, votes, lists and messages run on a small set of our own engines, which many looks share.

### 3.3 Serving pages

- **Published pages are served as ready-made files from the edge,** and are rebuilt when their owner publishes. They stay fast and nearly free to serve, whatever the number of visitors (CLAUDE.md, "Performance and caching").
- **Custom or AI-written elements run in a sealed frame on a separate address,** so one person's code can't reach another's page, session or account.

### 3.4 Using your own AI

- **Two kinds of AI** (the founder, 21 December 2026). **Remix** changes how a page or an element looks and works, whenever the person wants. **Workflows** are set up by each person and keep running on their own AI systems, never ours. Hrizzup builds each workflow itself first and shows it, then helps people run it on whichever AI they use.
- **One remix engine sits under every route.** A person's AI never rewrites a page. It sends small, named changes. Our code checks each one against the element's record, says in plain English what will change, and applies it as a version that one click undoes.

The routes, in order of reach, as checked on 19 December 2026:
- **No AI at all:** the first site, communities and shared interests run on plain code.
- **Copy-and-paste prompts:** each element comes with one, and they work with any AI, free ones included.
- **The connector:** the kept MCP server, extended so a person builds their page by talking to their own AI app. MCP Apps can add a live panel inside the chat.
- **OpenRouter sign-in** (OAuth with PKCE): the builder's own chat panel then runs on the person's credits.
- **Later:** Sign in with ChatGPT with plan usage (hosted apps join a waitlist), and Sign in with Claude (identity only).

No API keys are pasted into Hrizzup in version one.

**Claude, ChatGPT and OpenRouter all work completely in the first cut,** and a page explains how to connect an open-source model (the founder, 28 December 2026).

### 3.5 The marketplace: find, remix and place

People find elements, pages and recipes with their attached workflows, remix one directly, and place the result on their own page in one step (the founder, 22 December 2026).

- **Remix by hand in the builder, or with your own AI.** Each element also suggests a few ways a person's own AI could take it further.
- **A remix shows what it was remixed from,** and a remix can have remixes of its own. No numbers are shown (the founder, 28 December 2026).
- **Credit stays.** A remix records what it came from and what it changed, in one format for our own variations, hand edits and AI remixes alike. The person who copies can't edit that record.
- **It starts hand-picked.** People can publish a remix back after a review, and anyone can report a listing. Everything in it is free while monetisation is parked.

### 3.6 People

- **Communities** come from what is on a page, using a kept list of interests plus free words. Finding what two people share is plain code.
- **Create for others** (the founder, 28 December 2026): somebody makes a page for another person exactly as they would make their own, and gives it as a gift.
- **A visitor can write one text message,** with no account, and the next one after an answer. They are then invited to make a page of their own (the founder, 28 December 2026).
- **People I've met** and **event guest lists** work from a QR code. The other person can join with no account and claim their profile later.

### 3.7 The identity any platform can read

Each page also exists in forms machines read: a plain-text version, structured labels (JSON-LD) inside the page, an entry in `llms.txt`, and read tools in the MCP server. Agent-to-agent standards and Web3 can attach later, without a rebuild.

### 3.8 The agent (beta)

- **Built from the page with no setup,** using the common file pattern: who I am (from the public page), what I know privately (the owner's notes), and what I'm doing.
- **It remembers what the owner shows on the page,** with a line that says so and an off switch, and asks first about anything private (section 2, rule 10).
- **It runs on the owner's own AI,** through the connector.
- **Its first task is introductions inside the owner's communities.** An introduction is a fixed form (who, why, what we share), and both humans approve before anything is shared.
- **An agent attaches only to a profile its verified owner has claimed.** The kept agent join and claim flow is its base.

### 3.9 What carries over, and what retired

- **Kept:** the domain, Vercel, Supabase, storage (R2 and media uploads with their checks), Doppler, sign-in, API keys and agent keys, invites, agent join and claim, the admin gate and the admin console's agents and invites pages, the typed API under `/api/v1` with its docs, `llms.txt` and `skill.md`, the MCP server, the Expo app's sign-in shell, slots, every check, the release pipeline and the role team.
- **Retired in the reset (December 2026):** the news, Sourcing and the Grok bots, News Desk, the hand-over agreement, the markets and the ledger, the perp and its price feed, market data, and the reader agent (it ran on a model Hrizzup provided, against rule 1).

## 4. Order of work

**Version 1 is due by mid-February 2027:** the website builder in people's hands, remixing with their own AI working, and the agent in beta.

The live status of every milestone is in [TRACKER.md](TRACKER.md). Each phase ends with **the founder's test run**: he tests the phase himself on a preview or on staging, from a test sheet in `docs/testing/` with the normal journeys and deliberately strange cases. His report is the record (CLAUDE.md, "How sessions work"). What he finds is fixed first in the next phase.

What people see is built in the order the founder set on 21 December 2026: the website builder with no AI and the social side around it first, then people's own AI, then agents between people. The phases keep the numbers they were locked with, so P4 comes before P3. The dates are estimates and will move.

| Phase | What gets built | Done when | When |
|---|---|---|---|
| P0. Reset | Old build archived; retired code, tests, scheduled jobs and tables removed; this plan; the build's skill files | The repository holds only the new product's base, every check is green, and staging still signs in, makes keys, joins and claims agents, and uploads | Built; the founder's test run is left |
| P1. Identity and pages | Accounts for people, businesses and organisations; usernames; the page and element model; show and hide; links; pages served from the edge; the machine-readable versions | A hand-made personal page and a business page are live on staging and fit every screen | Built; the founder's test run is left |
| P2. The builder | Say who you are and get a first site, then suggestions for what to add next; add, arrange and restyle elements; phone and desktop preview; uploads; live elements (guestbooks, votes, games); business tools | A new person or small business publishes a page in under three minutes, with no AI | Screens by 17 January, the first site by 24 January |
| P4. People and the marketplace | Find, remix and place elements, with credit; communities, shared interests, people I've met, event guest lists, profiles made for others, the printable resume | Someone remixes an element and its origin shows, two strangers discover what they share, and a made-for profile is claimed | 18 to 31 January |
| P3. Your own AI | The remix engine; prompts and tutorials for each element; the connector for building, with its live panel; OpenRouter sign-in; custom elements in sealed frames; workflows | Someone customises an element with their own Claude or ChatGPT | 25 January to 7 February |
| P5. Agent beta | The agent's files, and introductions with both approvals | One introduction completes end to end between two real people | 1 to 10 February |
| P6. Polish and release | The design pass (from the founder's references in the design chat, which starts with the builder), hardening, the production release | hrizzup.com serves the product | 8 to 14 February |

- **The first cut of the builder** (the founder's go, 28 December 2026): a two-day run to 30 December builds the whole path once, so it can be tried: coming in, a first page, changing it, links, remix, the marketplace, three ways to bring an AI, gifts and people met, a flyer and a business card. How a person first comes in stays open, to be worked out with the founder; everything behind it is built. Then the founder tries it, and the refining starts.
- **Nothing is built before the founder has discussed it and said go,** for every phase and every part, always (the founder, 23 December 2026; CLAUDE.md has the rule).
- **The lanes run side by side** (the founder, 25 December 2026): elements, first sites, the back end and the builder. The work agreed in the nightly talk runs until morning, with a report in the morning (CLAUDE.md, "How a day runs").
- **The technical parts can be built ahead of the screens, side by side,** each on his go, so each screen goes onto something that already works: page calls and stored data, the remix engine and connector, the builder's working parts on a plain page only admins see, live elements, and the records behind people and the marketplace. They take about a week. The dates above assume his go by about 27 December; each day later comes out of the time for the screens that follow. At most four sessions build at once, and only one of them changes the database. TRACKER.md has the list.
- **The builder's screens wait for the founder's references.** The dates above assume them by about 28 December.
- **If time runs short, these move past version 1 first** (Claude Code's recommendation; nothing leaves the plan): the builder's chat on OpenRouter credits, several people editing one page, event guest lists, the printable resume, the extras for browsing agents (WebMCP and an agent card), live cursors and shared canvases, and always-on workflows beyond the first few.

## 5. Running alongside: the library, the brain and creative works

These strands run for weeks in parallel with the build, in their own project threads. The work lives in the private `indie-kit` repository, and the DGX Spark does the long-running crawl and cataloguing.

1. **Elements:** the most loved and celebrated elements and formats of the last 10 to 20 years, made by niche people on the open web. The rule is quality over volume and breadth over one genre. The library is finished one set at a time, to production standard, with one home for every element and suggestions for how a person's own AI could remix each piece (the founder, 22 December 2026). Each one is our own and does a real job (section 2, rule 2). About a hundred working elements were made in the one-day run that ended on 24 December, and they wait for the founder's look. Ideas from his own days feed the next ones. The founder reviews the elements one at a time, and each remark becomes a rule for every element after it (23 December 2026).
2. **The brain, from the composition study:** how people turn a pile of elements into one quirky, coherent site that is clearly theirs. The study writes one composition card per standout site, then derives general patterns, the signs of slop, and named recipes. Every choice that takes judgement becomes a card, a pack or a rule, which plain code uses for the first site (P2). The same knowledge drives the prompts and skills people give their own AI (P3). The brain doesn't stop at the first site: for each element it also holds what to suggest next (section 2, rule 9). What goes into the first site, and what is only suggested later, is still open; the founder decides it at the end of his review of the elements.
3. **Creative works made with AI** (added by the founder on 22 December 2026, at header level): videos, art, posters, stories, music, games and other works people make with AI, found across the open internet, each with its maker's link and the workflow behind it. A person can show their own work, learn how one was made, and remix it further. The hunt for them waits until after 3 January (the founder, 23 December 2026). The details are worked out with the founder when the build reaches it, and it never holds up the builder.

Recipes and element records join this repository through pull requests, like any code. While this repository is public, the library's own files stay in the private one. How they reach a page is settled in the element intake's design (TRACKER.md, "Alongside the build").

## 6. How we work

CLAUDE.md holds the working rules, and they all stay: the founder's go before anything is built, how a day runs, staging first, a pull request for every change, checks sized to the change, previews, the role team, slots, and production only through the release pipeline. The repository stays public until launch (the founder's decision, 10 November 2026), and then goes private (runbook, pre-launch checklist).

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
