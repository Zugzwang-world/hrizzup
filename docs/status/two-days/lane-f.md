# Lane F: the brain

The independent engine that knows how pages are put together and offers the next possibility (`product/packages/brain`). It never calls a model, never judges beauty, and never holds a person's words or pictures. It serves the product's rules 9 to 13 (PLAN.md, section 2).

## Done

- **The charter** (`product/packages/brain/CHARTER.md`): what the brain is for, what it may know, how it learns and forgets, who may change it. Attacked line by line by a second reader. `charter.test.ts` fails when a numbered line has no test; lines whose part isn't built yet are listed there, and the list only gets shorter.
- The design of the gate, the store and the learning (`docs/brain/design.md`).
- The package with a working version of every call: `suggest` and `take` (ideas, carried out as the builder's own steps), `pick` and `fits` (first pages), `concepts` (four varied ones), `order` and `near` (marketplace), `sort` (something new gets its card at once), `brief` (for a person's own AI), `tasteOf` (what we believe about a page's owner, every line shown). A card for every finished element.

- **The book of moves** (`src/knowledge/book/`): 269 moves in 18 themes, each with its reason, written as one line of plain rules and read by a second person against the 24 invented pages it is tried on. More than half ask something real. Tests hold it: every move can be carried out somewhere, no line is empty or false, no word like "best" or "beautiful".
- **Ideas from the elements themselves:** an open place inside an element that asks its owner something becomes an idea.
- **What fits whom:** a list pours into a finished element when enough of its lines have what the element shows; an element whose pictures show one subject is offered to nobody else without pictures of their own.

- **The gate, in code** (`src/learn/digest.ts`): a published page becomes fixed words and small numbers, and nothing else of it goes on. Twenty invented pages full of names, faith, illness and love prove it.
- **The learning** (`src/learn/`): what many people found by themselves becomes a way in our own words, after ten people, three parts of life and five days, and only when luck would do it less than once in a thousand times. Every version sits an exam on the invented pages. A real habit of four in ten shows at 100 to 400 people; luck alone puts a false one into about one version in a hundred.
- **Only what a hand really did counts:** every step is replayed, and only what is new after it is its maker's. One drag no longer makes a whole template somebody's own, nor does what an AI takes away or a link hides.
- `suggest` looks ahead, so that of every four ideas two ask and one is from far away, wherever the page has them.

- **The database's own schema `brain`:** one gate, one record a page under scrambled numbers, versions, strikes, and exact forgetting: after somebody leaves, the learner is handed the same bytes as if they had never been there. Attacked by a second reader and mended; 337 tests, seven of them with two sessions at once.

- **The site's side:** `tellBrain` hands a published page's digest over inside the very transaction that publishes it; the learning runs in the background of ordinary reads, a stretch at a time; the builder asks for the living version through `brain.live`; `/console/brain` shows admins what was learnt, on what, with a switch, a strike and a way back. Nothing is learnt until publishing calls `tellBrain` (lane A).

## Doing

- Sorting something new (built), better ideas and the proof: next pull requests.

## Next

- Ideas read on thirty first pages, the proof.

## Decisions

- The brain reads a page by its shape (its own narrow type) and imports nothing from the site, so it can be switched off or replaced alone.
- An idea is data; `take` turns it into finished steps at the moment it is tapped, because the page may have moved on by then.
- Chance is repeatable: the same page and seed give the same ideas, so nothing changes under a finger and a remark can be traced.
- A pattern is data too, written or learnt, and always names what it stands on.
- A move that fits every page comes up least: an idea should feel meant for this one.
- What somebody told us and no visitor can see yet comes before everything else.
- Elements are named by our own element names alone, without the site that inspired them.
- The brain reads the shelf as lane C keeps it (`{ cards, get }`).
- `digest` takes the page as its main link shows it, and the whole page beside it only to know which list a thing is filled from.
- A step that sets a whole list at once (a page chosen, an earlier version brought back) is nobody's handwork.
- The brake against sameness changes nothing in the written book today: its most frequent move comes up in 5 of 100 ideas, the limit is 8.
- The exam asks whether a visitor finds what a page was missing, whatever the idea is called, over 64 draws. A version that loses more than a tenth of that beside the written book stays out.
- The digest is told which keys the main link switches off, so a line somebody keeps back teaches nothing.
- The brain learns from published pages alone, so "tried and thrown away" is not something it can know. A way that people take off again is offered less; a way they find by themselves is offered more.
- One person's single idea is never handed on. A way needs ten people from three parts of life who found it on their own.
- An idea of ours that somebody takes never counts as somebody finding it, so the brain can't learn from its own echo.
- The gate makes its digest from fixed words inside the publish itself, so nobody's words, not even an element's name, can reach the store.

- A publish, a takedown and a deletion never wait more than about half a second for the brain, and never fail because of it. What it couldn't do at once it writes down and does first next time.
- The brain's tidy is its own hourly job, so nothing of somebody who left stays longer than a day.

- Only staging and production learn. A preview shares staging's database and may only make the brain forget, never teach it.
- A page taken off the web leaves a mark that it was cleared, so a publish that arrives late can't bring it back.
- The learning goes in stretches of a few seconds and picks up where it stopped, so no request ever waits for a whole run.

## Open

- The product has no rule about age yet. The brain treats every page by its strictest rule; the founder decides the product's before launch.
