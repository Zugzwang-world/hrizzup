# Halo grid home with floating player
A boxed cyber-angel home page with creature files, an identity word list, a button wall and a draggable synth music player.

## What it is
A complete starter home page for a cosy, slightly techy personal site: a doubled italic title under a pixel halo, two columns of bordered boxes on a dark grid, a 88x31 button wall and a footer, with a little skinned music player floating in the top corner that visitors can drag out of the way. All content (Pip, the pocket glimmernook, Driftbell the dusk wisp, the buttons and tunes) is invented filler for a newcomer to replace.

## Seen on
- [controlcoreangel.neocities.org](https://controlcoreangel.neocities.org): borrowed the page's structure and mood (welcome with a Navigate prompt, link-back and socials, creature and adoptee info boxes, an "I am..." word list, a button wall, and a draggable player floating over it all). Ours is an original rebuild with its own names, words, art and code.

## Anatomy
Sections in order, with the kit pattern each one corresponds to:

| Section | Class | Kit pattern |
|---|---|---|
| Header with title, echo and halo | `__header`, `__title`, `__echo`, `__halo`, `__tagline` | doubled-title-banner |
| Floating player | `__player`, `__grip`, `__screen`, `__eq`, `__track`, `__time`, `__controls` | player-skinned-compact |
| Welcome box | `__welcome` | webmaster-says-box |
| Navigate | `__nav`, `__nav-toggle`, `__nav-list` | site-directory-details |
| Link back | `__linkback`, `__sitebtn`, `__code`, `__copy` | link-back-button-code |
| Socials | `__socials`, `__social-list` | contact-links-card |
| Creature file | `__creature`, `__art`, `__stats` | character-oc-sheet |
| Adoptable | `__adoptable`, `__credit` | adoptables-grid |
| Identity word list | `__identity`, `__words`, `__word` | identity-word-list |
| Who are you? | `__who`, `__roll`, `__roll-out` | about-me-card |
| Button wall | `__buttons`, `__wall`, `__b88`, `__brrrr` | button-wall-88x31 |
| Footer | `__footer` | badge-best-viewed |

Every class above is prefixed `ik-halo-grid-floating-player`. Boxes share `__box`, `__box-title` and `__box-body`, so any section can be removed or reordered on its own.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | page shell background and screen insets |
| `--ik-grid` | grid lines on the shell and box shadows |
| `--ik-panel` | box background and title colour |
| `--ik-ink` | main text on boxes and the player body |
| `--ik-soft-ink` | text on the dark shell |
| `--ik-accent` | pink accent: box headings, title shadow, player shadow |
| `--ik-accent-2` | cyan accent: halo, player text, Navigate button |
| `--ik-line` | borders and bevels |
| `--ik-font` | body font stack |
| `--ik-font-title` | title and heading font stack |
| `--ik-font-mono` | player, labels and code font stack |
| `--ik-speed` | equaliser and hover speed |

Content slots: the title and tagline, the welcome text, the page links, the link-back button and code, the elsewhere links, both creature files (inline SVG art, stats, blurb, credit), your name and the "I am..." words, the "who are you?" prompt, the buttons, and the footer lines. Track names and notes live in the `TRACKS` list at the top of `script.js`; `data-ik-tempo` on the root sets the speed (60 to 220).

## Behaviour
- **Navigate** opens and closes the page list (`aria-expanded`).
- **copy code** selects the snippet and copies it to the clipboard, with a fallback message.
- **roll me a title** picks a random word from the identity list for the visitor.
- **make them brrrr** toggles a small shake on the button wall.
- **Player**: Play synthesizes a short square-wave loop with WebAudio (nothing plays before a click), the equaliser bounces while it plays, the clock counts up, and the arrows switch tracks. It stops when the tab is hidden.
- **Dragging**: grab the stripy bar to move the player; it stays inside the page shell. Below 760px wide it sits in the flow under the header.
- Nothing is stored.

## Accessibility
All controls are real buttons and links with a visible cyan focus ring. The player's grip is a button that moves the player 10px per arrow key (40px with Shift). Track changes and copy results are announced through live regions. The creature drawings have text alternatives. With reduced motion on, the equaliser holds still and the brrrr button explains that the shake is resting. Text on boxes is dark ink on pale lilac, well above 4.5:1.

## Remix ideas
- "Make it a gothic version: black shell with cobweb grid, blood-red headings and a coffin-shaped player."
- "Turn it into a kawaii pastel page with a cloud backdrop, bubble-letter title and a cassette-styled player."
- "Swap the two columns for a desktop of windows, keeping the floating player as a draggable window."
