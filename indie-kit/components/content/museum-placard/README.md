# Museum placard
A gallery wall-label beside a lit object on a plinth: title, maker, facts, a short blurb and a "read more" fold.

## What it is
The tiny, authoritative label that makes any item look curated. Use it for a collection, a project, a prized possession or a joke about your mug. A large-print switch enlarges the label, like galleries offer.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-museum-placard` - root, tokens
- `__exhibit` - `__beam` (spotlight), `__object` (inline SVG teapot), `__plinth`
- `__card` - the label: `__room`, `__title`, `__maker`, `__facts` (a definition list), `__blurb`, `__more`, `__row` with `__btn` buttons and `__acc`

## Customise
| Token | Controls |
|---|---|
| `--ik-wall` | the wall colour the card sits against |
| `--ik-card`, `--ik-ink` | label paper and text |
| `--ik-muted` | secondary text |
| `--ik-accent` | top bar, room line, fold rule |
| `--ik-light` | spotlight colour |
| `--ik-title-font`, `--ik-font` | fonts |
| `--ik-scale` | text multiplier (large print sets 1.25) |

Slots: the SVG object, room line, title, maker, each fact row, blurb, longer text, accession line.

## Behaviour
"Read more" opens and closes the longer text. "Large print" enlarges the label text and remembers the choice in `localStorage` under `ik:museum-placard`. Nothing animates.

## Accessibility
Real buttons with `aria-expanded`, `aria-controls` and `aria-pressed`; facts are a proper definition list; the object SVG has a description. Contrast is high on the off-white card.

## Remix ideas
- A natural-history display case with brass label plate and a specimen pin.
- A sci-fi exhibit with a glowing holo-label and monospaced catalogue number.
- A children's museum version with chunky sticker colours and a big speech-bubble "Did you know?".
