# Guestbook moved note
A leather guestbook cover with a taped sticky note saying the guestbook has moved, a stepped loading bar and one link, beside an ink pot and a torn slip of the last entries signed in the old book.

## What it is
The stub left at an old guestbook address. Instead of a blank page it is the closed book itself, with a sticky note pointing visitors to the new location.

## Seen on
- [thenitpickycat.neocities.org/guestbook](https://thenitpickycat.neocities.org/guestbook): a guestbook page that is only a stub saying it redirects to the guestbook's new place.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-guestbook-moved-note` - root
- `__book` - the leather cover, with `__corner` gold corners, `__gold` title and `__gold-sub`
- `__note` - the sticky note: `__tape`, `__heading` with animated `__dots`, `__text`, `__link`
- `__bar` / `__fill` - the stepped loading bar
- `__desk` - the row holding the book and `__side`, which wraps to a column on phones
- `__side` - an inline-SVG quill and `__ink` pot, and the torn `__slip` listing the last `__entries` from the old book

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-serif` | note and cover fonts |
| `--ik-leather`, `--ik-leather-dark` | cover |
| `--ik-gold` | lettering and corners |
| `--ik-note`, `--ik-note-ink` | sticky note |
| `--ik-link` | link and bar colour |
| `--ik-tape` | tape |
| `--ik-fill-time` | loading bar loop |

Slots: cover title, note heading, note text, the link, the last-entries slip.

## Behaviour
Pure CSS. The dots and the bar loop to suggest forwarding; they do not navigate. A real stub would add a meta refresh in the page head or `location.replace` after a short delay. Reduced motion freezes both.

## Accessibility
The link is the real way on. Decorative bits are `aria-hidden`; text contrast is above 4.5:1 on the note and the cover.

## Remix ideas
- A pastel diary with a heart-shaped lock and a pink note.
- A hotel front-desk bell and a card reading "we have moved".
- A green terminal `cd /guestbook-new` printout.
