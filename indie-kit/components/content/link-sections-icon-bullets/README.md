# Link sections with icon bullets
A site directory split into capitalised sections, each link an indented elbow-arrow row with a tiny thumbnail and a one-line note, plus a live filter.

## What it is
A front-door directory: the whole site in five labelled lists. Every row has a drawn elbow-arrow bullet, a CSS-painted thumbnail and a short blurb. A filter box narrows the rows and hides empty sections.

## Seen on
[webforests.neocities.org](https://webforests.neocities.org/home): A home page with sections INFO, ART, HOBBIES, FOR YOU and MY OTHER SITES, each a list with small indent-icon bullets and thumbnails. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-link-sections-icon-bullets` - root `nav`
- `__top`, `__title`, `__find`, `__input`, `__status` - heading and filter
- `__cols` - flowing columns
- `__section`, `__head`, `__list`, `__li` - one section and its rows
- `__link`, `__thumb` (`--moon`, `--sun`, `--hill`, `--sky`, `--paper`, `--pixel`, `--fern`, `--night`), `__text` - one row

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | panel background |
| `--ik-ink` | link text |
| `--ik-sub` | description text |
| `--ik-head` | section heading and bullet colour |
| `--ik-line` | borders and rules |
| `--ik-hover` | row hover fill |
| `--ik-focus` | focus ring |
| `--ik-thumb-w` | thumbnail width |
| `--ik-font` | body font |
| `--ik-head-font` | heading font |

Slots: site title, section headings, link name and one-line description, thumbnail variant class.

## Behaviour
Typing filters rows by their text or their section name and reports the count; clearing restores everything. Nothing is stored and nothing animates.

## Accessibility
The root is a labelled navigation landmark, each section is headed, thumbnails are hidden decoration, the filter result count is a polite live region, and every link has a visible focus ring.

## Remix ideas
- A sunny seaside version with shell bullets and postcard thumbnails.
- A library card catalogue with Dewey-style numbers in place of thumbnails.
- A neon arcade menu where hovering a row slides a pixel cursor in.
