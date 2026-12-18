# Webring: character between arrows
A cute webring nav: arrows either side of a mascot.

## What it is
A pastel webring block. Previous and next arrows flank a round bunny mascot in a medal; each ring member gives the bunny a new colour and accessory. The current site is a link, with its place in the ring, and a "what's this?" button explains webrings.

## Seen on
- [foggybear42.site](https://foggybear42.site/) - a webring with previous and next arrows around a central character and a what's-this link. Ours is an original rebuild of the idea; the bunny and site names are invented.

## Anatomy
- `.ik-ring-character-arrows` - root nav (`data-ik-start`)
- `__arrow--prev`, `__arrow--next` - arrow buttons
- `__medal` and `__pal` - the medal and the inline SVG mascot, with `__acc` accessory groups
- `__now`, `__site`, `__count` - current member
- `__what`, `__help` - the explainer toggle

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ink` | font and text |
| `--ik-paper`, `--ik-border` | block face and frame |
| `--ik-arrow-a`, `--ik-arrow-b` | arrow gradient |
| `--ik-medal` | medal colour |
| `--ik-char`, `--ik-cheek` | mascot colours (written by the script) |
| `--ik-link`, `--ik-size` | link colour and medal size |

Slots: the `SITES` list at the top of script.js, the ring name, the help text.

## Behaviour
Arrows (and the left and right arrow keys when focus is inside) move round the ring and wrap. The mascot hops and changes outfit. In a real ring the arrows would be plain links to each member's address. Nothing is stored; reduced motion removes the hop.

## Accessibility
Arrow buttons have text labels, the member name sits in a polite live region, and the explainer button reports `aria-expanded`. Focus rings are thick and blue.

## Remix ideas
- A pixel-art cat with eight-bit hat swaps and a chiptune blip on click.
- A gothic ring with a raven and candle arrows.
- Add a "random" mascot dice between the arrows.
