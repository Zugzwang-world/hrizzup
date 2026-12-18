# Game-menu logo plaque
Header logo drawn like a pet-game title screen: chunky outlined letters that bob one by one on a rounded plaque with a ribbon tagline.

## What it is
A site title that looks like the start screen of a little critter game: fat two-colour letters with a dark outline, sitting on a cream plaque with a thick rim, a green ribbon tucked under it and two twinkling sparkles. Each letter bobs a moment after the one before, so the title ripples. Pure HTML and CSS, so it stays sharp at any size, unlike a picture logo.

## Seen on
- [jellyworld.neocities.org](https://jellyworld.neocities.org): at the top of the page, a picture logo with the site's name styled like a game menu graphic. This is our own take on the idea; the name and text in the demo are invented.

## Anatomy
- `.ik-game-menu-logo-plaque` - root link, holds the tokens; its `aria-label` is the title screen readers hear
- `__title` - wraps one `span` per letter (colours alternate, delays step along)
- `__ribbon` - the tagline strip under the plaque
- `__spark--l`, `__spark--r` - the two twinkling stars

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the title letters |
| `--ik-plaque`, `--ik-plaque-edge` | plaque face, rim and drop shadow |
| `--ik-letter-a`, `--ik-letter-b` | the alternating letter colours |
| `--ik-outline` | letter outline and ribbon text |
| `--ik-ribbon` | ribbon colour |
| `--ik-title-size` | title letter size |
| `--ik-bob-time` | how long one bob takes |

Slots: the title letters (one `span` each; update the `aria-label` to match), the ribbon text and the link target.

## Behaviour
Letters bob in a wave and the sparkles twinkle, all in CSS; hovering speeds the wave up. Long titles wrap onto a second line instead of overflowing.

## Accessibility
The link is named by its `aria-label`, so screen readers hear the whole title once, not letter by letter; the letters, ribbon and sparkles are hidden from them. With reduced motion the letters and sparkles stay still. A dashed outline shows keyboard focus.

## Remix ideas
- Swap the cream plaque for a wooden sign: brown face, darker rim and a serif font.
- Put a tiny pixel pet beside the ribbon that hops when the letters bob.
- Make it a night-mode title: dark plaque, glowing letters and more sparkles.
