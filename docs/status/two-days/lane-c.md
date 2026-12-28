# Lane C: elements, and the first pages

The builder's two-day run, 28 to 30 December 2026. This lane puts every finished element on anybody's page, sealed, and makes three first pages from plain code.

## Done

- **C1, the frame** (`product/web/components/frame`): one element on a page. Its photograph stands there first; the element wakes in a sealed frame when it is near and there is room (three at a time on a phone, six on a laptop), sleeps out of sight, and is gone after a while. Everything it says goes through one door (`door.ts`) that trusts nothing. The page's own drawing uses it (`components/sheet/element.tsx`): whoever shows a page lays `<Frames>` round it with the message box, the full view and the studio's changes. Reviewed: 31 findings, all mended, each replayed in a real browser (an element that floods the page, never gets ready, asks for a height of 100,000, goes elsewhere, opens windows, tries to reach the page around it).
- **C2, the shelf** (`product/packages/shelf`): one record for each element (what a person can put in, how it can look, how a list is poured into it, what it needs), its cards for looking through, and the list of its files with their hashes for the gate. Written by the private library's packer.
- **C3, the words:** records for 76 elements, each with neutral first-day words, questions, sizes, and recipes for pouring a list in. A second reader looked at all 76 side by side: 62 were mended, none is held back.

- **Their final records:** new photographs of all 76 as AVIF, half the weight (about 38 KB on a phone). A list of what somebody loves and five photographs without names were poured into every element that takes them and looked at: recipes now say which lists and which photographs look meant. 21 elements turned from their narrow shape to their wide one at a width the frame had no rule for, and stood far too tall on a laptop: each width has its rule now, and a test holds them together.

## Doing

- C6, the first-page maker: it makes three pages in about a tenth of a second; now its faults, on thirty invented people.

## Next

- C4, what fits what. C5, the ways of coming in, as data. C7, thirty people, ninety pages, three rounds. C8, the core elements join.

## Decisions

- **On the site an element is called `small/<name>`** (core elements `core/<name>`, the page's own things `own/<name>`).
- **An element wakes only after a sign from the person** (a touch, a scroll, a moved mouse) or after eight quiet seconds, so a page loads as fast as if it held only pictures.
- **What a visitor does in an element becomes a message.** Pressing a loaf and writing a name plays as built, stays in that visitor's own browser, and opens the page's one message box with a first draft ("Please keep the round one for Ben"). They read it and send it, or don't.
- **A small element can't redraw while it runs,** so a change loads it anew behind itself and swaps when it is ready, at most twice a second. Core elements are told what changed.
- **Its walls, papers and materials belong to its look; the person's own things to its fill.** An element whose own pictures only suit some subjects says so (`bound`), so that nobody gets loaves under their songs.
- **The elements' shared scripts are served once** (`kit/small`), not in every element.
- **What has been served stays as it is for a year,** so a changed element gets a new version beside the old one.

## Open

- Nothing.
