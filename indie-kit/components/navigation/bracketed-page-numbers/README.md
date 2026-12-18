# Bracketed page numbers
Numbered page links where the current page sits in [square brackets], with prev and next and a Back to Directory button.

## What it is
A sketchbook page with a drawing plate and a caption, and under it the classic web1 pager: `1 2 [3] 4 5 6`. A chunky yellow "Back to Directory" button returns to the start.

## Seen on
- [humanfinny.neocities.org](https://humanfinny.neocities.org/): page navigators with a bracketed current page, and Back to Directory buttons.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-bracketed-page-numbers` - root with tokens and `data-ik-page`
- `__head` (`__crumb`, `__title`) - breadcrumb and title
- `__page` (`__plate`, `__caption`) - the content area; `__plate` holds an inline SVG line-drawn dog (`__dog`) whose parts (`__ear--flop`, `__ear--perk`, `__tongue`, `__sock`, `__zzz`, `__sun`) are switched per page by `data-ik-pose`
- `__pager` - the nav; `__nums` / `__num` for the numbers, `__step` for prev and next
- `__back` / `__button` - the directory button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-paper`, `--ik-ink`, `--ik-line` | card colours |
| `--ik-link`, `--ik-current` | links, current page, focus ring |
| `--ik-plate-a`, `--ik-plate-b` | drawing colours |
| `--ik-button-bg`, `--ik-button-shadow` | directory button |

Slots: captions live in the `CAPTIONS` list at the top of script.js; add an `li` with `data-ik-n` for more pages; set `data-ik-page` for the start.

## Behaviour
Clicking a number or prev and next switches the page, re-colours the drawing, redraws the dog in a new pose (sleeping, long, perky with a sock, tongue out, sunbathing, cloud) and swaps the caption. The Back to Directory button in this demo returns to page 1. Nothing is stored. With reduced motion the fade is off.

## Accessibility
Brackets, bold and `aria-current` mark the current page. Buttons at the ends disable. Content changes are announced politely.

## Remix ideas
- Use ‹ › arrows and round stickers for the numbers on a kawaii scrapbook.
- Make it a comic reader with page thumbnails above the numbers.
- Render the brackets as curly braces in a code-editor skin.
