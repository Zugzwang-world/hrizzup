# Pastel shop with tabbed boxes
A pastel layout-shop home page: strip header, folder tabs, status panel, product cards, project table, news, letter form, button wall and a poll.

## What it is
A starter home page for someone who sells (or gives away) website layouts. Everything sits in thick-outlined pastel boxes stacked in one column, under a scrolling picture strip and five folder tabs. Butterflies fall and faint scanlines sit over the page; both can be switched off in the footer.

## Seen on
[itinerae.shop](https://itinerae.shop) - borrows its structure and mood: a strip header, a five-tab in-page nav, a status panel and stacked boxed sections. This is an original rebuild with invented name, copy and art.

## Anatomy
- `.ik-pastel-shop-tabbed-boxes` - root and page shell, holds the tokens
- `__fx` - falling shapes layer (`falling-shapes`); `__scan` - scanline layer (`scanlines-crt-overlay`)
- `__header` with `__strip`, `__title`, `__tagline` - the picture strip and site title
- `__nav` with `__tab` - five muffin folder tabs (`navbar-folder-tabs`)
- `__status` - open/closed lines and follower button (`status-mood-widget`)
- `__shop` with `__gallery`, `__item`, `__thumb`, `__tag`, `__actions` - product cards (`layout-product-gallery`)
- `__projects` with `__table`, `__bar` - the project status table (`progress-goal-bars`)
- `__updates` with `__log` - dated entries with cat icons (`changelog-update-log`)
- `__contact` with `__form` - name, email, url, message (`mailbox-leave-letter`)
- `__buttons` with `__wall`, `__btn`, `__mini` - 88x31 and 32x32 buttons (`button-wall-88x31`)
- `__poll` with `__results` - a vote widget (`poll-vote-widget`)
- `__footer` with `__switches` - copyright and effect switches

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | text colour (keep it dark for contrast) |
| `--ik-accent`, `--ik-accent-2` | main pink and lilac accents |
| `--ik-mint`, `--ik-butter`, `--ik-sky` | tab and heading highlights |
| `--ik-border` | outlines and hard shadows |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-pixel` | headings, body, labels |

Slots: the site name and tagline, each tab label (and its `data-ik-target`), the status lines, product cards, project rows, news entries, the poll question, and `data-ik-butterflies` (how many fall).

## Behaviour
Tabs scroll to their box, flash it and mark themselves current. "view demo" toggles a wireframe on a card. Follow, the poll vote and the two effect switches are remembered in `localStorage` under `ik:pastel-shop-tabbed-boxes`. The letter form never leaves the page; wire it to a form service. With reduced motion there are no falling shapes, no strip scroll and no hopping icon.

## Accessibility
Real links, buttons, labelled fields and a table with header cells. Poll results and the sent notice are announced politely. Decorative layers are `aria-hidden`; effects can be turned off. Text is dark plum on light pastels.

## Remix ideas
- A moody plum-and-black version with bat shapes falling instead of butterflies.
- Turn the shop boxes into a zine or print-shop catalogue with price tags.
- Swap muffins for tiny planets and make the strip a night sky for a space-themed shop.
