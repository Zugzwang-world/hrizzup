# Zine magazine spread
A multi-column editorial spread with a cut-and-paste masthead, drop cap, pull quote and boxes.

## What it is
A page laid out like a photocopied zine: ransom-note masthead, big uppercase headlines, article text in two justified columns with a drop cap, a tilted pull quote and a dashed side box. Two spreads can be paged through. Under 640px the left and right pages stack and the text runs in one column.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-zine-magazine-spread` - root and tokens
- `__masthead` with `__issue`, `__title` (three spans), `__strap`
- `__spread` (`data-ik-spread`) holding `__page--left` and `__page--right`
- `__kicker`, `__headline`, `__byline`, `__cols`, `__dropcap`, `__pull`, `__box`, `__small`
- `__turn` with `__count` and two buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-serif`, `--ik-display`, `--ik-mono` | the three font stacks |
| `--ik-paper`, `--ik-ink` | page and ink colours |
| `--ik-spot`, `--ik-spot-ink` | magenta accent and its text |
| `--ik-highlight` | yellow highlighter |
| `--ik-turn-time` | page-turn slide time |

Slots: masthead words, each spread's text, the pull quote, boxes; add more `data-ik-spread` blocks for more pages.

## Behaviour
The buttons (and left and right arrow keys) show one spread at a time and update the page numbers; the shown spread slides in briefly. Nothing is stored. Reduced motion removes the slide and the button press movement.

## Accessibility
Native buttons that disable at the first and last spread; page count announced politely; focus rings are thick; text is black on off-white.

## Remix ideas
- Risograph two-colour print: blue and orange overprints with misregistered shadows.
- A glossy 90s fashion magazine with serif headlines and a barcode.
- A school-newspaper version with a crossword box and classified ads.
