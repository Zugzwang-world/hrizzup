# Aero tropic centred column (home page)
Glossy Y2K beach home page in one centred column: swaying palm and logo, bio, social pills, tide log, guestbook and a pokeable mascot.

## What it is
A complete starter home page for an artist or hobby game maker who misses the shiny, sky-blue look of early-2000s console menus. Everything sits in one friendly column on a cloudy sky: a little palm tree swaying next to a chunky outlined logo, a welcome line that points to a pet page, a bio with kaomoji, a bubble divider, glossy social pills, a scrolling update log, a guestbook button under a "decoration" label, and a round sea-pup mascot at the bottom that sticks its tongue out when poked. A shiny ♪ button plays a synthesized beach loop, only when clicked.

## Seen on
- [knoxstation.neocities.org](https://knoxstation.neocities.org): the top-to-bottom order of a short artist home page (beach picture, logo, welcome, bio, divider, social links, update log, guestbook, mascot joke) and its cheerful Y2K/Aero mood. All names, text and art here are invented.

## Anatomy
The root `.ik-aero-tropic-centered-column` is the page shell (sky background, tokens, `data-ik-*` settings); `__column` centres the sections. In order:

| Section | Class | Kit pattern |
|---|---|---|
| Header: swaying SVG palm, outlined logo, tagline, tune button, wave line | `__header` (`__palm`, `__logo`, `__tagline`, `__bgm`, `__waves`) | animated-header-picture, wordart-styles, bgm-toggle-corner |
| Welcome line with pet-page link | `__welcome` | welcome-greeting |
| About: faceted low-poly avatar, bio, skill chips | `__intro` (`__avatar`, `__intro-text`, `__chips`) | about-me-card |
| Look-around line and floating bubble divider | `__outro` (`__bubbles`) | image-divider |
| Glossy social link pills | `__social` (`__social-list`, `__pill`) | contact-links-card |
| Scrolling dated update log with a NEW tag | `__updates` (`__log`, `__new`) | changelog-update-log |
| "Decoration" label, guestbook button, sticker badges | `__decor` (`__label`, `__guestbook`, `__stickers`) | guestbook-link-button |
| Pokeable mascot with speech bubble and sign-off | `__mascot` (`__mascot-btn`, `__mascot-say`, `__small`) | mascot-picture-footer |

Section headings share `__heading` (a glossy capsule). Each section's markup stands alone, so any one can be removed or swapped.

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | the sky gradient |
| `--ik-sea` | aqua glossy halves, bubbles, dashed dividers |
| `--ik-glass`, `--ik-glass-edge` | panel fill and white highlights |
| `--ik-ink` | text and outlines |
| `--ik-link` | links and the decoration label |
| `--ik-accent`, `--ik-accent-ink` | lime fronds, chips, guestbook button, NEW tags |
| `--ik-warm` | palm trunk, coconuts, mascot tongue |
| `--ik-font-body`, `--ik-font-display` | body and logo/heading fonts |
| `--ik-radius` | panel corners |
| `--ik-sway-time` | palm sway speed |

Slots: site name and tagline, welcome line and its link, bio heading, paragraphs and chips, outro line, social links, update log entries, guestbook link and sticker texts, mascot speech lines (in `script.js`) and sign-off. Settings: `data-ik-tempo` (milliseconds per note, 160 to 900) and `data-ik-volume` (0.01 to 0.4).

## Behaviour
- **Tune button:** the first click creates a WebAudio context and loops a short triangle-wave melody over a soft sine bass; the next click stops it, and it also stops when the tab is hidden. Nothing ever plays on load.
- **Mascot:** each poke toggles the tongue, cycles to the next speech line and does a quick wiggle (skipped with reduced motion).
- Nothing is stored. Reduced motion stops the palm sway, the floating bubbles, the tune icon bob and the wiggle; hover lifts lose their transition.

## Accessibility
Every control is a real `<button>` or `<a>` with a visible focus ring. The tune and mascot buttons report their state with `aria-pressed`; the mascot's speech is a polite live region. Decorative art (palm, bubbles, avatar, kaomoji) is hidden from screen readers. The update log is a focusable scroll box so keyboards can scroll it. Text is dark navy on near-white glass, or dark green on lime, well above 4.5:1; the white logo has a thick navy outline. Collapses to one narrow column at 320px.

## Remix ideas
- Night-swim version: deep navy sky, glowing cyan glass panels, a moon instead of the sun glare and bioluminescent bubbles.
- Bubblegum arcade: pink and mint tokens, a candy-striped palm and a chunky pixel font stack for the logo.
- Frosty winter cove: ice-blue glass, a pine tree in place of the palm, snowflake "bubbles" and a penguin mascot.
