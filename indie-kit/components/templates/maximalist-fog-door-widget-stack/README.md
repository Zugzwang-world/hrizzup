# Maximalist fog door and widget stack
A navy-and-gold maximalist home: a foggy door entrance with a notice, then a long centred stack of buttons, stamps, updates, todo, sounds, chatbox, piano and a jungle.

## What it is
A starter for a dense, playful personal site. It opens on the home stack (set `data-ik-start="entry"` to begin at the entrance instead): a ticker, a clock and mood line, clusters of 88x31 buttons and stamps, updates with an "old updates" link, a todo list, a tiny sound player, a chatbox beside a visitor counter, a ring row, a playable piano, a recent-tracks list and a picture of a jungle. The entrance is a drifting fog scene with an open door and a bold notice.

## Seen on
[kelprot.neocities.org](https://kelprot.neocities.org) - borrows its structure and mood: the foggy entrance with a door and usage notice, then a long centred column crowded with button clusters and widgets. This is an original rebuild with invented name, copy and art.

## Anatomy
- `.ik-maximalist-fog-door-widget-stack` - root and page shell
- `__entry` with `__fog`, `__lines`, `__door`, `__warning` - the entrance (`splash-enter-page`)
- `__ticker`, `__header` - scrolling strip and title
- `__now` with `__mood` - "The time is" and "I am currently" (`currently-widget`)
- `__buttons` with `__cluster`, `__btn`, `__stamp` - button and stamp clusters (`buttons-88x31-set`)
- `__updates` with `__old` - newest first, plus old updates (`changelog-update-log`)
- `__todo` - four checkable items (`todo-list`)
- `__sounds` - previous, play, next as text (`player-mini-bar`)
- `__chat` and `__visitors` - chatbox next to a counter (`chatbox-shoutbox`)
- `__ring` - prev, random, next (`webring-nav-bar`)
- `__piano` with `__keys`, `__key` - playable keys (`piano-keys-playable`)
- `__recent` with `__art` - recently played (`recent-tracks-list`)
- `__jungle` and `__footer` - picture section and the way back out

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2`, `--ik-accent-3` | gold, pink and teal |
| `--ik-border` | box borders and rules |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-fun` | fonts |

Slots: ticker text, every box's content, each button's `--ik-b` and `--ik-p` pictures, the `TRACKS` list in `script.js`, and the ring site names.

## Behaviour
Clock, mood, todo ticks, chat messages and the visitor count are kept in `localStorage` under `ik:maximalist-fog-door-widget-stack`. The sounds box and the piano make sound only after a click or key press: a short WebAudio loop per track, and a two-oscillator note per key (click, tap, or with a key focused press a s d f g h j k and w e t y u). Playback stops when the tab is hidden or you leave the page. Under reduced motion the fog, ticker and equaliser stand still.

## Accessibility
Real buttons, links and labelled inputs; the chat and track title are polite live regions; the piano keys carry note names. Text is cream or gold on deep navy. Nothing flashes.

## Remix ideas
- Swap navy and gold for a hot-pink and lime vaporwave stack with a sunset in the entrance.
- Turn the jungle into a night harbour and the piano into a ship's bell panel.
- Strip it down to six widgets and a calmer palette for a tidy link-in-bio page.
