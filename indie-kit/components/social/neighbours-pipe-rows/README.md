# Neighbours in pipe-separated rows
A plain typewriter list of neighbouring sites in three rows, names split by vertical bars, with a tally of the doors you've tried.

## What it is
The humblest neighbours list: no buttons, just site names in rows separated by pipes. Each row is a little "street", and clicked names get a tick so visitors can track which neighbours they've visited.

## Seen on
Observed on [badgraph1csghost.neocities.org](https://badgraph1csghost.neocities.org/): a "Neocities Neighbours" section as rows of site names separated by vertical bars, in three rows. Ours is an original rebuild of the idea, with invented sites and a visited tally added.

## Anatomy
- `.ik-neighbours-pipe-rows` - root and tokens
- `__title`, `__intro` - heading and blurb
- `__rows`, `__row`, `__street`, `__bar` - three rows, their street names and the pipes
- `__link--tried` - modifier the script gives a visited link
- `__foot`, `__tally`, `__reset` - tally and reset button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | paper and text |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-pipe` | the vertical bars |
| `--ik-street` | row labels |
| `--ik-border`, `--ik-mark` | outlines and highlight |

Slots: title, intro, street names, the link names and targets.

## Behaviour
Clicking a link ticks it and stores the indexes in `localStorage` under `ik:neighbours-pipe-rows`; "forget my visits" clears them. In real use remove the `preventDefault` so links open. Nothing animates.

## Accessibility
Pipes are `aria-hidden`; links are real anchors with focus outlines; the tally is a polite live region; ticks are added through CSS plus colour change.

## Remix ideas
- A glowing neon street-sign version, one row per sign.
- A pixel-font arcade high-score board.
- Pastel rows with heart separators instead of pipes.
