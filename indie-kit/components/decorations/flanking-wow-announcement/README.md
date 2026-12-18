# Flanking wow announcement
A big news banner with a wobbling, spinning WOW starburst on each side, in opposite phase, and a button to make them pop again.

## What it is
The "my thing is out!" moment of a personal site: a headline for a finished novel, with two excited animated stickers standing guard either side. The two share one drawing and wobble in opposite directions, like a matched pair of old animated pictures, drawn here in inline SVG.

## Seen on
[emreed.net](https://emreed.net/): the home page announces a novel with two "wow" pictures flanking the news. Ours is an original rebuild of the idea, with its own art and copy.

## Anatomy
- `.ik-flanking-wow-announcement` - root panel with the tokens
- `__sprite` (`--left`, `--right`) - the two side stickers; `__burst` is the spinning star, `__word` the lettering
- `__body` - centre column: `__kicker`, `__title`, `__sub`, `__actions`
- `__link` - the call to action; `__again` - makes the sprites pop once
- `--pop` - state class the script adds for under a second

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | body and headline fonts |
| `--ik-panel`, `--ik-ink`, `--ik-border` | panel, text and border colours |
| `--ik-burst`, `--ik-burst-edge`, `--ik-word` | the sticker colours |
| `--ik-accent` | link button colour |
| `--ik-sprite-size` | sticker size |
| `--ik-speed` | wobble period |

Slots: kicker, headline, sub line, link text, and the word inside the SVG `<text>`.

## Behaviour
The stickers wobble and the star turns slowly, forever, in CSS. "Wow again" adds `--pop` for 0.9s so both stickers puff up once. Nothing is stored. Under 480px the layout stacks. With reduced motion everything is still.

## Accessibility
Stickers are `aria-hidden`; the heading, link and button are real elements with visible focus. Nothing flashes. Reduced motion stops all animation.

## Remix ideas
- Swap WOW for a pixel heart pair on a pastel panel for a kawaii birthday post.
- Make the stickers little spooky ghosts for a horror serial's finale.
- Use a chunky 3D bevel panel and sparkle trail for a game release page.
