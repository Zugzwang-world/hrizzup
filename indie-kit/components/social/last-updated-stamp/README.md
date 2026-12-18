# Last updated stamp
A rubber 'last updated' stamp on lined paper that shows the date, how long ago it was, and thumps down again on demand.

## What it is
The "last updated" line every personal site carries, drawn as an ink stamp. It shows the date, a friendly "n days ago", and changes its ink colour and a one-line joke as the page gets stale.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [asterion.neocities.org](https://asterion.neocities.org/) - 'Last Updated' date plus 'Sections Updated' line naming changed sections.
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/) - Plain last-updated line near the footer.
- [antikrist.lol](https://antikrist.lol/) - Last Updated date in footer with est. years.
- [clubnintendoarchives.neocities.org](https://clubnintendoarchives.neocities.org/) - Dated last-updated line near the top.
- [frammyjammy.com](https://frammyjammy.com/) - Timestamp in the status panel.
- [incessantpain.neocities.org](https://incessantpain.neocities.org/) - Dated footer line with a tiny icon and animated divider GIF.

## Anatomy
- `.ik-last-updated-stamp` - root, holds tokens and `data-ik-date`
- `__paper` - the lined page the stamp lands on (`__title`, `__line` are demo content)
- `__stamp` - the stamp: `__top` label, `__date` (a `time` element), `__ago`
- `__mood` - the polite line about freshness
- `__tools` and `__btn` - the demo buttons (a real site would drop them)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-stamp-font` | text and stamp lettering |
| `--ik-paper`, `--ik-rule`, `--ik-margin` | the page |
| `--ik-ink-text` | text colour |
| `--ik-stamp-ink` | ink colour (overridden by the age states) |
| `--ik-stamp-size` | overall stamp size |
| `--ik-button-bg` | button face |
| `--ik-stamp-time` | thump length |

Slots: `data-ik-date` (ISO date), the title and log lines. Age bands set `data-ik-age` to fresh, recent, old or ancient.

## Behaviour
The script formats the date, counts days to today and picks an age band and a joke. "Stamp today's date" saves today's date in `localStorage` under `ik:last-updated-stamp` and replays the thump; the other button restores the original. With reduced motion the stamp simply changes.

## Accessibility
Real buttons, visible focus ring, a `time` element with a machine date, and the freshness line is announced politely. Ink colours all pass 4.5:1 on the paper. No flashing.

## Remix ideas
- A glowing neon "UPDATED" sign that flickers once when the page loads.
- A tiny library-card date stamp pressed into a due-date slip.
- A green terminal line: `last login: ... 3 days ago`.
