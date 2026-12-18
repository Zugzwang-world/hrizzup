# Craft room footer text nav
A craft-diary homepage on a cutting mat whose whole navigation is one line of plain lowercase text links at the bottom of the page.

## What it is
A homepage with no menu bar, no sidebar and no buttons. The page opens straight onto a picture and a few words, and the way around the site is a single quiet line of lowercase links at the foot, like the contents list at the back of a zine. Hovering or focusing a link shows a one-line caption of what is behind it.

## Seen on
Inspired by [ita.toys](https://ita.toys/), where the only navigation is a plain text list at the bottom of the home page. Ours is an original rebuild of the idea, with our own craft-room picture and section names.

## Anatomy
- `.ik-craft-room-footer-text-nav` - root and page shell (the mat)
- `__sheet` - the paper; `__top` with `__mark` and `__since`
- `__hero` - `__picture` (inline SVG and `__caption`) beside `__intro` (`__title`, `__sub`, `__latest`)
- `__foot` - `__caption-line` and `__nav`, holding `__here` (current page) and the links

## Customise
| Token | Controls |
|---|---|
| `--ik-mat`, `--ik-mat-line` | the cutting-mat background |
| `--ik-paper`, `--ik-rule` | the sheet and its ruled lines |
| `--ik-ink`, `--ik-muted`, `--ik-accent` | text colours |
| `--ik-heading-font`, `--ik-body-font` | fonts (system stacks) |
| `--ik-nav-gap` | spacing around the slash separators |

Slots: change the nine links and their `data-ik-desc` captions; swap the SVG for your own picture.

## Behaviour
The only script shows the hovered or focused link's caption above the nav and clears it afterwards. Without script the nav still works. Nothing is stored and nothing animates.

## Accessibility
The footer is a `<nav>` with a label, the current page is marked with `aria-current="page"` and is not a link, and captions appear on keyboard focus as well as hover. Text contrast is above 4.5:1 on the paper.

## Remix ideas
- A terminal-green version where the nav is a shell prompt with tab-complete.
- A museum label look: tiny caps nav under a single huge artwork.
- A scrapbook version where each text link sits on a different torn paper scrap.
