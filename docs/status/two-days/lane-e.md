# Lane E: the front, coming in, the marketplace, print

The builder's two-day run, 28 to 30 December 2026. This lane also carries out how Hrizzup's own screens look.

## Done

- **E1, the parts of our screens** (`product/web/components/ui`, shown with every state on `/sandbox/ui`): buttons, fields, drawer, dialog, switch, pick, tabs, slider, toast, tip, tag, codes to scan, the bar on top, the empty, waiting, failed and offline states, 41 icons of our own, and one typeface. The values are in `product/web/app/globals.css`, once.

## Doing

- E2, the front in three parts, and `/start`.

## Next

- E3, the three first pages side by side. E4, twelve examples. E5, the marketplace. E6, the flyer, the business card, the share picture.

## Decisions

- **One file per part, no barrel file:** a page then loads only the parts it uses.
- **Our values apply under `.workshop` only** (`Screen` puts it there), so the holding page, the legal pages and the sandbox keep their look.
- **`toast()` lives outside the client component** that shows it, so any file may call it.
- **A drawer is the browser's own `<dialog>`:** focus, Escape and the layer on top come with it. With `beside` the page behind it stays alive.

## Open

- Nothing.
