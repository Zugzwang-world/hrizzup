# Search bar
A portal-style search box with a colourful wordmark, scope radios, keyboard-driven suggestions and fake local results.

## What it is
The front page of a tiny early-web search engine. The visitor can type, see highlighted suggestions, pick a scope and get a list of results from a small invented index. "I'm feeling wacky" picks a random query.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-search-bar-retro` - root; tokens live here; `data-ik-results` caps the list
- `__logo` - wordmark, one `<span>` per coloured letter
- `__scopes` - radio group
- `__box` containing `__input` and `__suggest` (the listbox)
- `__go` and `__lucky` - the two bevelled buttons
- `__results`, `__count`, `__hit` - output area

## Customise
| Token | Controls |
|---|---|
| `--ik-blue`, `--ik-red`, `--ik-yellow`, `--ik-green` | logo letters and accents |
| `--ik-ink`, `--ik-field` | text and input |
| `--ik-panel`, `--ik-edge-dark`, `--ik-edge-light` | button and field bevels |
| `--ik-link` | result links |
| `--ik-font`, `--ik-size` | type |

Slots: wordmark, tagline, scope labels and the `PAGES` and `IDEAS` arrays at the top of `script.js`.

## Behaviour
Typing filters the suggestion list and bolds the match. Up and Down move the highlight, Enter fills the box, Escape closes. Submitting searches the in-script `PAGES` array and lists matches. To make it real, replace `search()` with a call to your own search page. Nothing is stored.

## Accessibility
Form is `role="search"`, input is a combobox with `aria-activedescendant`, suggestions are options, and results appear in an `aria-live` region. Buttons and field show a thick blue focus ring. No animation.

## Remix ideas
- Dark terminal search with a block cursor and green results.
- Library card-catalogue drawer look.
- Pastel kawaii search with a magnifier emoji and pill suggestions.
