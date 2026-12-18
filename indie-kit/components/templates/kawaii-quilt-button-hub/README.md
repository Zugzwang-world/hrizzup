# Kawaii quilt button hub
A cute, gif-rich artist hub: letter-spaced title, a looping animation, pixel friends, animated dividers and a patchwork grid of square buttons.

## What it is
A starter for an illustrator or pixel-artist home. One centred column framed by a striped quilt border; the main navigation is a patchwork of fifteen square image buttons. Everything is drawn in CSS and inline SVG, and every name is invented.

## Seen on
[artwork.neocities.org](https://artwork.neocities.org) - its single centred column of decorative strips (wordart title, looping video, pixel row, animated dividers, nav, quilt-style square buttons, blinkies and clique links).

## Anatomy
Root: `.ik-kawaii-quilt-button-hub`. Sections in page order, with the kit pattern each one corresponds to:
- `__head` - letter-spaced uppercase title flanked by spinning flowers (pattern: `wordart-styles`)
- `__video` - a muted, looping animation with a pause button and a facade-style caption (pattern: `video-embed-facade`)
- `__pixels` - eleven pixel characters; click one to hear its greeting (pattern: `pixel-art-showcase`)
- `__div--lights` - string of blinking Christmas lights (pattern: `divider-animated`)
- `__nav` - bulleted internal navigation of eight pages (pattern: `navbar-button-row`)
- `__div--glitter` - shimmering glitter strip (pattern: `divider-animated`)
- `__quilt` - fifteen square patchwork buttons for seasonal and themed subpages (pattern: `index-card-grid`)
- `__div--berries` - row of colour-shifting strawberries (pattern: `divider-animated`)
- `__blinkies` - nine animated 150x20 character badges with hover labels (pattern: `blinkies-150x20-set`)
- `__cliques` - adopted pixels, cliques and guestbook links (pattern: `cliques-fanlistings`)
- `__footer` - sign-off (pattern: `footer`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page column background (cream) |
| `--ik-surface` | sprite button background |
| `--ik-text` | ink colour for text and outlines |
| `--ik-muted` | quiet text |
| `--ik-accent` | strawberry red for headings and links |
| `--ik-pink` | quilt pink |
| `--ik-sky` | quilt sky blue |
| `--ik-sun` | quilt yellow |
| `--ik-leaf` | quilt green and cliques box |
| `--ik-border` | outlines |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-tile` | smallest quilt square width |

Slots: title words; looping video caption; eleven pixel friends and their greetings (HELLOS in script.js); eight nav links; fifteen quilt squares (name and icon); nine blinkies (icon, label); three collection links.

## Behaviour
The looping animation starts playing (paused under reduced motion, and when the tab is hidden) with a pause/play button; clicking a pixel friend selects it and prints its greeting in a status line. Nothing is stored. Reduced motion stops all other animation too.

## Accessibility
Buttons and links are real and focusable; blinky labels appear on focus as well as hover; decorative strips, flowers and sprites are hidden from screen readers or labelled; text is at least 4.5:1.

## Remix ideas
- A winter edition: snow-blue quilt, fairy lights and a mitten pixel row.
- Turn the quilt into a bakery menu where each square is a pastry.
- Use real hand-drawn thumbnails in the quilt and keep the blinkies as stamps.
