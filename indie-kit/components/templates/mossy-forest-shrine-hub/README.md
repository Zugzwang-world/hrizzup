# Mossy forest shrine hub
A cosy fantasy-forest home page: a splash gate, a mascot welcome and a directory of icon-bulleted link lists.

## What it is
A starter home page for a shrine-and-hobby site. It opens with a framed gate (logo, a drawn clay whistle, four notices and an Enter button) and continues into a hub with the nav, a welcome beside a mossy mascot screen, five link groups, fan buttons and a link-back box. All art is inline SVG and CSS.

## Seen on
[webforests.neocities.org](https://webforests.neocities.org): borrows the splash-then-hub structure, the sectioned icon-bulleted lists, the struck-through roadmap links and the mascot-led welcome. Everything here is invented.

## Anatomy
- `__splash` (splash-enter-page): crest, logo, tagline, `__whistle` picture, `__notices` (notice-warning-boxes), `__enter` and `__lute`
- `__nav` (navbar-button-row), repeated as `__nav--foot`
- `__welcome` (webmaster-says-box): text, `__says` with mascot and mossy `__screen`
- `__directory` (link-directory-categorized): five `__group` lists, `__future` struck-through links (new:struck-through-future-links), `__new` badges (new-updated-badge-inline)
- `__buttons` (buttons-88x31-set)
- `__linkback` (link-back-button-code)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface`, `--ik-text` | parchment panels and their text |
| `--ik-accent`, `--ik-border` | gold frame, rules, panel borders |
| `--ik-moss` | leaf bullet colour |
| `--ik-glow` | text on the dark background |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: logo name, notices, nav labels, welcome text, the Pip sayings (array in script.js), the five groups, buttons and the link-back code.

## Behaviour
Enter scrolls to the hub. "another" cycles Pip's sayings. Copy code selects and copies the snippet. The lute button creates WebAudio only after it is pressed, plays a slow looping tune and stops when the tab is hidden. Nothing is stored. Under reduced motion the NEW badge stops pulsing and scrolling is instant.

## Accessibility
All controls are real buttons or links with a visible focus ring. Notices are a list. The art has labels or is hidden. Parchment text is dark on cream; the dark forest text is light.

## Remix ideas
- A sea-cave version: teal and shell-pink, with a lighthouse mascot.
- A desert-library version in sand and ink, with scroll-shaped bullets.
- A winter cabin: frost whites, a stove mascot and snowflake bullets.
