# Lane C: elements, and the first pages

The builder's two-day run, 28 to 30 December 2026. This lane puts every finished element on anybody's page, sealed, and makes three first pages from plain code.

## Done

- **C1, the frame** (`product/web/components/frame`): one element on a page. Its photograph stands there first; the element wakes in a sealed frame when it is near and there is room (three at a time on a phone, six on a laptop), sleeps out of sight, and is gone after a while. Everything it says goes through one door (`door.ts`) that trusts nothing. The page's own drawing uses it (`components/sheet/element.tsx`): whoever shows a page lays `<Frames>` round it with the message box, the full view and the studio's changes. Reviewed: 31 findings, all mended, each replayed in a real browser (an element that floods the page, never gets ready, asks for a height of 100,000, goes elsewhere, opens windows, tries to reach the page around it).
- **C2, the shelf** (`product/packages/shelf`): one record for each element (what a person can put in, how it can look, how a list is poured into it, what it needs), its cards for looking through, and the list of its files with their hashes for the gate. Written by the private library's packer.
- **C3, the words:** records for 76 elements, each with neutral first-day words, questions, sizes, and recipes for pouring a list in. A second reader looked at all 76 side by side: 62 were mended, none is held back.

- **Their final records:** new photographs of all 76 as AVIF, half the weight (about 38 KB on a phone). A list of what somebody loves and five photographs without names were poured into every element that takes them and looked at: recipes now say which lists and which photographs look meant. 21 elements turned from their narrow shape to their wide one at a width the frame had no rule for, and stood far too tall on a laptop: each width has its rule now, and a test holds them together.

- **C6, three first pages** (`product/packages/first`, [#268](https://github.com/Zugzwang-world/hrizzup/pull/268)): plain code makes three whole pages from somebody's answers, in about a fiftieth of a second here. They differ in shape, colours, typeface and photograph, and every word on them is the person's own. The start screen shows them, their elements awake with the person's own things in them. Fourteen shapes, thirty-five parts and thirty looks are written as data; what makes a page look made by nobody is a list of rules (`rules.ts`), and on whose page an element belongs is a list too (`suits.ts`).
- **C7, round one:** thirty invented people, ninety pages, looked at by a judge who hadn't written the rules: 30 without a fault. The commonest fault was an element that didn't belong to its owner, then things cut on a phone, then somebody's own photograph served badly. Each kind is a rule now, never a mended page.

- **C7, round two:** the ninety pages again, with five judges: 43 without a fault. What came back most, and what it became: the first-day words of an element that waits sounded wrong under a firm's name (such an element now needs to do something its owner asked for, and jokes stay on a person's page); photographs came out cut or tiny inside an element (only elements that show them whole take them); two things on one page asked for a message (one is enough); an element came back on a second of the three pages (never now); a lone word stood under a name like a label. Ten elements were mended as second versions.

- **C8, eight core elements join** ([#277](https://github.com/Zugzwang-world/hrizzup/pull/277)): release, recipe, shop window, case study, set, look book, shelf and photo story have their records, photographs and files, and can stand on any page. Three of them open a first page as large as it is wide, with the person's name and photographs in them; the shelf takes what somebody loves. Until one wakes, its owner's own name and photographs stand in its place, never the example it was photographed with.
- **Nothing on a first page waits to be filled in** ([#277](https://github.com/Zugzwang-world/hrizzup/pull/277)): an element stands there only if it can say something of its owner's, because a visitor never sees one nobody has written in. What somebody wants from their page fills a board, a plate of doorbells, a lift or cards to ask about. A test holds every made page against the same page as a visitor sees it.

## Doing

- C8, the core elements' full view at an address of its own, and players of other sites for a set.

## Next

- C7, round three, judged as a visitor sees the pages. C5, the ways of coming in, as data. C4, more kinds of lists poured into every element. One more packing of all 76, with first-day words of their own for a business.

## Decisions

- **On the site an element is called `small/<name>`** (core elements `core/<name>`, the page's own things `own/<name>`).
- **An element wakes only after a sign from the person** (a touch, a scroll, a moved mouse) or after eight quiet seconds, so a page loads as fast as if it held only pictures.
- **What a visitor does in an element becomes a message.** Pressing a loaf and writing a name plays as built, stays in that visitor's own browser, and opens the page's one message box with a first draft ("Please keep the round one for Ben"). They read it and send it, or don't.
- **A small element can't redraw while it runs,** so a change loads it anew behind itself and swaps when it is ready, at most twice a second. Core elements are told what changed.
- **Its walls, papers and materials belong to its look; the person's own things to its fill.** An element whose own pictures only suit some subjects says so (`bound`), so that nobody gets loaves under their songs.
- **The elements' shared scripts are served once** (`kit/small`), not in every element.
- **An element stands on a first page only where it belongs:** a bag tipped out on a bed is one person's, never a firm's; beside a loss only quiet ones; at most one that still waits for something of its owner's (two where there is only a name). A page that says less is better than one that says something wrong.
- **A whole sentence somebody loves is their words,** not a name in a list: longer than 32 letters it stands as a sentence of its own.
- **What a person loves stands on a page once:** in an element, as a list, or in the line under the name.
- **What has been served stays as it is for a year,** so a changed element gets a new version beside the old one.

- **"Either of these is enough":** an element may start with one of several things (`titles|items`), so a shelf filled from a list counts as filled.
- **A page with one part gives it the whole window;** where nothing goes from edge to edge, the calm part nearest the end gets a colour of its own.

## Open

- The shop window's four CC BY parts name their makers in its record; the page has no place yet that shows it. It comes with the full view.
