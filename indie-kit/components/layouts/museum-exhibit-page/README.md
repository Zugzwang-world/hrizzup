# Museum exhibit page
Personal-site gallery laid out as a museum: wing navigation, framed numbered exhibits and expandable wall placards.

## What it is
A whole-page shell for showing a collection (photos, crafts, projects, shelf items) as if in a small museum. Each item hangs in a wooden frame with a brass number plaque and a placard that expands to a longer story.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [tabf5.com](https://tabf5.com/museum) - Centred column of device entries, each with a heading, large image, maker line with flag emoji, italic date and status line, description, and a Still-have-it…

## Anatomy
- `.ik-museum-exhibit-page` - root, page shell and tokens
- `__header`, `__est`, `__title`, `__nav` - banner and wing links (`aria-current` marks the current one)
- `__intro` - gallery introduction
- `__gallery` - ordered list; each `__exhibit` holds a `__frame` (inline SVG art) and a `__placard`
- `__num`, `__name`, `__meta`, `__more`, `__long` - placard parts
- `__footer` - next-gallery links and counter

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | serif font |
| `--ik-wall`, `--ik-wall-line` | wall colour and seams |
| `--ik-ink` | text |
| `--ik-header`, `--ik-gold` | header band, trim, links |
| `--ik-frame`, `--ik-plaque`, `--ik-placard` | frame wood, number plaque, placard paper |

Slots: museum name, wings, each exhibit's picture, number, name, caption and long text. Add exhibits by copying an `li`.

## Behaviour
Each "Read the placard" button toggles its long text and flips its label. Nothing is stored. Reduced motion removes the small fade.

## Accessibility
Toggle buttons use `aria-expanded`; pictures carry `role="img"` and labels; exhibits are an ordered list so numbering is announced. Colours keep over 4.5:1 contrast.

## Remix ideas
- A natural-history cabinet of curiosities with dark wood and specimen pins.
- A space-agency archive with grey panels and mission-patch numbers.
- A pocket "museum of my cat" with pastel frames and paw-print plaques.
