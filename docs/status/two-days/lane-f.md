# Lane F: the brain

The independent engine that knows how pages are put together and offers the next possibility (`product/packages/brain`). It never calls a model, never judges beauty, and never holds a person's words or pictures. It serves the product's rules 9 to 13 (PLAN.md, section 2).

## Done

- **The charter** (`product/packages/brain/CHARTER.md`): what the brain is for, what it may know, how it learns and forgets, who may change it. Attacked line by line by a second reader. `charter.test.ts` fails when a numbered line has no test; lines whose part isn't built yet are listed there, and the list only gets shorter.
- The design of the gate, the store and the learning (`docs/brain/design.md`).
- The package with a working version of every call: `suggest` and `take` (ideas, carried out as the builder's own steps), `pick` and `fits` (first pages), `concepts` (four varied ones), `order` and `near` (marketplace), `sort` (something new gets its card at once), `brief` (for a person's own AI), `tasteOf` (what we believe about a page's owner, every line shown). A card for every finished element.

## Doing

- The book of moves, each read by a second pair of eyes.

## Next

- The gate and the database's own schema, sorting compared with our written cards, learning in versions, the console page, the proof.

## Decisions

- The brain reads a page by its shape (its own narrow type) and imports nothing from the site, so it can be switched off or replaced alone.
- An idea is data; `take` turns it into finished steps at the moment it is tapped, because the page may have moved on by then.
- Chance is repeatable: the same page and seed give the same ideas, so nothing changes under a finger and a remark can be traced.
- A pattern is data too, written or learnt, and always names what it stands on.

- The brain learns from published pages alone, so "tried and thrown away" is not something it can know. A way that people take off again is offered less; a way they find by themselves is offered more.
- One person's single idea is never handed on. A way needs ten people from three parts of life who found it on their own.
- An idea of ours that somebody takes never counts as somebody finding it, so the brain can't learn from its own echo.
- The gate makes its digest from fixed words inside the publish itself, so nobody's words, not even an element's name, can reach the store.

## Open

- The product has no rule about age yet. The brain treats every page by its strictest rule; the founder decides the product's before launch.
