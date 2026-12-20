# Named rooms link hub
Fourteen icon-labelled links sorted into six named rooms of a cutaway house, with a "you are here" marker.

## What it is
A front-page directory that treats a website like a house. Instead of a plain menu, links live in rooms with characterful names (Scribble Attic, Quiz Cellar, Opinion Porch, Mixtape Closet, Button Barn, Sticker Shed). Each link has an emoji icon. It collapses from three columns to two to one.

## Seen on
- [kopawz.neocities.org](https://kopawz.neocities.org/): about fourteen icon-labelled links grouped in playfully named rooms. Ours is an original rebuild of the idea, with our own code, names and art.

## Anatomy
- `.ik-named-rooms-link-hub` - the nav root
- `__roof`, `__title`, `__lede` - the roof header
- `__house` - the grid of rooms; `__room` plus a modifier per colour (`--attic`, `--cellar`, `--porch`, `--closet`, `--barn`, `--shed`)
- `__room-name`, `__links` - room heading and its link list
- `__door` - the "back to the front door" link

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-ink`, `--ik-line` | wall, text, outlines |
| `--ik-roof`, `--ik-roof-dark` | roof and title shadow |
| `--ik-accent` | current link and focus ring |
| `--ik-room-a` to `--ik-room-f` | room colours |
| `--ik-font`, `--ik-head-font` | fonts |

Slots: rename the rooms, swap the emoji, add links to any list.

## Behaviour
Pure HTML and CSS, no script and nothing stored. Links lift slightly on hover; that is removed under reduced motion.

## Accessibility
Each room is a section labelled by its heading, containing a real list of links. The current page uses `aria-current="page"` and says "you are here" in text. Icons are hidden from screen readers. Focus rings are thick and high-contrast.

## Remix ideas
- A space station with modules instead of rooms.
- A shopping-mall directory with floors and shop signs.
- A school timetable where each period is a room.
