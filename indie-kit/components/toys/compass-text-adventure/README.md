# Compass text adventure
A tiny walk-around story where every scene offers directions (west path, east trail, south grass, enter) as links and as a compass.

## What it is
A seven-scene adventure about relighting a lighthouse. Each scene is a small picture plus a paragraph, and the ways out are written as links ("a path west, into the orchard"). Collect a key, matches, oil and a lantern, then climb the tower.

## Seen on
[arkmsworld.neocities.org](https://arkmsworld.neocities.org/front_porch.html): pages navigated by direction (path west, trail east, grass south, enter), each leading to a new scene. This is an original rebuild of the idea, with our own story, code and art.

## Anatomy
- `.ik-compass-text-adventure` - root
- `__bar` with `__title` and `__reset`
- `__scene` with `__orb`, `__props` (emoji drawn as flat silhouettes), `__ground` (dithered) - the picture; `__scene--dark` flips the silhouettes pale
- `__text` with `__place`, `__desc`, `__msg`, `__exits` - the story and its links
- `__side` with `__compass` (`__dir` buttons) and `__bag`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-panel` | page and side panel |
| `--ik-ink`, `--ik-frame` | text and frame |
| `--ik-accent`, `--ik-link` | highlight and links |
| `--ik-sky`, `--ik-ground`, `--ik-orb` | scene colours (the script sets them per scene) |
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-fade` | scene fade |

To write your own story, edit the `SCENES` object: name, colours, a few emoji for props (shown as ink silhouettes; add `dark: true` on a dark sky to draw them pale), description, optional item, and exits (`direction: [scene, link text]`).

## Behaviour
Clicking a link or compass button moves to another scene; arrow keys walk too. Items are picked up through links. The locked door needs the key; the beacon needs all three tools. Nothing is stored; "start over" resets.

## Accessibility
Links and buttons only; compass buttons disable where there is no exit; the text area is a polite live region; no flashing.

## Remix ideas
- A green phosphor terminal version that types its paragraphs.
- A spooky mansion with a flickering candle and creaking sounds.
- A pixel-art map in the corner that fills in as you explore.
