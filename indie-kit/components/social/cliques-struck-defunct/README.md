# Cliques and fanlistings ledger
Two ruled-paper lists of cliques and fanlistings with pixel icons; closed ones are struck through.

## What it is
A tidy record of clubs you joined, with two columns on lined notebook paper: cliques and fanlistings. Each entry has a little bevelled pixel icon in its own colour, a name and a line of detail (join year or member number). Clubs that have shut down stay on the page, crossed out and greyed, with the reason in the detail line. A tally counts open and closed, and a checkbox hides the closed ones.

## Seen on
- [keysklubhouse.com](https://keysklubhouse.com/index2.html): lists of pixel cliques and fanlistings, with defunct ones struck through. Ours is an original rebuild of the idea, with invented clubs and art.

## Anatomy
- `.ik-cliques-struck-defunct` - root paper
- `__head`, `__title`, `__tally` (`__alive`, `__gone`), `__toggle`
- `__cols`, `__col`, `__sub` - the two columns and their headings
- `__list`, `__item` - each club; `data-ik-icon` sets the icon colour, `data-ik-gone="true"` marks a closed one
- `__note` - the explanation line, which also reports clicks

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | handwriting font and size |
| `--ik-card` | paper |
| `--ik-ink`, `--ik-dim` | main and quiet text |
| `--ik-line` | frame and ruled lines |
| `--ik-hot` | title and hover colour |
| `--ik-strike` | strike-through colour |

Slots: add `li` items, set `data-ik-icon` (any colour) and `data-ik-gone`, and edit the note.

## Behaviour
The script counts open and closed clubs, applies the hide/show choice (saved in `localStorage` under `ik:cliques-struck-defunct`), and answers clicks in the note line: closed clubs explain they are gone and give a small shake. Reduced motion removes the shake.

## Accessibility
Native links, list markup and a checkbox. Closed status is in words as well as the strike-through, and the tally and note are polite live regions.

## Remix ideas
- A glossy sticker-book look where each club is a round enamel pin.
- Terminal version with `[x]` and `[ ]` marks instead of strike-through.
- Add a "reopened!" state with a sparkle for clubs that came back.
