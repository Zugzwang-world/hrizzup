# Listening diary log
A plain-text, newest-first diary of what you listened to each day, with italics for favourites and a find-as-you-type box.

## What it is
A listening log as a web page that is proud to be only text: bold date lines, then one "artist - track" line per play, italics for the songs that stopped you in your tracks. A legend explains the italics and a pipe-separated nav links out. Because long logs are hard to scan, a small finder filters the days and highlights matches.

## Seen on
- [winter537.org](https://winter537.org/scromble.html): a bare text page of bold date lines with artist - track pairs and italics for special songs. Ours is an original rebuild of the idea, with our own invented artists and layout.

## Anatomy
- `.ik-listening-diary-log` - root and tokens
- `__head`, `__title`, `__nav`, `__legend` - heading block with pipe-separated links
- `__find`, `__input`, `__count` - the finder form, input and result count
- `__days` - two-column flow of days
- `__day`, `__date`, `__list` - one day, its bold heading and its lines (`<li>`; wrap favourites in `<i>`)
- `__foot` - archive note

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page background |
| `--ik-ink` | text colour |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-mark` | highlight colour for matches |
| `--ik-rule` | borders and dividers |
| `--ik-muted` | legend and footer text |
| `--ik-font`, `--ik-size` | font stack and base size |

Slots: title, nav links, legend, each day's heading and lines, footer.

## Behaviour
Typing in the finder hides lines that do not match, hides days left empty, wraps matches in `<mark>` and announces the count. Escape clears it. Nothing is stored. Nothing animates.

## Accessibility
Real headings and lists, a labelled search field, polite result count, visible focus rings, AA contrast.

## Remix ideas
- A green-phosphor terminal skin, dates in bright green.
- Hand-lined notebook paper with marker highlights for the favourites.
- Add a tiny per-week bar chart above the list, drawn from the same lines.
