# Mascot greeting banner
A greeting at the top of the page, written as a quote from a drawn mascot.

## What it is
Instead of a bare "Welcome", the site's mascot speaks in first person from a big quote block, with a time-of-day label and a nameplate. A button makes Pip say something else, and the mouth flaps briefly each time.

## Seen on
- [clubnintendoarchives.neocities.org](https://clubnintendoarchives.neocities.org/) - a greeting at the top of the page quoted as if a mascot character is speaking. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-mascot-greeting-banner` - root
- `__ticker` - the scrolling-style strip across the top
- `__who`, `__pic` (inline SVG), `__nameplate` - the mascot
- `__quote`, `__time`, `__text`, `__by` - the quote block
- `__controls`, `__btn`, `__count` - rotation control

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bubble` | banner and quote fill |
| `--ik-ink` | text and outlines |
| `--ik-accent`, `--ik-gold`, `--ik-purple` | colour accents and frame |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-mascot-size` | mascot width |
| `--ik-bob-time` | bob speed |

Slots: edit the `LINES` array in script.js, swap the SVG, rename the mascot.

## Behaviour
Shows one line per visit, remembering the last index in `localStorage` (`ik:mascot-greeting-banner`) so a returning visitor gets the next one. The button cycles lines. Reduced motion disables the bob and the mouth flap.

## Accessibility
Blockquote with a polite live region for changes, native button, text label on the mascot picture, high-contrast colours.

## Remix ideas
- A pixel-sprite mascot with a text-box that types out the greeting.
- A cosy cottage version where a cat speaks from a window.
- A newspaper "letter from the editor" with a signature instead of a mascot.
