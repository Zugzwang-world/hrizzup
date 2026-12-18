# Seaside pixel dividers
Four pixel-art section dividers with a sea theme: sliding waves, a row of shells, a setting sun and a sidestepping crab.

## What it is
Decorative dividers for a seaside diary, drawn as tiny inline SVG pixel art (one rectangle per pixel, crisp at any size). The waves slide one tile at a time, the sun's reflection shimmers, and the crab scuttles back and forth while bubbles rise. All colours are tokens, so the same shapes can become a night harbour or a rock-pool in pink.

## Seen on
- [seafare.neocities.org](https://seafare.neocities.org/): decorative image dividers with sea motifs such as shells and a sun. Ours is an original rebuild of the idea, drawn in code with our own pixel art.

## Anatomy
- `.ik-seaside-pixel-dividers` - root of each divider, modifier `--waves`, `--shells`, `--sun` or `--crab`
- `__sea` / `__swell` - the wave strip and its repeating pattern
- `__rule` - the dashed line either side of the pictures
- `__art` (+ `--shell`, `--star`, `--conch`, `--clam`, `--sun`, `--crab`) - one pixel picture; its paths use `__c-*` colour classes
- `__walk`, `__bubble` - the crab's strip and the bubbles

## Customise
| Token | Controls |
|---|---|
| `--ik-sea-dark`, `--ik-sea` | wave and rule colours |
| `--ik-foam` | foam and shell highlights |
| `--ik-outline` | pixel outline colour |
| `--ik-shell`, `--ik-shell-light` | shell fill and highlight |
| `--ik-coral` | starfish and crab |
| `--ik-sun`, `--ik-sun-mid`, `--ik-sun-low` | the three sun bands |
| `--ik-sand` | spare sand colour for remixes |
| `--ik-speed` | wave and crab pace |

Slots: swap any `__art` for your own pixel picture; the ASCII-to-paths idea is easy to repeat.

## Behaviour
No script. Waves drift slowly, the sun's reflection fades gently, the crab walks in steps and bubbles rise. With reduced motion everything is still, and the crab rests mid-strip. On phones the side rules disappear so the pictures stay big.

## Accessibility
All dividers are `role="separator"` and `aria-hidden`. Motion is slow and confined to small areas; nothing flashes.

## Remix ideas
- A night harbour: dark sea, a yellow moon instead of the sun, and a lighthouse in the middle.
- Rock-pool pastel: pink waves, lilac shells, a jellyfish drifting upward.
- Swap the crab for a tiny sailing boat that crosses the strip.
