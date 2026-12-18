# Scroll reveal
A photocopied zine whose articles, photos and quotes slide, stamp or spin in as you scroll them into view.

## What it is
The "things appear as you reach them" effect, kept inside a scroll box so it works in any layout. Each block picks its own entrance: rise, slide from the left or right, stamp down, or spin in. Blocks that arrive together are staggered slightly.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scroll-reveal` - root and scroll container (focusable); gets `is-armed` from the script
- `__mast` (`__issue`, `__title`, `__tag`) - masthead, always visible
- `__item` with `data-ik-reveal="rise|left|right|stamp|spin"` - anything that should be revealed; `is-shown` once revealed
- `__head`, `__photo`, `__pic`, `__list`, `__quote`, `__foot` - the zine's content blocks

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font`, `--ik-hand-font` | fonts |
| `--ik-paper`, `--ik-ink` | newsprint and ink |
| `--ik-spot`, `--ik-spot-2` | the two spot colours |
| `--ik-reveal-time` | length of each entrance |
| `--ik-distance` | how far blocks travel |

Slots: all zine copy. Add `data-ik-reveal="..."` to any element to reveal it; add new styles under `.is-armed [data-ik-reveal="name"]`.

## Behaviour
The script marks the root `is-armed` (only then do items start hidden, so the page is complete without JavaScript), watches the items with an `IntersectionObserver` rooted in the scroll box, adds `is-shown` once each enters view and stops watching it. Nothing is stored. With reduced motion, or no observer support, the script does nothing and every block is simply visible.

## Accessibility
The scroll box is a focusable region, so keyboard users can scroll it with arrow keys, Page Down and Space. Content is in the page from the start, so screen readers can read everything. Reduced motion shows all content without animation.

## Remix ideas
- A vaporwave portfolio where cards fade up with a faint scanline wipe.
- A storybook page where each paragraph unrolls like paper.
- A timeline of years that pop in from alternating sides.
