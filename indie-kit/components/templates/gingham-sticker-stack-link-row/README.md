# Gingham sticker stack with link row
A kawaii home page made of stacked picture blocks, with a mood pudding and a plain link row at the bottom.

## What it is
A whole home-page template: gingham top border, a drawn logo, a wobbling mood pudding with a changeable mood word, three picture banners, a sticker shelf, a visitor counter, a text site map and a footer.

## Seen on
- [ita.toys](https://ita.toys): borrowed the stacked-graphics column, gingham border, mood picture, counter and bottom link row; ours is an original rebuild with invented art and text.

## Anatomy
1. `__gingham` – gingham top border (`tile-patterns-set`)
2. `__header` – SVG logo
3. `__mood` – mood picture and word (`status-mood-widget`)
4. `__banners` – stacked picture banners
5. `__stickers` – sticker shelf
6. `__counter` – visitor counter (`hit-counter-led`)
7. `__sitemap` – plain text links (`sitemap-page`)
8. `__footer`

## Customise
| Token | Use |
|---|---|
| `--ik-page` | page fill |
| `--ik-ink` | text |
| `--ik-accent` | links, button |
| `--ik-pink` | banner shadow |
| `--ik-mint` | banner one |
| `--ik-lemon` | mood box, banner two |
| `--ik-lilac` | banner three |
| `--ik-border` | borders, gingham |
| `--ik-font` | font |
| `--ik-wobble` | wobble speed |

Slots: logo, mood words (in script.js), banner links, stickers, counter digits, link row, footer.

## Behaviour
"shake the pudding" cycles the mood word. Nothing is stored. The pudding wobbles gently; reduced motion stops it.

## Accessibility
Real links and button with dashed focus; the current page is marked; contrast meets 4.5:1.

## Remix ideas
- "Swap the pink gingham for blue checks and a sailor theme."
- "Make the banners look like washi tape strips."
- "Turn the mood pudding into a little sleepy cat."
