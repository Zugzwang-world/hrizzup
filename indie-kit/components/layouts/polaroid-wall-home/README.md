# Snapshot wall home
A corkboard homepage of pinned polaroids; each CSS-drawn photo is a link that straightens and lifts on hover.

## What it is
A homepage built as a wall: a taped title strip and six slightly crooked polaroids pinned or taped to cork, each with a small scene drawn in CSS and a handwritten caption. Every picture is a door to a section of the site.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-polaroid-wall-home` - the corkboard
- `__head`, `__title`, `__sub` - taped title
- `__wall`, `__item` - layout and tilt
- `__card` - the link
- `__pin`, `__tape` - fasteners
- `__photo` plus `--hills`, `--cat`, `--tape`, `--night`, `--cup`, `--me` - the pictures
- `__cap`, `__hint` - captions

## Customise
| Token | Controls |
|---|---|
| `--ik-cork` | cork colour |
| `--ik-cork-dark` | cork shade |
| `--ik-card` | snapshot card colour |
| `--ik-ink` | main text colour |
| `--ik-pin` | pin colour |
| `--ik-tape` | tape colour |
| `--ik-title-bg` | title strip colour |
| `--ik-font-hand` | handwriting font stack |
| `--ik-card-width` | snapshot width |

Slots: wall title and subtitle; six captions and hints; footer line.

## Behaviour
No script. Cards tilt at fixed angles and straighten, grow and lift on hover or keyboard focus. At 420px wide the cards fill two per row.

## Accessibility
Each snapshot is one link whose text is its caption; the pictures are aria-hidden decoration; hover and focus both lift the card; reduced motion removes the transition.

## Remix ideas
- Chalkboard wall with chalk-drawn photos.
- Film-strip contact sheet with numbered frames.
- Pastel bedroom wall with fairy lights and washi tape.
