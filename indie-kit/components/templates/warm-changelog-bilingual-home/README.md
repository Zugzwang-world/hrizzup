# Warm bilingual home with changelog
Single-column warm home: logo, hand-drawn island map, notice, nav, currently box, house radio, pull quote, newsletter line and a long dated changelog.

## What it is
A homely personal-site template where the changelog is the main event. The invented site is Casa Marigold, Teo's house on the internet, with an English and Spanish switch that changes every labelled string in place.

## Seen on
[vinizinho.net](https://vinizinho.net) - borrows the single warm column with a map above the navigation, a currently box, an audio track beside a pull quote, an inline mail signup and a very long dated changelog. Ours is an original rebuild with invented content and art.

## Anatomy
1. `__banner` - sun logo, name, tagline and the EN/ES switch
2. `__map` - hand-drawn island map picture (inline SVG)
3. `__notice` - dashed note box
4. `__nav` - six text buttons (pattern `navbar-button-row`)
5. `__currently` - reading, watching, playing (pattern `currently-widget`)
6. `__audio` - mini player with play, bar and volume (pattern `player-mini-bar`)
7. `__quote` - pull quote between double rules (pattern `player-mini-bar`)
8. `__mail` - envelope icon and signup link (pattern `mailing-list-signup`)
9. `__changelog` - dated entries with a "show older" fold (pattern `changelog-update-log`)
10. `__badges` - two footer badges (pattern `site-badges-made-with`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | terracotta and marigold |
| `--ik-border`, `--ik-rule` | borders and dotted rules |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-width` | column width |

Slots: any element with `data-es` has a Spanish string next to its English text; the melody is the `TUNE` array in script.js.

## Behaviour
The language buttons swap each `data-es` element's text and remember the choice in `localStorage` (`ik:warm-changelog-bilingual-home`). The radio makes a short looping waltz with oscillators, only after the first press of play, and pauses if the tab is hidden. To use a real file, replace the player with an `<audio controls src="...">` and keep the fallback line as its inner text. Reduced motion stops the sun and the trail.

## Accessibility
Real links, buttons, range input and a native `details` fold; the progress bar has `aria-valuenow`; contrast is above 4.5:1.

## Remix ideas
- A midnight-blue version for a night-owl blog, with a moon logo and constellation map.
- A garden journal: swap the island map for a plot plan and the changelog for "what bloomed".
- A school-project archive with a map of the campus and a bell for the audio.
