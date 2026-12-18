# Recent tracks list
A scrobble-style "recently played" list with thumbnails, relative times and play buttons that add new entries as you listen.

## What it is
The log of what someone has been listening to, in the loud style of a 2006 scene profile: black and hot pink, a lime heading, chequered or striped cover squares, "3 min ago" stamps and a little equaliser on the "now playing" line. Press a row's play button and after three seconds of listening the song lands at the top of the list as "just now". Songs are short synthesised loops.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [kelprot.neocities.org](https://kelprot.neocities.org/home.html) - Last.fm recently-played image widget.
- [scenemime.neocities.org](https://scenemime.neocities.org/) - Last.fm widget styled in site brown.
- [skep.place](https://skep.place/) - Latest Cheers section as short positive notes list.

## Anatomy
- `.ik-recent-tracks-list` - root; `data-ik-tracks` picks tunes (0 to 7), `data-ik-max` is the visible row count, `data-ik-seed` is `tune:minutes-ago` pairs for the starting history
- `__head` - `__heading`, `__user`
- `__now` - `__bars` (with `__bar` spans) and `__nowtext`
- `__list` - `__item` rows (`--fresh` for a new one) holding `__thumb` (`--0`, `--1`, `--2` patterns), `__meta` (`__title`, `__artist`), `__when` (a `time` element), `__play`
- `__foot` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | text and heading type |
| `--ik-bg` | card background |
| `--ik-ink` | main text and borders |
| `--ik-muted` | secondary text |
| `--ik-pink`, `--ik-lime` | the two accents |
| `--ik-line` | row dividers |

Slots: heading, user line, footer line, the seed history, `TUNES` names. To feed a real history, build the `entries` array from your own JSON (`{i, at}` with `at` in milliseconds) instead of the seed.

## Behaviour
Play on a row loads that song and starts the loop; pressing it again pauses. Once a song has played three seconds it is added to the top of the list with a drop-in animation. Relative times refresh every 30 seconds while the tab is visible. Nothing is stored. With reduced motion the new row simply appears and the little equaliser updates about four times a second.

## Accessibility
Each row has a play button with the song name in its label; times use the `time` element; the now-playing line is a polite live region; focus rings are visible; the equaliser is decorative.

## Remix ideas
- A cosy cottagecore reading-log page with pressed-flower thumbnails.
- A green terminal `tail -f` log with timestamps in square brackets.
- A glossy 2008 profile box with star ratings and tiny album covers.
