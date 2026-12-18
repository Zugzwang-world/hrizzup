# Game dev thumbnail picker hub
A friendly indie game studio home page built around a picker where each thumbnail opens its own detail panel.

## What it is
A long, cheerful portfolio page for a small game studio: mascot intro, newsletter teaser, a six-game picker with "popular" and "my favourite" callouts, a tiny soundtrack player with dated songs, a three-panel devlog comic, an FAQ, a contact form and a numbered release list.

## Seen on
[nomnomnami.com](https://nomnomnami.com): borrows the long single-page order (intro, newsletter, picker, music, comic, FAQ, contact, releases), the thumbnails that each swap in a detail panel and return when clicked again, and the callout labels. All content, art and code here are original.

## Anatomy
1. `__intro` - mascot, title, lede and jump links
2. `__newsletter` - sign-up form and letters archive (`mailing-list-signup`)
3. `__picker` - `__games` list of `__game` with `__thumb`, `__art`, `__callout`, `__detail` (`thumbnail-detail-picker`)
4. `__music` - `__deck` controls and dated `__songs` (`player-playlist`)
5. `__comic` - three-panel `__strip`
6. `__faq` - native `details` (`faq-block`)
7. `__contact` - `__form` message form
8. `__releases` - numbered list (`changelog-update-log`)
9. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-ink` | page, card and text colours |
| `--ik-accent`, `--ik-teal`, `--ik-sun` | coral, teal and yellow accents |
| `--ik-border` | outline and shadow colour |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-thumb` | thumbnail size (110px to 200px) |

Slots: each game's name, callout, facts and blurb; the `SONGS` list in script.js; FAQ entries; release rows.

## Behaviour
Clicking a thumbnail hides the other games and opens its detail beside the picture; clicking the picture again restores the grid and returns focus to it. Forms are demos and send nothing. The player synthesizes four short tunes with WebAudio after Play is pressed and pauses when the tab is hidden. Nothing is stored. Reduced motion stops the mascot bob and the thumbnail tilt.

## Accessibility
Thumbnails are real buttons with `aria-expanded`; forms use labels and live-region messages; the player has labelled buttons and a range input; focus outlines are visible.

## Remix ideas
- Turn the picker into a gallery of band albums with track details.
- Use a pixel-art skin with chunky bevels and an arcade palette.
- Replace the game thumbnails with recipes and the facts with cooking time and difficulty.
