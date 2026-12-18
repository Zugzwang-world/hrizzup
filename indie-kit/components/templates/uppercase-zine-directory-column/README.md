# Uppercase zine directory column
A text-forward, all-caps personal directory with a mini player, inventory pages and a wall of badges.

## What it is
A single paper sheet with hard shadows, one accent colour and a typewriter feel. Every block is labelled with an inverted heading. The player really plays three invented synthesized loops, the wishlist remembers what you tick, and the guestbook stores notes in your own browser.

## Seen on
[ghostingpen.net](https://ghostingpen.net): borrows the single column of labelled uppercase blocks, the compact player, the three-by-two icon grid, the asterisk-bullet inventory pages with a wishlist, the badge rows, the rings and the repeated-tile footer. All content here is invented.

## Anatomy
- `__masthead`: title block
- `__changelog`: dated entries
- `__player` (player-mini-bar)
- `__resources`
- `__whereami` (contact-links-card)
- `__inventory` (new:asterisk-bullet-text-pages) with the `__wishes` list (wishlist)
- `__badges` (site-badges-made-with)
- `__rings` (webring-nav-bar)
- `__guestbook` (guestbook-classic)
- `__linkme` (link-back-button-code)
- `__footer` with `__tiles` (animated-tile-wall)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | the paper sheet |
| `--ik-text` | ink |
| `--ik-accent` | the one accent colour |
| `--ik-border` | rules, borders, hard shadows |
| `--ik-muted` | secondary text |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: track list (array at the top of script.js), changelog lines, badge labels, wishlist items.

## Behaviour
Play creates WebAudio only on first press; previous and next change track, volume sets the master gain, the player pauses when the tab is hidden. The wishlist ticks and guestbook notes persist in `localStorage` under `ik:uppercase-zine-directory-column`. The footer tiles turn in steps; reduced motion stops them.

## Accessibility
Real buttons, labelled range input, labelled guestbook field, visible focus rings. Player title is a polite live region.

## Remix ideas
- A green-screen terminal print with amber text.
- A pastel risograph version in two overprinted inks.
- A library-card catalogue skin with index-card sections.
