# Text-forward brain dump stack
A calm one-column personal hub: name header, avatars, badge links, short dated posts, updates and home-made music players.

## What it is
A starter page for someone who wants a quiet, text-first home away from social feeds. Paper colours, serif headings, and a few small toys: a clickable avatar and two music players that synthesise their own tunes.

## Seen on
- [pirahxcx.neocities.org](https://pirahxcx.neocities.org) - borrows its structure and mood: one stack of sections between a stylised name at the top and bottom, with avatars, badge links, a brain-dump post list, an updates feed and self-built players. Ours is an original rebuild.

## Anatomy
1. `__masthead` - spaced-letter name, motto and a line-drawn bicycle doodle (`__doodle`)
2. `__about` - text and four captioned avatars (`profile-card-oldsocial`)
3. `__contact` - row of badge links (`contact-links-card`)
4. `__braindump` - dated posts (`blog-post-list`)
5. `__updates` - dated list with an atom button (`changelog-update-log`, `follow-feed-buttons`)
6. `__players` - a playlist player and a mini widget (`player-playlist`)
7. `__footer` - the name again

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card colour |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | links, hover, player states |
| `--ik-border` | rules |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the name, motto, avatar captions, posts, update lines and track names (notes live in `script.js`).

## Behaviour
Avatar one cycles three moods. The playlist player plays four invented synth loops with play/pause, previous, next, track picking and volume; the mini widget plays a short kettle tune; only one plays at a time and both stop when the tab is hidden. Nothing is stored. To use a real audio file, replace the sequencer with an `<audio>` element and wire the same buttons to `play()` and `pause()`.

## Accessibility
Real buttons and a labelled range input; the "now playing" line is a status region. No motion to reduce. Text contrast is high on the paper background.

## Remix ideas
- A dark-mode "night shift" version with cream text on slate.
- Swap avatars for hand-drawn portraits and add a fifth for the cat.
- Turn brain dump posts into collapsible notes with a tag filter.
