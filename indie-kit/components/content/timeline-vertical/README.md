# Vertical timeline
A dotted spine with diamond nodes and alternating notebook cards that open to reveal more of each dated entry.

## What it is
A personal-history timeline: dated entries hang off a central dotted line, alternating left and right on wide screens and stacking on a left-hand spine on phones.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [exo.pet](https://exo.pet/) - Three dated subsections of long prose.

## Anatomy
- `.ik-timeline-vertical` - root, tokens
- `__title`, `__intro` - heading and blurb
- `__list` - the `ol` that draws the spine
- `__item` - one entry; `__node` is its diamond
- `__card` - holds `__date`, `__heading` with `__toggle` button, and `__body`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | body and title/date fonts |
| `--ik-bg`, `--ik-card` | panel and card backgrounds |
| `--ik-text`, `--ik-accent` | text and title colours |
| `--ik-line`, `--ik-node`, `--ik-border` | spine, diamonds, outlines |
| `--ik-speed` | arrow turn speed |

Slots: title, intro, each entry's date, heading and text. `data-ik-open-last="false"` stops the newest entry opening itself.

## Behaviour
Clicking a heading toggles its text. The newest entry opens on load. Nothing is stored. Reduced motion removes the arrow turn.

## Accessibility
Entries are an ordered list; each toggle is a native button with `aria-expanded` and `aria-controls`. Colours keep 4.5:1 contrast.

## Remix ideas
- A neon cyber spine with glowing square nodes.
- A gothic parchment scroll with wax-seal nodes.
- A horizontal version for a band's tour dates.
