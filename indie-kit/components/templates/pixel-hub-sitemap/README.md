# Pixel hub with sitemap and widgets
Cute pastel pixel home page: settings toggles, collapsible sitemap, guestbook, webring, pet, blinkie wall and counters.

## What it is
A starter home page for a personal hub: one centred column of boxed sections with chunky pixel borders. All names and text are invented ("Mossbit Meadow"); swap in your own.

## Seen on
[petrapixel.neocities.org](https://petrapixel.neocities.org): borrows its structure and mood (a column of widget sections, accessibility toggles on top, a grouped collapsible site map). Everything here is an original rebuild.

## Anatomy
1. `__settings` - dark mode, plain font, calm motion, sounds (pattern: site-settings-panel)
2. `__header` - title banner
3. `__sitemap` - five collapsible groups with "new" badges (sitemap-tree-collapsible)
4. `__updates` - dated list (changelog-update-log)
5. `__nowplaying` - card with equaliser (now-playing-card)
6. `__pet` - feed and play with meters (virtual-pet)
7. `__webring` - prev, random, next (webring-nav-bar)
8. `__guestbook` - form and entries (guestbook-classic)
9. `__cliques` - tile grid (cliques-fanlistings)
10. `__neighbours` - tiles with hover notes (neighbours-affiliates-list)
11. `__blinkies` - blinkie wall (blinkies-150x20-set)
12. `__footer` - LED counter (hit-counter-led), tip links (tip-jar-support), clap button (clap-highfive-counter)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2` | pink and mint accents |
| `--ik-border` | pixel borders and hard shadows |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-led`, `--ik-led-bg` | counter colours |

Slots: every section's text, the group links, the webring list in script.js, `data-start` on the counter.

## Behaviour
Toggles set `data-theme`, `data-font`, `data-motion` and `data-sound` on the root and are remembered in `localStorage` (`ik:pixel-hub-sitemap:*`). Guestbook entries, clap count and visits are stored locally. The pet slowly gets hungry while the tab is visible. Sounds are short square-wave blips and only start after you switch sounds on.

## Accessibility
Skip link, native `details` and `button` controls, `aria-pressed` on toggles, live regions for pet, webring and clap counts. Calm motion or the system reduced-motion setting stops every animation.

## Remix ideas
- Midnight arcade: dark default, neon accents, LED counter in cyan.
- Kawaii strawberry: pink on cream, heart bullets in the sitemap.
- Plain notebook: ruled paper background, handwriting fonts, no blinkies.
