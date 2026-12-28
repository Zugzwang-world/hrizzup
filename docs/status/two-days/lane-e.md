# Lane E: the front, coming in, the marketplace, print

The builder's two-day run, 28 to 30 December 2026. This lane also carries out how Hrizzup's own screens look.

## Done

- **E1, the parts of our screens** (`product/web/components/ui`, shown with every state on `/sandbox/ui`), [#241](https://github.com/Zugzwang-world/hrizzup/pull/241): buttons, fields, drawer, dialog, switch, pick, tabs, slider, toast, tip, tag, codes to scan, the bar on top, the empty, waiting, failed and offline states, 41 icons of our own, and one typeface. The values are in `product/web/app/globals.css`, once.
- **A page's own typeface is asked for ahead,** [#253](https://github.com/Zugzwang-world/hrizzup/pull/253), so no page's words jump when it arrives.
- **E2, the front in three parts** ([#258](https://github.com/Zugzwang-world/hrizzup/pull/258); `/home`, and `/` everywhere but on production): the journey, made with Hrizzup, made for somebody else. A search by name, trade or town. What stands where is data (`components/wall/wall.ts`).
- **E3, coming in** (`/start`, `/start/gift`): the questions are data (`components/start/ways.ts`), so another way in, a survey or a profiler needs no new code. A whole sentence of somebody's own is kept whole (120 letters) and read as their words, not as one more thing in a list. Thirty made-up people went through it by script, all in under a minute at a person's pace. Three first pages, and the chosen one is really kept, without an account; a photo follows it and can be sent again.
- **E4, twelve example pages** (`product/web/examples`): eight people, four organisations and businesses, two of them gifts, two who have met. Invented, and marked so wherever they stand. Nine of them carry an element of the library that runs with its owner's own words and pictures, on the front too. One of them has six links, each showing another part of the same page (`/home/…/…`).
- **E5, the marketplace, first half** (`/market`): the real shelf of elements and the example pages, a sentence that narrows it down, and "Put it on my page" in two taps (`components/market/pick-up.ts`). One thing has a page of its own, where it runs, with the words and colours of whoever looks if they have a page (`alive.tsx`); they also see a shelf "For your page". `<SmallShelf>` is the same shelf for the studio's drawer. A page's look shows its whole way back to where it began ("Remixed from"), and `/market/give` lets others use one's own: it shows what goes along and what stays, and then waits for a yes.
- **E6, print** (`@hrizzup/print`, `/print`): ten layouts of an A4 flyer, five of a business card, four of a share picture, chosen by what a page has. `<ToPrint>` is the screen for the studio. The photographs of them, the PDF and the way a real page gets there are lane G's.

- **The pages below the front's first screen are drawn a screen and a half ahead** (`components/wall/glass.tsx`), so a quick thumb never meets an empty one.

## Doing

- The marketplace's and the wall's data, from the tables to the calls (`docs/design/studio-market.md`), taken over from lane A: what people made and offered on the shelves beside our own, an admin's yes, and the front's three parts from real pages.

## Next

- "How it was made" on the front's pages; an element's ideas as pictures; places for what the hunt brings home.
- Three examples with core elements, once those are on the shelf.
- The front again with fresh eyes every six hours.

## Decisions

- **One file per part, no barrel file:** a page then loads only the parts it uses.
- **Our values apply under `.workshop` only** (`Screen` puts it there), so the holding page, the legal pages and the sandbox keep their look.
- **Nobody fetches a whole page ahead of time** (`prefetch={false}` on links to the front and the studio): 110 KB for every visitor of every page.
- **What draws whole pages comes when it is needed:** in `/start` while the questions are answered, in the marketplace when somebody reaches for the button.
- **A look is given away without the photo behind the page:** that photo is its owner's.
- **`toast()` lives outside the client component** that shows it, so any file may call it.
- **A drawer is the browser's own `<dialog>`:** focus, Escape and the layer on top come with it. With `beside` the page behind it stays alive.
- **The front stands at `/home`, and a rewrite puts it at `/`** everywhere but on production, whose holding page isn't touched.
- **Answers and the photo stay in the browser tab** until somebody chooses a page. A photo too large for the tab's store still goes on the page; only a reload would lose it, and the screen says so.
- **What somebody types is cut to what a page can hold** where the answers are read, so no answer can make a page that can't be kept.
- **The front's pages wait while a mouse or the keyboard rests on them,** and don't turn at all for somebody who asked for less movement.
- **Taking something puts it at the end of the person's own page,** filled with their name, line and place, and with a list only where it belongs (the brain's `recipeFor` decides). A gift they are making is chosen only when they have no page of their own.
- **One wish has one ticket:** the step and the thing keep their ids over every try, so an answer lost on the way never puts a thing on twice.
- **What is printed is the page as its link shows it** (`shown()`): a flyer never says what the page keeps to itself.
- **A full sheet sets all its words smaller together** until everything stands on it, down to 60% on a flyer and 75% on a card. `/print/…?of=fullest` is the fullest page there can be, and a journey holds it to every layout.

- **An example's pictures are lent to its element** by an address of their own (`/files/example/…`): an element may load nothing but files, wherever it runs.
- **An element's frame loads only where one runs:** the shelves show photographs, and the frame's code comes with the first element that is looked at. That took 36 KB off `/market`.
- **The Screen check tries each size in two shares,** each with half of the pages and the same time limit: all pages together had come close to it in Safari's engine.

## Open

- Nothing.
