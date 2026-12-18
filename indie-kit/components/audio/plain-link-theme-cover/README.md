# Plain link theme cover
Not a player: a plain text link to a cover of a theme tune, with a file size and a credit line underneath.

## What it is
The most low-tech way to share music on a fan page: an ordinary link to an audio file, and a line saying who played it. This version keeps that look exactly (default blue link, serif page) and, to be demonstrable without files, plays an original ukulele tune made with WebAudio when you click.

## Seen on
[simpsonshomer.neocities.org](https://simpsonshomer.neocities.org/): a plain link to an MP3 cover of a show theme with a credit line, no embedded player. Ours is an original rebuild of the idea, with an invented show and tune.

## Anatomy
- `.ik-plain-link-theme-cover` - root, the whole plain page
- `__link` with `data-ik-play` - the audio link
- `__size` - the little file-size note
- `__credit` - who played it and who wrote it
- `__state` - a polite status line (empty until used)
- `__title`, `__sub`, `__list`, `__foot` - demo page text

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-bg`, `--ik-text` | page and text |
| `--ik-link` | link colour |
| `--ik-link-playing` | link and status colour while playing |
| `--ik-quiet` | credit, size and footer text |
| `--ik-rule` | rules and borders |

Slots: link text, file size, credit line; `data-ik-bpm` sets the tempo.

## Behaviour
Clicking the link plays the tune once and the link changes to "Stop: ..."; clicking again stops it. Audio is created only after the click. To use a real file, delete the script and set the link's `href` to your `.mp3`: the browser will handle it.

## Accessibility
It is a real link with `aria-pressed` state and a polite status line. No animation, and the colour change is backed by the "Stop:" text.

## Remix ideas
- A cosy diary page with a hand-lettered "listen" link and a pencil-drawn note icon.
- A terminal listing: `[audio] theme-cover.ogg  21s  by wilhelmina`.
- A tiny download-arrow icon and a tracklist of three covers, each a plain link.
