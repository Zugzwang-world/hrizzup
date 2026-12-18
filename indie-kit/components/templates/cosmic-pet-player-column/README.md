# Cosmic pet and player column (home page)
A friendly, centred single-column home page for a game maker: moon dark-mode switch, icon nav, a mini music player, link-to-me code, a playable pet dog and a button wall.

## What it is
A cute starter home page where every block really works. The tunes are three short original melodies played by WebAudio only after you press play, the pet remembers how it is doing, and the moon flips between a lavender day and a starry night.

## Seen on
[ginacities.com](https://ginacities.com): borrows its structure and mood only (one centred column of stacked blocks with a moon toggle, an icon row, a mini player, a link-back banner with copyable code, an adoptable pet, a contact list and small buttons). All art, copy and code are our own.

## Anatomy
1. `__top` - theme toggle (`theme-switcher`)
2. `__header` - planet picture, title and tagline
3. `__nav` - seven icon links (`icon-button-nav`)
4. `__player` - tune, controls, time and volume (`player-mini-bar`)
5. `__linkback` - animated banner and copyable code (`link-back-button-code`)
6. `__pet` - adopt, feed, play, pat, start over (`virtual-pet`)
7. `__contact` - where to find me (`contact-links-card`)
8. `__buttons` - five 88x31 friend buttons (`button-wall-88x31`)
9. `__footer` - sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | page and block backgrounds |
| `--ik-text`, `--ik-on-accent` | text and button text |
| `--ik-accent`, `--ik-accent-2` | main and highlight colours |
| `--ik-border` | block edges |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-star` | stars in the background (transparent in light mode) |

The dark palette lives in the `[data-ik-theme="dark"]` rule: it only re-sets these tokens. Tunes are strings in `TRACKS` in `script.js`.

## Behaviour
The theme and pet are remembered in `localStorage` (`ik:cosmic-pet-player-column:theme` and `:pet`). The player makes sound only after the first press of play, pauses when the tab is hidden, and supports previous, next, repeat and volume. The pet gets hungrier and sadder slowly while the page is visible. Reduced motion stops floating and wagging.

## Accessibility
Native controls, `aria-pressed` on toggles, labelled meters and volume, a polite status line for the dog's speech, visible focus rings.

## Remix ideas
- A seaside theme: sand and teal, with a crab instead of a dog.
- Make the player a radio with three tiny stations and a tuning dial.
- Swap the pet for a houseplant that needs water and sunshine.
