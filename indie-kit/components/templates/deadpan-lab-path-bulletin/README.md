# Deadpan lab bulletin home page
Deadpan research-office home page: button nav, a last-updated stamp naming changed sections, a daily route statement and a per-section log.

## What it is
A whole home page for a very serious office that studies something very small. Ours is the invented Office of Continuous Line Studies, which draws one unbroken line a day and files it. The page reads like an institutional bulletin: filing-tab navigation, a title with a seal, a typed stamp saying when the page changed and which sections changed, a short statement of the day with a diagram, then numbered sections of dry record-keeping.

## Seen on
[asterion.neocities.org](https://asterion.neocities.org): the structure (top button nav, title, update metadata, short body) and the straight-faced research-lab mood. Ours is an original rebuild with an invented office, text and drawings.

## Anatomy
Root `.ik-deadpan-lab-path-bulletin`; sections in page order:
- `__nav` - six filing-tab links, current one highlighted. Pattern: `navbar-button-row`
- `__masthead` - seal (`__seal`), kicker, title, motto. (added; no pattern in the notes)
- `__stamp` - "Last Updated" and "Sections Updated" lines (`__stamp-jump` buttons), plus the `__stamp-mark` rubber stamp. Pattern: `last-updated-stamp`
- `__intro` - the short purpose text. (added)
- `__status` - statement of the day, the `__route` diagram, `__controls` and the `__shelf` result line. Pattern: `daily-path-status`
- `__concerns` - four `__concern` disclosures. (added)
- `__holdings` - resource list with small print. (added)
- `__log` - dated notes, each tagged with its section (`__log-tag`). Pattern: `changelog-update-log`
- `__figures` - standing figures as a definition list. (added)
- `__staff` - personnel with drawn portraits. (added)
- `__notice` - boxed notice. (added)
- `__commend` - commendations. (added)
- `__footer` - hours and reader number.

Every section also carries `__section` (shared padding and rule) and a `data-ik-section` name; `__body` and `__col` make the two columns.

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-panel` | sheet paper and lighter boxes |
| `--ik-ink`, `--ik-muted` | text, hard rules, small print |
| `--ik-accent`, `--ik-accent-ink` | navy bars, headings, links, the drawn line, and text on the bars |
| `--ik-seal` | red of the seal, numbers, notice |
| `--ik-rule`, `--ik-grid` | section rules and squared-paper lines |
| `--ik-flag` | highlighter for the current tab and a flagged section |
| `--ik-head-font`, `--ik-body-font`, `--ik-data-font` | heading, body and typewriter fonts |
| `--ik-trace-time` | how long the route takes to redraw |

Slots: nav labels, title and motto, both stamp lines, the statement text, the route (edit the `d` of `__route-line`; `pathLength="100"` keeps the redraw working), every list, and the footer. Remove any `__section` whole; add its name to the stamp with `data-ik-jump="<data-ik-section value>"`.

## Behaviour
The script does three things. A name in "Sections Updated" scrolls to that section and flags it in highlighter. "Retrace the route" redraws the day's line from its first point. "Check the upload shelf" reports the time and that nothing is new, and counts your checks in `localStorage` under `ik:deadpan-lab-path-bulletin`. With reduced motion the route is not redrawn and the flag appears without a fade.

## Accessibility
Landmarks for nav, header and footer; one `h1`; links, buttons and `details` are all keyboard operable with a visible outline. The diagram has a text description, the shelf result is a `role="status"` line, and decorative drawings are hidden from screen readers. Nothing flashes.

## Remix ideas
- Green-on-black terminal skin for a weather station that reports one cloud a day.
- Warm cream and brown for a biscuit standards committee, with the diagram swapped for a biscuit cross-section.
- Pale blue observatory version where the daily statement names the one star checked last night.
