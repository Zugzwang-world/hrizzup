# Now page block
A pinboard of sticky notes saying what you are reading, making, listening to and learning right now, with a freshness stamp.

## What it is
A "now page": a living snapshot of what you are focused on this season. Six pinned notes, each with a label, under a big `/now` title and an updated date.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frills.dev](https://frills.dev/) - Latest status note about site rebuild with link to past statuses.
- [joroki.neocities.org](https://joroki.neocities.org/) - Long bulleted topic list as an index.
- [linwood.neocities.org](https://linwood.neocities.org/) - 'current status:' label slot.
- [solflo.neocities.org](https://solflo.neocities.org/) - Links to a now page and a haunts page.
- [unexplainedsightingsofcowboys.neocities.org](https://unexplainedsightingsofcowboys.neocities.org/) - Games I'm playing, split into multiplayer and singleplayer subheadings.

## Anatomy
- `.ik-now-page-block` - root, tokens, `data-ik-updated` (a `YYYY-MM-DD` date)
- `__head`, `__title`, `__lede`, `__when`, `__ago` - header and date line (`__ago` is filled by script)
- `__board` - grid of notes
- `__note` plus a colour modifier (`--yellow`, `--pink`, `--blue`, `--green`, `--lilac`, `--peach`) with a `__label` and a paragraph
- `__foot` - explanatory line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and note fonts |
| `--ik-board`, `--ik-text` | board and text |
| `--ik-title`, `--ik-pin`, `--ik-border` | headings, pins, outlines |
| `--ik-yellow`, `--ik-pink`, `--ik-blue`, `--ik-green`, `--ik-lilac`, `--ik-peach` | note colours |

Slots: note labels and text, name, date.

## Behaviour
The script turns the update date into "N days ago" and warns when it is stale. Nothing is stored. Reduced motion removes the hover tilt.

## Accessibility
List of notes with real headings, `time` element for the date, high-contrast dark text on pale notes.

## Remix ideas
- A terminal `cat now.txt` readout with blinking cursor.
- A trading-card sheet with one card per area of life.
- A cosy handwritten journal page with washi tape instead of pins.
