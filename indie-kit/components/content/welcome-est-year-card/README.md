# Welcome card with established year
A deco-style 'Welcome, Friends!' card with a spinning est. seal, a live site age and a tabbed blurb for each fandom.

## What it is
The warm opening box of a fan site: a greeting, the year the site was founded and a short note about what you are a fan of. Visitors can flip between fandoms.

## Seen on
[spotofmummery.com](https://spotofmummery.com/): its home page opens with a welcome to friends, an established date and a fandom blurb. Ours is an original rebuild of the idea, with invented names and copy.

## Anatomy
- `.ik-welcome-est-year-card` - root, holds `data-ik-founded`
- `__seal` (`__sun`, `__est`) - the rotating rosette with the year
- `__ribbon`, `__title`, `__intro` - greeting
- `__age` with `__years` - the live age sentence
- `__chips` / `__chip` - fandom tabs; `__blurb` - the matching panel

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink` | paper and text |
| `--ik-teal`, `--ik-gold`, `--ik-rose` | frame, trim, accent |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-spin-time` | seal turn (10s to 60s) |

Slots: `data-ik-founded` (YYYY-MM-DD), the seal year, ribbon, title, intro and each tab and panel.

## Behaviour
The script works out the site's age in whole years from `data-ik-founded` and runs the tab list (click, Left and Right arrows). Nothing is stored. Reduced motion stops the seal turning.

## Accessibility
Tabs use `role="tab"` and `role="tabpanel"` with roving tabindex; visible focus ring; the seal is `aria-hidden`; text is dark on cream.

## Remix ideas
- A sticker-sheet version in neon pink with a heart seal for a kawaii shrine.
- A parchment scroll with a wax seal for a fantasy-RPG fan site.
- A terminal "README" welcome with the age as an uptime line.
