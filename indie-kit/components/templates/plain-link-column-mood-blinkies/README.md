# Plain link column home with mood and blinkies
A quiet old-web home page: a plain link column, a mood and temperature stats box, a blinkie row, a link-me button and a trinket under the footer.

## What it is
A starter home page for someone who wants an unshowy personal site. Everything is plain text links in boxes with a warm paper palette. The mood buttons really change the status line and are remembered; the temperature flips between Celsius and Fahrenheit; the shell under the footer opens a small knickknacks note.

## Seen on
[antikrist.lol](https://antikrist.lol): borrows its structure and mood, a vertical link list, second link group, link-me button, stats block, blinkie row and a trinket under the footer. All text and art here are original.

## Anatomy
- `__header` - site title and tagline
- `__nav` - main vertical link list (pattern `sidebar-link-boxes`)
- `__links` - second group of links (`sidebar-link-boxes`)
- `__linkme` - site button with copyable code (`link-back-button-code`)
- `__welcome` - short greeting
- `__stats` - mood widget and temperature line (`status-mood-widget`)
- `__blinkies` - a row of 150x20 blinkies and a small drifting seal (`blinkies-150x20-set`)
- `__recent` - three dated notes
- `__footer` - last-updated stamp with established year (`last-updated-stamp`)
- `__trinket` and `__knickknacks` - the tucked-away shell link (`hidden-trinket-link`)
- the nav also holds the cliques link (`cliques-fanlistings`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | body text |
| `--ik-accent` | links and the title |
| `--ik-border` | box edges and rules |
| `--ik-muted` | secondary text |
| `--ik-heading-bg` | box heading bars |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: site name, tagline, every link, the mood list (`data-mood` and `data-face` on each button), the temperature text, blinkie texts, notes, the footer date and the knickknacks text.

## Behaviour
The script keeps the chosen mood in `localStorage` under `ik:plain-link-column-mood-blinkies:mood`, flips the temperature unit, and selects the link-me code on request. Blinkies and the seal animate gently; reduced motion stops them. The knickknacks box uses `:target`, so it needs no script.

## Accessibility
Real links and buttons with visible focus; the current page is marked with `aria-current`; the mood text is a polite live region. Colours keep at least 4.5:1 contrast. No fast flashing.

## Remix ideas
- Swap to a night palette (deep teal page, cream text) for a moonlit version.
- Replace the seal with your own mascot and the shell with a tiny object you love.
- Turn the link column into a right-hand sidebar and put the blinkies in the footer.
