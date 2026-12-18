# Playlist player
A mixtape-on-notebook-paper player with a selectable track list, transport buttons and volume.

## What it is
A tracklist you can click: each line is a song, the current one is highlighted in yellow marker, and prev, play and next sit underneath with a volume slider. It is drawn as a page torn from a ruled school notebook with washi tape. Songs are short original loops synthesised in the browser.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [pirahxcx.neocities.org](https://pirahxcx.neocities.org/) - Several self-built players and a mini widget plus a cooking playlist.
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/) - Music block as a bold-labelled text list of albums and tracks linking to a separate Webamp page.
- [lilithpup.dev](https://lilithpup.dev/) - Boxed music player pointing at a playlist.
- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - Music player with play control and PLAYLIST.
- [nomnomnami.com](https://nomnomnami.com/) - Soundtrack player with dated entries.
- [philia995.neocities.org](https://philia995.neocities.org/) - Audio widget showing loading and 00:00, plus a text playlist of artist and track.

## Anatomy
- `.ik-player-playlist` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__tape`, `__heading`, `__sub` - the decoration and titles
- `__list` - ordered list built by the script; each `__item` holds a `__track` button with `__num`, `__name`, `__who`, `__len`
- `__item--on` - the current song
- `__deck` - `__prev`, `__play`, `__next`, `__time`, `__vol` with `__volume`
- `__note` - handwritten footnote

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-paper` | page colour |
| `--ik-line` | ruled lines |
| `--ik-margin` | red margin line, track numbers, accents |
| `--ik-ink` | text and button outlines |
| `--ik-highlight` | marker on the current song, play button |
| `--ik-tape`, `--ik-hole` | washi tape and punch holes |
| `--ik-spacing` | ruled line height |

Slots: heading, sub line, footnote, `data-ik-tracks`, and the song names in `TUNES`.

To use real files, replace the engine block with an array of `{title, artist, src}` and one `Audio` element; keep the list builder and `paint()` as they are.

## Behaviour
Press any song or play to create the WebAudio context and start the loop. When a loop finishes the player moves on to the next song. Volume maps to the master gain. Nothing is stored. With reduced motion the page stops tilting and the note stops bobbing.

## Accessibility
All controls are real buttons; the current song has `aria-current`. Focus rings are dashed and visible. No flashing.

## Remix ideas
- A pastel kawaii tracklist with heart bullets and sticker corners.
- A dark gothic grimoire index with candle-flame marker for the current song.
- A terminal `ls`-style listing with `>` as the cursor.
