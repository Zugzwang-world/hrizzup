# Lane E: the front, coming in, the marketplace, print

The builder's two-day run, 28 to 30 December 2026. This lane also carries out how Hrizzup's own screens look.

## Done

- **E1, the parts of our screens** (`product/web/components/ui`, shown with every state on `/sandbox/ui`), [#241](https://github.com/Zugzwang-world/hrizzup/pull/241): buttons, fields, drawer, dialog, switch, pick, tabs, slider, toast, tip, tag, codes to scan, the bar on top, the empty, waiting, failed and offline states, 41 icons of our own, and one typeface. The values are in `product/web/app/globals.css`, once.
- **A page's own typeface is asked for ahead,** [#253](https://github.com/Zugzwang-world/hrizzup/pull/253), so no page's words jump when it arrives.
- **E2, the front in three parts** (`/home`, and `/` everywhere but on production): the journey, made with Hrizzup, made for somebody else. A search by name, trade or town. What stands where is data (`components/wall/wall.ts`).
- **E3, coming in** (`/start`, `/start/gift`): the questions are data (`components/start/ways.ts`), so another way in, a survey or a profiler needs no new code. Three first pages, and the chosen one is really kept, without an account; a photo follows it and can be sent again.
- **E4, twelve example pages** (`product/web/examples`): eight people, four organisations and businesses, two of them gifts, two who have met. Invented, and marked so wherever they stand.

## Doing

- E5, the marketplace on the real shelf, with "Put it on my page". E6, the flyer, the business card and the share picture; their photographs and the PDF are lane G's.

## Next

- "How it was made" and "Take this look" on the front's pages, once the marketplace is there.
- The front's three parts from `wall.get`, the first pages from `@hrizzup/first`, and the examples as published pages in the database, as each of them lands. One example with six links, three with core elements.
- "Remixed from", offering one's own, and the front again with fresh eyes every six hours.

## Decisions

- **One file per part, no barrel file:** a page then loads only the parts it uses.
- **Our values apply under `.workshop` only** (`Screen` puts it there), so the holding page, the legal pages and the sandbox keep their look.
- **`toast()` lives outside the client component** that shows it, so any file may call it.
- **A drawer is the browser's own `<dialog>`:** focus, Escape and the layer on top come with it. With `beside` the page behind it stays alive.
- **The front stands at `/home`, and a rewrite puts it at `/`** everywhere but on production, whose holding page isn't touched.
- **Answers and the photo stay in the browser tab** until somebody chooses a page. A photo too large for the tab's store still goes on the page; only a reload would lose it, and the screen says so.
- **What somebody types is cut to what a page can hold** where the answers are read, so no answer can make a page that can't be kept.
- **The front's pages wait while a mouse or the keyboard rests on them,** and don't turn at all for somebody who asked for less movement.

## Open

- Nothing.
