# Whimsical music-and-neighbours column
A single centred home page column: nav row, song of the fortnight, neighbour grid, elsewhere links, changelog and mood widget.

## What it is
A starter home page for someone who keeps a small, cheerful corner of the web with music and shrines. Everything is invented sample content to replace with your own.

## Seen on
[foolsparadise.neocities.org](https://foolsparadise.neocities.org): borrows the one-column order and the music-beside-previous-songs idea. Original rebuild, no shared words or art.

## Anatomy
1. `__banner` - site title and tagline (decorated-unicode-headings style)
2. `__nav` - text link row with one loud link (navbar-button-row)
3. `__music` - featured song, synth player, previous list (player-mini-bar)
4. `__neighbours` - three-wide button grid (neighbours-affiliates-list)
5. `__elsewhere` - contact links and guestbook pointer (contact-links-card, guestbook-classic)
6. `__changelog` - dated updates (changelog-update-log)
7. `__mood` - mood box with a button (status-mood-widget)
8. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | column and box backgrounds |
| `--ik-ink` | text |
| `--ik-accent`, `--ik-accent-2` | headings, links |
| `--ik-border`, `--ik-soft` | borders, tile tint |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-wave-time` | title bob (2s to 6s) |

Slots: every section's text; the `TRACKS` and `MOODS` lists at the top of script.js.

## Behaviour
Play makes a short synthesised tune with WebAudio, only after a click; track buttons switch tunes; the volume slider works; the mood button cycles moods. Nothing is stored. Reduced motion stops the title bob.

## Accessibility
Real links and buttons, visible focus, `aria-current` on the current page and track, sound opt-in.

## Remix ideas
- A midnight-blue version with star dividers.
- Swap the neighbour grid for a four-wide sticker wall.
- Turn the changelog into a diary with mood icons.
