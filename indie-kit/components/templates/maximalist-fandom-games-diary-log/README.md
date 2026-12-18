# Maximalist games diary with quarterly logs
A cluttered, cheerful fandom diary page with notice boxes, a critter tile wall and logs by year and quarter.

## What it is
A long single-page home for someone who plays games, draws fan art and keeps a diary. It is loud on purpose: caution stripes, ridged borders, a scrolling marquee and a wall of small unlabelled creatures. Everything is invented; the critters are inline SVG.

## Seen on
[unexplainedsightingsofcowboys.neocities.org](https://unexplainedsightingsofcowboys.neocities.org) - borrows its structure and mood (banner with notice, image strip, status note, games list, bio, gallery, quarterly logs, footer dates). Ours is an original rebuild.

## Anatomy
1. `__banner` - marquee and title (new idea, plain banner)
2. `__notices` - spoiler and maturity boxes (`notice-warning-boxes`)
3. `__strip` - row of tiles (`animated-tile-wall`)
4. `__status` - mood line with a picker (`now-page-block`)
5. `__games` - multiplayer and singleplayer lists (`now-page-block`)
6. `__about` - short bio
7. `__gallery` - wiggling tile wall (`animated-tile-wall`)
8. `__logs` - year headings with quarter links (`changelog-update-log`)
9. `__contact` - email as a picture plus buttons (`contact-links-card`)
10. `__footer` - created and last-updated dates (`last-updated-stamp`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-text` | page, panels, ink |
| `--ik-accent`, `--ik-accent-2`, `--ik-accent-3`, `--ik-warn` | the loud accent colours |
| `--ik-border` | panel outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-wiggle` | tile wiggle speed |

Slots: every section; add critters by copying a `symbol` and a `li`.

## Behaviour
The spoiler button unblurs a hidden line. The mood picker updates the status and is remembered in `localStorage` (`ik:maximalist-fandom-games-diary-log:mood`). Tiles wiggle on hover; the marquee scrolls. Reduced motion stops both.

## Accessibility
Toggle uses `aria-pressed`; logs are `details`; the email picture has a text label; decorative marquee is `aria-hidden`.

## Remix ideas
- Turn it into a dark monochrome zine with only black, white and one red.
- Swap the critters for pixel food icons for a recipe diary.
- Make the logs monthly and add a progress bar per game.
