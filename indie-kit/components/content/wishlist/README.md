# Wishlist
A gift wishlist of ruled cards where visitors tick an item and it gets a CLAIMED stamp, remembered on their device.

## What it is
A birthday or holiday wishlist so friends can say "I've got this one". Claimed cards get struck through and stamped.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ghostingpen.net](https://ghostingpen.net/inventory/) - Wishlist as one inventory section.

## Anatomy
- `.ik-wishlist` - root and tokens
- `__head`, `__title`, `__sub`, `__count` - header and live tally
- `__list` and `__item` - cards with `__tag`, `__name`, `__why`, `__price`
- `__claim` and `__box` - the label and checkbox (`data-ik-id` is its key)
- `__item--claimed` - added by script
- `__foot`, `__reset` - clear button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and handwritten fonts |
| `--ik-paper`, `--ik-card` | panel and cards |
| `--ik-text`, `--ik-accent` | text and title |
| `--ik-stamp` | stamp and check colour |
| `--ik-border` | outlines |

Slots: every item. Give each checkbox a unique `data-ik-id`.

## Behaviour
Ticking a box marks the card and updates the count. Ticked ids are saved in `localStorage` under `ik:wishlist`, so they stay on the visitor's own device only; a real shared wishlist would need a server. The reset button clears them. Reduced motion removes the stamp animation.

## Accessibility
Real checkboxes with labels, polite live tally, visible focus. Colour is never the only claimed signal.

## Remix ideas
- A baby-shower registry in pastels with duck stamps.
- A hacker "bounty board" with TAKEN labels.
- A pixel RPG quest log where claiming an item completes the quest.
