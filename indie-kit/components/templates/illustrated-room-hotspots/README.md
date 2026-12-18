# Illustrated room with hotspots
The whole site is one drawn room: hover objects to light them up and hear them, click to visit a section, with a warning entry page and a tip-over arrival.

## What it is
A starter home page where the navigation is a picture. A single inline-SVG room holds ten objects; each is a link to a section of the site. Hovering or tabbing to one lights it up and describes where it goes. An entry page with a garden, a changing signpost, a cheeky warning list and a door leads in, and the objects tumble into place when you arrive.

## Seen on
[bridget.party](https://bridget.party/) - borrows its structure and mood: an illustrated room as navigation, objects with their own sounds, a warning entry with a door and a signpost. This is an original rebuild with invented art, objects and copy.

## Anatomy
- `.ik-illustrated-room-hotspots` - root and page shell
- `__entry` with `__garden`, `__yard`, `__door`, `__sign`, `__notice` - the entry page (`splash-enter-page`, `section-signposts`, `notice-warning-boxes`)
- `__roomview` with `__scene` and `__svg` - the room (`room-map-navigation`)
- `__spot` and `__spot--door`, `--clock`, `--note`, `--boat`, `--drawer`, `--pc`, `--tablet`, `--vent`, `--piano`, `--player` - hotspots (`image-hover-swap`: the glow stands in for the swapped picture)
- `__oops` - the speech bubble shown while things fall (`object-fall-transition`)
- `__bar` with `__caption` and `__tools` - caption line, sound switch and a "knock things over" replay (`hover-sound-blip`)

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-floor`, `--ik-wood` | room colours |
| `--ik-ink` | outlines and frame |
| `--ik-glow` | hover highlight |
| `--ik-surface`, `--ik-text` | caption bar and text |
| `--ik-accent` | caption accent and focus ring |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: swap or add `<a class="__spot" data-ik-spot="name">` groups in the SVG, and add a line for each name to `SECTIONS` in `script.js`; `data-ik-start="entry"` opens on the entry page.

## Behaviour
Hover or focus shows the object's caption and plays its sound; click marks it as picked. The door returns to the entry page; entering the room from there triggers the tip-over animation, staggered with `--ik-i`. Sounds are WebAudio (no files), off until the sound button is pressed, and a quiet room tone runs while on. Everything stops when the tab is hidden. The clock follows your local time. Nothing is stored. Under reduced motion the fall and wiggle become a short fade.

## Accessibility
Each object is a focusable link with a text label; the caption is a polite live region, and keyboard focus gives the same hover effect. Sound is opt-in. The scene has a text description and a hidden heading.

## Remix ideas
- A spaceship cabin where the hotspots are consoles, with beeps instead of piano notes.
- A cutaway dollhouse with four rooms and a staircase between them.
- A cosy cafe counter whose objects (menu board, till, cake stand) link to the shop pages.
