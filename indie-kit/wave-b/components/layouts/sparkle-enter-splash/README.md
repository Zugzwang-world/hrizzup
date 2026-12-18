# Sparkle enter splash
Pastel doorway card with a beating pixel heart, a sparkle-framed title and a shimmering enter button that swaps to the rooms inside.

## What it is
The "click to enter" front door of a personal site, shrunk into one liftable card. A pixel heart beats above a title wrapped in sparkle symbols, the enter button glints with a sweeping shine while two little stars twinkle on either side, and clicking it opens the door: the card puffs away and the inside panel (a list of rooms) fades in, with a link back to the door.

## Seen on
- [fairytrash.neocities.org](https://fairytrash.neocities.org): its front page opens on a lone heart and an animated enter button at the top centre that leads into the main portal. Ours is an original rebuild of the idea; the title, text and art are new.

## Anatomy
- `.ik-sparkle-enter-splash` - root, holds the tokens
- `__door` - the splash card: `__heart` (inline SVG pixel heart), `__title`, `__tag`, `__enter`, `__note`
- `__enter` - the enter button; its `::before` and `::after` are the twinkling stars
- `__inside` - the panel shown after entering: `__hello`, `__rooms` (list of links), `__back`
- `--leaving` - modifier the script adds while the door is opening

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | body and button font |
| `--ik-title-font` | title font |
| `--ik-ink` | main text colour |
| `--ik-card-bg` | card face colour |
| `--ik-card-edge` | dotted border and hard drop shadow colour |
| `--ik-heart` | pixel heart colour |
| `--ik-button-top` | enter button gradient top, and room link fill |
| `--ik-button-bottom` | enter button gradient bottom, and room link hover fill |
| `--ik-button-ink` | enter button text, outline and ledge |
| `--ik-shine` | shimmer streak that sweeps across the button |
| `--ik-sparkle` | sparkle symbols around the title and the button |
| `--ik-link` | room links, back link and focus ring |
| `--ik-pulse-time` | heartbeat and twinkle speed |
| `--ik-swap-time` | how long the door takes to open |

Slots: the site title, the tagline, the enter button's label, the small note under it, the welcome line inside, the room links and the back link's label. On a real site, point the enter button at your home page instead (swap it for a link) if you want a separate splash page.

## Behaviour
The script finds every `.ik-sparkle-enter-splash`, and on clicking enter it adds `--leaving` (the card fades and grows), waits `--ik-swap-time`, hides the door, shows the inside panel and moves focus to it. The back button does the reverse and returns focus to enter. Nothing is stored. With reduced motion the heart, shine and stars stand still and the swap is instant.

## Accessibility
Enter and back are real buttons, so they work with the keyboard. Focus follows the swap so keyboard and screen-reader users land in the new panel. The heart and sparkle symbols are hidden from screen readers, so the title reads as plain words. Focus rings are dashed and visible on every control.

## Remix ideas
- Midnight goth door: black card, silver dotted edge, a bat instead of a heart and a slow candle flicker for the pulse.
- Y2K chrome: silver-to-ice-blue button gradient, a bright white shine and a "LOADING..." note under it.
- Strawberry picnic: gingham stage, red heart, cream card and rooms styled as little jam-jar labels.
