# Lane F: the brain

The independent engine that knows how pages are put together and offers the next possibility (`product/packages/brain`). It never calls a model, never judges beauty, and never holds a person's words or pictures. It serves the product's rules 9 to 13 (PLAN.md, section 2).

## Done

- **The charter** (`product/packages/brain/CHARTER.md`): what the brain is for, what it may know, how it learns and forgets, who may change it. Attacked line by line by a second reader. `charter.test.ts` fails when a numbered line has no test; lines whose part isn't built yet are listed there, and the list only gets shorter.
- The design of the gate, the store and the learning (`docs/brain/design.md`).
- The package with a working version of every call: `suggest` and `take` (ideas, carried out as the builder's own steps), `pick` and `fits` (first pages), `concepts` (four varied ones), `order` and `near` (marketplace), `sort` (something new gets its card at once), `brief` (for a person's own AI), `tasteOf` (what we believe about a page's owner, every line shown). A card for every finished element.

- **The book of moves** (`src/knowledge/book/`): 269 moves in 18 themes, each with its reason, written as one line of plain rules and read by a second person against the 24 invented pages it is tried on. More than half ask something real. Tests hold it: every move can be carried out somewhere, no line is empty or false, no word like "best" or "beautiful".
- **Ideas from the elements themselves:** an open place inside an element that asks its owner something becomes an idea.
- **What fits whom:** a list pours into a finished element when enough of its lines have what the element shows; an element whose pictures show one subject is offered to nobody else without pictures of their own.

## Doing

- The gate, the digest and the database's own schema.

## Next

- Sorting compared with our written cards, learning in versions, the console page, the proof.

## Decisions

- The brain reads a page by its shape (its own narrow type) and imports nothing from the site, so it can be switched off or replaced alone.
- An idea is data; `take` turns it into finished steps at the moment it is tapped, because the page may have moved on by then.
- Chance is repeatable: the same page and seed give the same ideas, so nothing changes under a finger and a remark can be traced.
- A pattern is data too, written or learnt, and always names what it stands on.
- A move that fits every page comes up least: an idea should feel meant for this one.
- What somebody told us and no visitor can see yet comes before everything else.
- Elements are named by our own element names alone, without the site that inspired them.
- The brain reads the shelf as lane C keeps it (`{ cards, get }`).
- The brain learns from published pages alone, so "tried and thrown away" is not something it can know. A way that people take off again is offered less; a way they find by themselves is offered more.
- One person's single idea is never handed on. A way needs ten people from three parts of life who found it on their own.
- An idea of ours that somebody takes never counts as somebody finding it, so the brain can't learn from its own echo.
- The gate makes its digest from fixed words inside the publish itself, so nobody's words, not even an element's name, can reach the store.

## Open

- The product has no rule about age yet. The brain treats every page by its strictest rule; the founder decides the product's before launch.
