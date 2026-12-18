# Old tool badges
A shelf of nine 88x31-style credit badges for the made-up software a site was built with, each with a story line when you poke it.

## What it is
The credits wall of tools: instead of generic 'best viewed in' buttons, each badge thanks a piece of old software (all invented here) with its own little drawn icon, film flicker, equaliser bars or modem lights. The shelf sits in a bevelled window.

## Seen on
[bmh.neocities.org](https://bmh.neocities.org/): A row of small badges crediting the old tools the author used: a page editor, an image editor, an animation tool, a browser and a music player. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-old-tool-badges` - root window
- `__title`, `__intro` - heading and blurb
- `__shelf`, `__cell` - dark case with a wooden shelf per badge
- `__badge` plus `--pagewright`, `--paintpaw`, `--frameflip`, `--cinder`, `--wavellama`, `--plaintext`, `--fetchbox`, `--dialup`, `--burrow` - each 88x31 badge
- `__l1`, `__l2` and the icon (`__ico`, `__pal`, `__film`, `__ring`, `__eq`, `__note`, `__truck`, `__modem`)
- `__note-line` - live story line

## Customise
| Token | Controls |
|---|---|
| `--ik-u` | size of one badge unit (88x31 grid) |
| `--ik-face` | window face |
| `--ik-light` | bevel highlight |
| `--ik-dark` | bevel shadow |
| `--ik-ink` | text |
| `--ik-shelf` | wooden shelf colour |
| `--ik-font` | badge and UI font |
| `--ik-mono` | note-line font |

Slots: title and intro, per badge: small line, tool name, data-ik-note story, badge variant class.

## Behaviour
Hovering, focusing or clicking a badge writes its story into the note line; demo links with `href="#"` are kept from jumping. The equaliser bars, film frames and modem light animate in CSS; reduced motion freezes them.

## Accessibility
Each badge is a link named by its text; stories are read out through a polite live region; focus is a yellow ring; animation stops for reduced motion and nothing flashes faster than twice a second.

## Remix ideas
- A pastel kawaii set where every badge is a sticker with a face.
- A terminal-green set that looks like package-manager output.
- A museum-label wall where each tool gets a typed brass plate.
