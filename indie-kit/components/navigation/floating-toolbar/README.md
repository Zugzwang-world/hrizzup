# Floating toolbar
A small pill of round quick-link buttons that floats at the edge of the page and can fold away or hop to the other side.

## What it is
A fixed vertical toolbar with five round buttons (home, write, back issues, stamp swap, top of page). Hover or focus a button to see its name in a speech tag. A chevron folds the whole bar down to its handle, and a swap button moves it between the left and right edges. Its state is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-floating-toolbar` - root `<aside>`, `position: fixed`; `data-ik-side="left|right"`, gets `is-folded`
- `__fold` - chevron button that folds the bar
- `__list` with `__btn` links, each with a `__glyph` and a `__tip` label
- `__flip` - side-swap button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | tooltip font |
| `--ik-bg`, `--ik-edge` | bar body and outlines |
| `--ik-btn`, `--ik-btn-text`, `--ik-btn-hover` | buttons |
| `--ik-tip-bg`, `--ik-tip-text` | name tags |
| `--ik-focus` | focus outline |
| `--ik-offset` | distance from the page edge |
| `--ik-slide-time` | fold speed |

Slots: the links (label text appears in both `aria-label` and the `__tip`), the glyphs (any character or inline SVG) and the starting side.

## Behaviour
Fold and flip are saved in `localStorage` under `ik:floating-toolbar:<n>`. Folded links leave the tab order. Esc folds the bar. The "Top of page" demo link scrolls to the top. Reduced motion removes the fold slide and the chevron turn.

## Accessibility
Every button has an `aria-label` (the visible tag is `aria-hidden` to avoid doubling); the fold button reports `aria-expanded`; tags show on keyboard focus as well as hover; buttons stay at least 36px wide.

## Remix ideas
- A horizontal dock along the bottom with magnifying hover.
- A pixel-art inventory bar with item slots.
- A brass-plated ship's telegraph toolbar.
