# Dusk woods direction story (home page)
A quiet one-column home page that is a walk: drawn dusk scenes, exits as inline word links, a compass, a trail, keeper's notes and cause badges.

## What it is
A whole home page built as a small text adventure. There is no menu: the visitor reads a short scene and follows a word in the sentence (west, east, south, in) to the next one. Everything here is invented for the kit: the place (Lamplight Fen), its keeper, the five rooms and their drawings.

## Seen on
[arkmsworld.neocities.org](https://arkmsworld.neocities.org). Borrowed: the structure and the mood only, a hushed centred column where inline word links are the directions, with badge rows at the foot. Ours is an original rebuild with its own name, text and art.

## Anatomy
In page order, with the kit pattern each section corresponds to:
- `__masthead` - title and tagline (added by us; not in the survey notes)
- `__threshold` - italic welcome whose single word link (`__way`) is the only way forward: `link-hover-effects`
- `__scene` - the rooms, one `__room` shown at a time, each with `__art`, `__place` and `__telling`: `text-adventure`; the `__exit` links inside the telling: `room-map-navigation`
- `__compass` - `__rose` of `__dir` buttons mirroring the room's exits: `room-map-navigation` (a second way to use the same exits)
- `__trail` - `__steps` walked, `__count` and the `__again` button: `text-adventure` (its memory)
- `__notes` - `__log` of dated `__entry` rows (added by us; not in the survey notes)
- `__badges` - two `__row` lists of `__badge` links: `site-badges-made-with`
- `__footer` - sign-off and `__small` links (added by us)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky`, `--ik-mist` | page sky and the lighter band at the top of each picture |
| `--ik-ink` | silhouettes and frames |
| `--ik-moon`, `--ik-paper`, `--ik-dim` | title and pale shapes, body text, quiet labels |
| `--ik-lamp` | the accent: links, glows, live compass buttons |
| `--ik-rule` | dashed rules, borders, far hills |
| `--ik-font-story`, `--ik-font-label` | the serif telling and the typewriter labels |
| `--ik-measure` | column width |
| `--ik-arrive-time` | scene fade speed |

Slots: add a room by copying one `__room` article, giving it a new `data-ik-room` name and pointing other rooms' exits at it with `data-ik-go="<name>"` and `data-ik-dir` (north, west, east, south or door). `data-ik-start` on the root names the first room. The drawings use four fill classes (`__far`, `__near`, `__pale`, `__glow`), so they recolour with the tokens.

## Behaviour
The script shows one room at a time, fills the compass from the exits written in that room's paragraph, and keeps the last twelve places and a step count in `localStorage` under `ik:dusk-woods-direction-story-column`. The lantern link and "walk it again" both return to the first room and clear the trail. Without the script every room is simply shown down the page and the compass and trail stay hidden. With reduced motion scenes swap without fading and the lamp glow holds still.

## Accessibility
Exits are ordinary links and the compass is real buttons with spoken labels that say where each leads; closed directions are disabled. After a move, focus goes to the new place name so the scene is read from its start. Each drawing has a text description. No sound.

## Remix ideas
- A snowed-in mountain hut at dawn: pale blue tokens, rooms for the porch, woodshed and frozen stream.
- A space station at night shift: swap the serif for a monospace face, rename directions fore, aft, port and starboard.
- A seaside town in a paper-and-ink palette, with each room a real page of your site (about, links, diary).
