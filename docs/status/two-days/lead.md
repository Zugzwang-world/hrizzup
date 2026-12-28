# The lead: the page's format, the calls, and joining the lanes

The builder's two-day run, 28 to 30 December 2026. It serves the product's rules 9 to 13 (PLAN.md, section 2): pages are websites made of bands, whatever must work for everybody runs on plain code, and a person decides what is beautiful.

## Done

- **The page as one document** (`product/packages/page`): rooms, bands, things, lists, facts, looks and links; every change is a small step that can be taken back to the letter (10,000 random changes in every test run); the check on a page; what a link shows; the page's words in reading order. Fourteen things of the page's own (`own/title` to `own/list`), written like any element.
- **One record for every element:** `@hrizzup/shelf` (lane C's) holds the shape once, and the page package reads it.
- **The builder's calls** (`product/web/lib/studio`, `/api/studio/<name>`): each with its input checked, a stand-in store in a folder so every screen can be built before the database is there, and a draft in the browser that saves by itself, works offline and settles two devices at once.
- **Three seconds** for a change to reach every visitor (`docs/design/pages-t19.md`, Set B).

## Doing

- Joining the lanes on `main`, and playing the whole path on a phone and a laptop.

## Next

- Hour 14: saving, publishing and links on the test site. Hour 24: remix, marketplace, three ways to bring an AI. Hour 34: front page, gifts, people met, print. Hour 42: everything played through.

## Decisions

- **A step is taken back by its opposite,** never by a copy of the page, so two people, two devices and an AI can each take back only their own.
- **What no visitor may see is taken out on the server,** never hidden in the browser.
- **The stand-in store never runs on a deployed site:** it answers only on a developer's own machine, with `STUDIO_STORE=memory`.

## Open

- Nothing.
