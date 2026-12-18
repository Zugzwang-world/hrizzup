# Long scroll sections
One long page with anchored sections, a sticky mini-nav that follows your place, and a reading-progress line.

## What it is
A calm, scrolling garden site styled like a seed packet: a framed hero card with an inline SVG drawing of the garden and a 'sow / read / height' strip, three numbered sections in alternating colours and a footer, with a sticky bar at the top that highlights the section being read and draws a thin progress line along its bottom edge.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-long-scroll-sections` - shell
- `__nav`, `__brand`, `__tabs`, `__bar` - sticky mini-nav and progress line
- `__hero` (seed-packet card) with `__hero-text`, `__eyebrow`, `__title`, `__lede`, `__sow`, and `__scene` (inline SVG drawing) - opening
- `__section`, `--alt` - content sections
- `__cards`, `__steps` - section content
- `__foot` - footer

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-bg-alt` | alternate section background |
| `--ik-ink` | main text colour |
| `--ik-accent` | accent colour for headings and links |
| `--ik-green` | brand green |
| `--ik-nav-bg` | sticky bar background |
| `--ik-paper` | hero card and bed-card paper |
| `--ik-line` | dashed rules and card edges |
| `--ik-font-head` | heading font stack |
| `--ik-font-body` | body font stack |
| `--ik-nav-height` | sticky bar height |

Slots: brand name; nav labels; packet strip; garden drawing (swap the SVG for your own); section headings and text; footer line.

## Behaviour
Clicking a nav link scrolls smoothly (instantly if reduced motion) without changing the address. A scroll listener, throttled by `requestAnimationFrame`, marks the section nearest the reading line and sets `--ik-progress`.

## Accessibility
Nav links are real anchors to section ids; the current section is marked with aria-current; smooth scrolling is turned off for reduced motion.

## Remix ideas
- Night-time version with fireflies and a dark green palette, the packet card turned to a lantern-lit label.
- Recipe-site look with big photos and timers.
- A scrapbook timeline where each section is a different paper.
