# Pastel sparkle FAQ column
A soft, sparkly single-column artist homepage: faux-window header, FAQ, profile card and a wall of friend buttons.

## What it is
A starter home page for an illustrator or hobbyist. One stacked column of rounded pastel cards on a gingham backdrop, ending in a dense wall of 88x31 buttons. Everything on it is invented.

## Seen on
[plasticdino.net](https://plasticdino.net) - its one stacked column (title header, welcome, links, FAQ, profile, button wall at the bottom) and its soft, sparkly, friendly mood.

## Anatomy
Root: `.ik-pastel-sparkle-faq-column`. Sections in page order, with the kit pattern each one corresponds to:
- `__header` - faux window with sparkles, rainbow sparkle beside the title and a working close control (pattern: `sparkle-overlay`)
- `__welcome` - greeting card (pattern: `welcome`)
- `__divider` - twinkling pastel star dividers (used twice) (pattern: `divider-stars-sparkle`)
- `__links` - six bullet-separated links plus an email line with an envelope icon (pattern: `contact-links-card`)
- `__faq` - bold question headings with short answers (pattern: `faq-block`)
- `__about` - icon-labelled profile fields then a bio paragraph (pattern: `about-me-card`)
- `__random` - random splash-text button (pattern: `random-page-button`)
- `__wallbox` - twenty 88x31 friend buttons (pattern: `button-wall-88x31`)
- `__badges` - two small link-back badges (pattern: `link-back-button-code`)
- `__footer` - sign-off line (pattern: `footer`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page column background |
| `--ik-surface` | card background |
| `--ik-surface-2` | FAQ card background |
| `--ik-text` | body text |
| `--ik-muted` | quiet text |
| `--ik-accent` | headings and links (raspberry) |
| `--ik-accent-soft` | sparkles, shadows, bullets |
| `--ik-mint` | friends box background |
| `--ik-butter` | highlight yellow |
| `--ik-border` | card borders |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-btn-font` | button wall font |
| `--ik-btn-a` | button colour 1 (dark) |
| `--ik-btn-b` | button colour 2 (dark) |
| `--ik-btn-c` | button colour 3 (dark) |
| `--ik-btn-d` | button colour 4 (light) |
| `--ik-btn-e` | button colour 5 (light) |
| `--ik-btn-f` | button colour 6 (light) |
| `--ik-btn-fg-on-dark` | text on dark buttons |
| `--ik-btn-fg-on-light` | text on light buttons |
| `--ik-btn-edge` | button outline |

Slots: site title and subtitle; welcome text; six contact links and the email line; four FAQ questions and answers; profile fields and bio; splash texts in script.js; 20 friend buttons; two link-back badges.

## Behaviour
The close control on the header hides the window and offers a button to bring it back. The splash button picks a random line from a list in the script (never the same twice in a row). Nothing is stored. Reduced motion stops the sparkles, twinkles and wobble.

## Accessibility
Close, reopen and splash are real buttons with visible focus rings; the splash line is a polite status region; decorative sparkles and icons are hidden from screen readers; text is at least 4.5:1.

## Remix ideas
- A moody midnight version: indigo cards, silver sparkles and a moon for the close button.
- Swap the FAQ for a commissions sheet with prices and a status light.
- Turn the friend wall into a stamp collection with perforated edges.
