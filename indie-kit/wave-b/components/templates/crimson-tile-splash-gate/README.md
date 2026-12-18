# Crimson tile splash gate
Saturated tiled splash page: banner, site facts, doormat accessibility ratings, contact, a remembered theme picker with previews and enter doors.

## What it is
A complete home-page template for a personal site that greets visitors at the door before letting them in. The wallpaper is a dense, layered lattice of checks, diagonals and dots in hot garnet reds, and every section sits on a solid cream plate with a double gold border and a hard shadow. Before the visitor enters, the page tells them honestly how loud the design is, how it does with keyboards and screen readers, and how much JavaScript it uses, then lets them pick a calmer theme that is remembered next time. All names, text and artwork (Garnet Hollow, Pell and Juniper, the moth shrine) are invented placeholders.

## Seen on
- [heart143.neocities.org](https://heart143.neocities.org): the entrance-page structure (site facts, upfront accessibility ratings, contact, theme picker with dimmed previews) and the indulgent, saturated, heavily patterned mood.

## Anatomy
Root `.ik-crimson-tile-splash-gate` is the whole page; `__shell` lays the sections out on a grid (two columns, one column under 44rem). Sections in order:

| Section | Class | Kit pattern |
|---|---|---|
| Banner with beating gem, title and tagline | `__banner`, `__kicker`, `__title`, `__gem`, `__tagline` | `splash-enter-page` |
| Site facts (name, address, keepers, last update) | `__siteinfo`, `__facts` | `site-info-card` |
| Doormat ratings with diamond pips | `__ratings`, `__rating`, `__pips`, `__rating-note` | `notice-warning-boxes` |
| Contact with copy button | `__contact`, `__email`, `__copy`, `__copy-status` | `contact-links-card` |
| Comfort options: theme picker with dimmed previews | `__themes`, `__choices`, `__choice`, `__swatch`, `__theme-status`, `__soon` | `theme-switcher` |
| Enter doors | `__enter`, `__door`, `__door--quiet` | `splash-enter-page` |
| Footer with 88x31 link buttons | `__footer`, `__buttons`, `__button` | `tile-patterns-set` backdrop plus link buttons |

Shared parts: `__ribbon` (heading band, `__ribbon--warn` drops the fleurons) and `__sr` (visually hidden text).

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | wallpaper base colour |
| `--ik-bg-2` | wallpaper checker tiles and email chip |
| `--ik-pattern` | lattice lines, dots and gem shine |
| `--ik-panel` | panel plate colour |
| `--ik-ink` | body text colour |
| `--ik-ribbon` | heading ribbons, title and main buttons |
| `--ik-ribbon-ink` | text on ribbons and buttons |
| `--ik-trim` | double gold borders, focus rings and title shadow |
| `--ik-shadow` | hard drop shadows and outlines |
| `--ik-font-head` | headings, title and doors |
| `--ik-font-body` | body text |
| `--ik-gap` | space between panels |
| `--ik-beat-speed` | length of one gem heartbeat |

Each theme (`garnet`, `dusk`, `quiet`, `plain`) is just a block of these tokens keyed by `data-ik-theme`; add a theme by adding a block and a matching radio card. Content slots: the banner lines, the facts list, each rating (name, pips, spoken score, note), the contact address (`data-ik-email` on the root plus the visible spelled-out version), the theme cards, the two doors and the footer buttons and line.

## Behaviour
- Choosing a theme card sets `data-ik-theme` on the root, announces the change and saves it in `localStorage` under `ik:crimson-tile-splash-gate:theme` (inside try/catch, so it still works for one visit without storage). The saved theme is applied on load.
- Theme previews are drawn with that theme's own tokens, shown dimmed and grey until hovered, focused or chosen.
- "copy the address" copies `data-ik-email` to the clipboard; if the browser refuses, it highlights the spelled-out address and says so.
- The gem in the title beats like a slow heart with CSS. Reduced motion stops the beat, the preview fades and the button press nudge.

## Accessibility
Every control is a real link, button or radio input inside a fieldset, with thick gold focus rings and dashed rings on the theme cards. Rating pips are hidden from screen readers and replaced by spoken scores ("4 out of 5"). Theme and copy results go to polite live regions. The `plain` theme removes every pattern and switches to black on white, and the `quiet` theme lowers saturation for visitors who find the default too intense. Text on every plate meets 4.5:1 in all four themes.

## Remix ideas
- "Make it a deep-sea gate: navy and bioluminescent teal tiles, a pulsing jellyfish instead of the gem, and ratings for 'pressure' and 'darkness'."
- "Turn it into a candy-shop entrance with pink and mint gingham, a wrapped-sweet gem, and the doors as shop-bell buttons."
- "Restyle as a gothic chapel door: black lace lattice, silver trim, blackletter-ish serif headings and a candle that flickers slowly instead of beating."
