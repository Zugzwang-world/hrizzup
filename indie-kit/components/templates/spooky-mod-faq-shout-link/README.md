# Spooky fan-mod home with trailer, FAQ and shouted link
A dark story-mod landing page you can fill with your own game, mod or tale.

## What it is
A single-column home page for a fan project with a story: a header of three pictures around the logo, a short bulleted nav, a welcome banner above a trailer that loads only when pressed, an intro, an FAQ, one huge block of all-caps dialogue that is also a link, a chat banner and a tiny secret door at the bottom. Everything on it is invented.

## Seen on
[ourpleguy.neocities.org](https://ourpleguy.neocities.org) - borrows its structure and mood (header of three pictures, bullet nav, click-to-load video, FAQ, shouted-dialogue link, chat banner, secret picture link). This is an original rebuild with different words and art.

## Anatomy
- `__header` - three pictures around the logo; kit pattern `navbar-button-row` neighbours it (logo block `__logo`, side pictures `__side`)
- `__nav` - bulleted link list; `navbar-button-row`
- `__welcome` - banner `__banner` plus trailer `__video` (poster, screen, controls); `video-embed-facade`
- `__intro` - the what-is-this paragraph
- `__faq` - four `details` pairs `__qa`; `faq-block`
- `__shout` - the all-caps dialogue that is a link `__shoutlink`; `all-caps-dialogue-link`
- `__chat` - chat-server banner
- `__footer` - secret picture link `__secret`, legal line, back to top; `hidden-secret-link`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and panel backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | red accent and lamp-gold accent |
| `--ik-border` | outlines |
| `--ik-heading-font`, `--ik-font` | fonts |
| `--ik-flicker` | title flicker cycle (3s to 12s) |

Slots: the game and mod names, the four nav labels, the trailer captions (in `script.js`, `SHOTS`), the FAQ pairs, the shouted text, the chat blurb.

## Behaviour
Pressing the poster swaps it for a pretend player that counts 42 seconds, changes scene and caption every ten seconds, and can pause, replay or close. A real site would put its embed code where the player is, and only then. The secret door cycles three jokes on click. Nothing is stored.

## Accessibility
The poster is a button with a clear label, nothing loads until pressed, captions are in an `aria-live` region and the FAQ uses native `details`. Reduced motion stops the title flicker and scanlines. Text is bone on near-black.

## Remix ideas
- Sunny seaside mystery: swap to sky blues and sand, same structure.
- Retro terminal horror: green monospace, the shout block as an error message.
- Storybook gothic: parchment background with ink-red headings and a woodcut header.
