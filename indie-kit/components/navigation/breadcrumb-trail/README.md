# Breadcrumb trail
A "you are here" trail of arrow-shaped crumbs that grows and shrinks as you move through a little site map.

## What it is
Home, then Coast, then Lighthouse: each crumb is a link back up the tree and the last is the current page. The demo adds a room below with doorway buttons so you can walk deeper and watch the trail lengthen, then click a crumb to climb back.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/music) - Top bar with a '← home' link and an arrow-led sub-nav line (overview, editorial, mixes).
- [fig-leaf.neocities.org](https://fig-leaf.neocities.org/) - Single slash-prefixed homepage link as a breadcrumb.

## Anatomy
- `.ik-breadcrumb-trail` - root, with `data-ik-start="home/coast/lighthouse"`
- `__nav` / `__list` / `__item` - the labelled ordered list of crumbs
- `__crumb` - one arrow-shaped link; the last has `aria-current="page"`
- `__room` - demo page body: `__body` (`__words` with `__heading`, `__text`, `__label`, `__doors`; plus `__art`, a small text-art picture of the room) and `__where`, the full path with a step count
- `__door` - a button leading one level deeper

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-crumb-bg`, `--ik-crumb-text`, `--ik-crumb-hover` | crumbs |
| `--ik-here-bg`, `--ik-here-text` | the current crumb |
| `--ik-room-bg`, `--ik-room-text`, `--ik-edge` | the demo room |
| `--ik-door` | doorway buttons |
| `--ik-focus` | focus ring |

Slots: crumb labels (in the static HTML), the `SITE` object at the top of script.js and `data-ik-start`.

## Behaviour
The script renders the trail from a path of keys, handles clicks on crumbs (cut the path back) and doors (extend it), keeps focus on the new current crumb, redraws the room's text-art picture and path line, and fades the room in. It stores nothing. Reduced motion skips the fade.

## Accessibility
An `<nav aria-label="You are here">` holding an ordered list; the current crumb uses `aria-current="page"`; the room is a polite live region; focus rings are visible. The arrow shape is only a clip-path, so separators need no extra markup.

## Remix ideas
- Plain slash-separated text trail for a terminal page: `~/coast/lighthouse`.
- Pastel pill crumbs separated by hearts.
- A paper luggage-tag strip with string between tags.
