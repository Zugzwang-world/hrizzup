# Moonlit centred column with GIF dividers
A quiet, nocturnal one-column personal site with animated dividers and a moon footer.

## What it is
A narrow centred column on a starry backdrop: logo, five text links, a letter-spaced welcome, an update log with a hidden archive, a featured-video box that plays a drawn scene, and a footer table of moon phases that highlights tonight.

## Seen on
[forestfolke.neocities.org](https://forestfolke.neocities.org) - borrows its structure and mood (centred column, text nav, spaced welcome, divider animations, update log, video section, moon footer). Ours is an original rebuild.

## Anatomy
1. `__logo` - crescent and title
2. `__nav` - text links (`navbar-button-row`)
3. `__welcome` - spaced-letter heading (`decorated-unicode-headings`)
4. `__sep--stars` - animated divider
5. `__updates` - dated log plus archive (`changelog-update-log`)
6. `__sep--moths` - animated divider
7. `__video` - click-to-play facade (`video-embed-facade`)
8. `__glyphs` - snowflake and circle line (`decorated-unicode-headings`)
9. `__footer` - moon table (`moon-table-footer`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | column and box colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, moonlight, links |
| `--ik-border` | dusk borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-twinkle` | twinkle speed |

Slots: nav links, log entries, video caption, footer text.

## Behaviour
The archive button shows or hides older updates. The video button starts and pauses a CSS scene. The script estimates tonight's moon phase and highlights it. Nothing is stored. Reduced motion stops all animation.

## Accessibility
Welcome heading keeps a plain copy for screen readers; dividers are decorative; buttons are real buttons with labels.

## Remix ideas
- Swap navy for forest green and the moon for a sun for a daytime garden diary.
- Replace the video scene with an audio player.
- Make the separators falling leaves.
