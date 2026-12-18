# Cream cat button widget column
A cosy cream-coloured home with a column of small, working widgets and a stamp strip.

## What it is
A centred page on a dotted cream ground with periwinkle bevelled panels. Eight channel-style buttons each carry a drawn cat head (one shared SVG symbol), and the widgets below all work: poll, mood, temperature units, guestbook, counter and a floating music toggle.

## Seen on
[jeith.com](https://jeith.com): borrows the cream centred column of tiny widgets, the icon-button navigation, the four-option poll, the mood and album widgets, the counters, the ring, the shrine stamp strip and the corner music toggle. Everything here is invented.

## Anatomy
- `__border`: the beaded border strip (top and footer)
- `__header`: title and subtitle
- `__updates`
- `__nav` (icon-button-nav)
- `__mood` (status-mood-widget)
- `__album` (currently-widget)
- `__poll` (poll-vote-widget)
- `__guestbook`
- `__ring` (webring-badge-widget)
- `__stats` (visitor-stats-box)
- `__buttons` (link-back-button-code)
- `__shrine` (shrine-page): `__stamp` strip
- `__bgm` (bgm-toggle-corner)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | cream page |
| `--ik-surface` | panels |
| `--ik-text` | text |
| `--ik-accent` | deeper periwinkle |
| `--ik-border` | panel borders |
| `--ik-soft` | button gradient end |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: poll options (also in script.js), update lines, nav labels, album text, stamp labels.

## Behaviour
Votes, guestbook notes and the visit counter are stored in `localStorage` under `ik:cream-cat-button-widget-column`. The music toggle creates WebAudio on first press and plays a soft loop, stopping when the tab is hidden. Reduced motion removes hover lifts and bar growth.

## Accessibility
Forms are labelled, radio group is native, result bars have text percentages. Decorative SVG is hidden from assistants.

## Remix ideas
- Sunset peach and teal with fox icons.
- A night version with a deep navy ground and glowing buttons.
- A school-club noticeboard with paper pins instead of beads.
