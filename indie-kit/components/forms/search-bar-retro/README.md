# Search bar
A bevelled early-web search portal with a pixel dog mascot, scope radios, keyboard suggestions, topic shortcuts and fake local results.

## What it is
The front page of a tiny early-web search engine, "Fetchit!", run by a dog. A raised bevelled box holds an inline-SVG pixel puppy, a chunky extruded wordmark and a sunken search well. The visitor can type, see highlighted suggestions, pick a scope, press a "Good bones" topic shortcut or "Sniff around" for a random query, and get a list of results from a small invented index.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-search-bar-retro` - root, the raised portal box; tokens live here; `data-ik-results` caps the list
- `__head` - mascot plus wordmark; `__dog` is the SVG (`__dog-ear`, `__dog-head`, `__dog-muzzle`, `__dog-dark`, `__dog-tongue`, `__dog-collar`, `__dog-tag`)
- `__logo`, `__tagline` - extruded wordmark and its subtitle
- `__form` - the sunken well; `__scopes` - radio group
- `__box` containing `__input` and `__suggest` (the listbox); `__go` - the Fetch button
- `__extras` - `__lucky` (Sniff around) and `__topics` with `__topic` shortcut buttons
- `__results`, `__count`, `__hit` - output area (hidden while empty)

## Customise
| Token | Controls |
|---|---|
| `--ik-logo`, `--ik-logo-shadow` | wordmark face and extrusion; the shadow colour also paints the Fetch button |
| `--ik-accent` | focus rings, selected suggestion |
| `--ik-match`, `--ik-url` | matched letters, result addresses |
| `--ik-ink`, `--ik-field` | text and input |
| `--ik-panel`, `--ik-edge-dark`, `--ik-edge-light` | portal box and every bevel |
| `--ik-link` | result links and topic shortcuts |
| `--ik-font`, `--ik-logo-font`, `--ik-size` | type |

Slots: wordmark, tagline, the SVG mascot (swap in any 16x13 pixel drawing), scope labels, topic buttons, and the `PAGES` and `IDEAS` arrays at the top of `script.js`.

## Behaviour
Typing filters the suggestion list and bolds the match. Up and Down move the highlight, Enter fills the box, Escape closes, clicking a suggestion searches it. Submitting searches the in-script `PAGES` array (a trailing "s" is ignored, so "snails" finds "snail") and lists matches with a joke count line; no hits brings back "a sock instead". Topic buttons and Sniff around fill the box and search at once. To make it real, replace `search()` with a call to your own search page. Nothing is stored. No animation.

## Accessibility
Form is `role="search"`, the input is a labelled combobox with `aria-activedescendant`, suggestions are options, and results appear in an `aria-live` region. Every button is a real `<button>` with a thick blue focus ring. The mascot is decorative and hidden from screen readers.

## Remix ideas
- Dark terminal search with a block cursor, a pixel robot mascot and green results.
- Library card-catalogue drawer look: wooden box, typewriter wordmark, results as index cards.
- Pastel kawaii search with a pixel bunny, a bubble wordmark and pill-shaped topic shortcuts.
