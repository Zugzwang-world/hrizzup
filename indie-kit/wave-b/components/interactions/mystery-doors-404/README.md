# Mystery doors to a 404
A small site menu with three '???' links that all open the same empty 404 room, counting which doors you have tried.

## What it is
A gentle joke for a personal-site menu: next to the honest links sit three mystery doors marked `???`. Every one of them leads to the same "nothing here" room, which admits it and keeps score of how many doors you have tried.

## Seen on
- [rottenware.neocities.org](https://rottenware.neocities.org): below the banner, a short nav list sat beside three '???' links that all went to the 404 page. Ours is an original rebuild of the idea, with our own code, art and text.

## Anatomy
- `.ik-mystery-doors-404` - root `<nav>`, holds the tokens
- `__sign` - the menu heading line
- `__list` - the list of links, each with a fleuron bullet
- `__link` - an ordinary link; `__link--mystery` - a `???` door with `data-ik-door`
- `__lost` - the 404 room shown inline, with `__code`, `__msg`, `__tally` and the `__back` button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole menu |
| `--ik-bg`, `--ik-ink` | menu background and text |
| `--ik-border` | double border, dotted rules and bullets |
| `--ik-link`, `--ik-mystery` | ordinary and mystery link colours |
| `--ik-panel-bg`, `--ik-panel-ink` | the 404 room |
| `--ik-code` | the big 404 number |
| `--ik-size` | base text size |
| `--ik-wobble-time` | speed of the `???` wobble |

Slots: the sign text, the ordinary links, the mystery links (`data-ik-door="1"` and so on), the door messages in `script.js` and the back button text.

## Behaviour
Clicking a `???` link opens the 404 room under the menu instead of leaving the page, with a line for that door and a tally of doors tried. The tally is kept in `localStorage` under `ik:mystery-doors-404:<n>`; once every door has been tried, the room thanks you for being thorough. To send people to a real 404 page instead, point the links at it and drop the script. With reduced motion the doors do not wobble and the room appears without fading.

## Accessibility
Doors are real links and the way back is a real button, both with a visible focus ring. The room takes focus and is announced politely; "back" returns focus to the door you used. The big 404 is hidden from screen readers because the message says it in words.

## Remix ideas
- A pastel kawaii menu where the doors are tiny pixel houses and the room holds a sleeping cat.
- A spooky version: the doors are coffins and the 404 room is a dusty crypt with cobwebs.
- A terminal look: green-on-black `[???]` commands that all return `ERROR 404: nobody home`.
