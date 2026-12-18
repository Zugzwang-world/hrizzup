# Plain HTML thumbnail rows with a robot mascot
A deliberately plain stacked page: rules, text nav, thumbnail rows as section links, a robot spokesperson with a hand-washing reminder, and a one-track mini player.

## What it is
A starter template for the plain-HTML fan and zine hub. Nothing is boxed or decorated: the page is a white sheet divided by horizontal rules, with small picture links as navigation, a friendly mascot, and quirky footer notes. Two animated eyes flank the title.

## Seen on
- [bluef00t.neocities.org](https://bluef00t.neocities.org): borrows the structure and mood only: a plain single column split by horizontal rules, a short text nav, a bulleted updates list, rows of small thumbnail links per section, a recurring robot mascot with a public-health reminder, a small dark player, a "world wide web" badge and a footer with a birth date, credits and an in-joke. All pictures, names and words here are our own.

## Anatomy
- `.ik-plain-html-thumb-rows-robot-mascot__header` with `__eye` - `new:eyebar-gif-header`
- `.ik-plain-html-thumb-rows-robot-mascot__nav` - `navbar-button-row`
- `.ik-plain-html-thumb-rows-robot-mascot__updates` - `changelog-update-log`
- `.ik-plain-html-thumb-rows-robot-mascot__mascot` - `new:mascot-feature-blurb`: Sprocket is one inline SVG (antenna, blushing face, heartbeat chest screen, one arm waving)
- `.ik-plain-html-thumb-rows-robot-mascot__row` (Art, Music, Misc, Webmaster) with `__thumbs` / `__thumb` - `index-card-grid`; each thumbnail is an inline SVG on a cream mat with a small offset shadow and a slight alternating tilt that straightens on hover or focus
- `.ik-plain-html-thumb-rows-robot-mascot__player` - `player-mini-bar`
- `.ik-plain-html-thumb-rows-robot-mascot__footer` with `__badge` - `site-badges-made-with` and `footer-link-bar`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and mascot box colours |
| `--ik-text`, `--ik-link`, `--ik-visited` | text and link colours |
| `--ik-accent` | the reminder and hover colour |
| `--ik-border` | rules and frames |
| `--ik-player-bg`, `--ik-player-link` | the mini player |
| `--ik-heading-font`, `--ik-body-font` | font stacks |

Slots: title and byline, nav links, update entries, mascot quote list (in the script) and reminder, each thumbnail's picture and caption, player title, footer text. Tempo is `data-ik-tempo` on the player.

## Behaviour
"Another quote" cycles the mascot's lines. The player makes a short original waltz with WebAudio, created only after you press play, with play/pause and volume; it pauses if the tab is hidden. Nothing is stored. The eyes drift and blink slowly; reduced motion stops them.

## Accessibility
Real links, buttons and a labelled range; the quote is a polite live region; the player button has a changing label and `aria-pressed`. The thumbnails are described by their captions. Black on white and light blue on dark grey keep 4.5:1 contrast.

## Remix ideas
- Make it a field-notes page with pressed-leaf thumbnails and a bird mascot.
- Turn the eyes into a pair of googly eyes that follow the pointer.
- Dark mode with a terminal-green palette and the robot as a retro monitor.
