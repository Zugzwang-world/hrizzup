# Hotel lobby chatbox
A chat widget dressed as a hotel lobby sign: rooms talk in the log, guests ring the bell to send, history is kept locally.
## What it is
A shoutbox with a gold-and-navy front-desk sign. It opens with five invented lines from earlier in the evening, other "rooms" keep chatting on a timer so the lobby never feels empty; you send your own line under a room name, and the Front Desk answers politely.
## Seen on
- [dimden.neocities.org](https://dimden.neocities.org/): a script-driven chat widget titled in Japanese hotel wording, with a Send button. Ours is an original rebuild of the idea, with its own sign and copy.
## Anatomy
- `.ik-hotel-lobby-chatbox` - root, `data-ik-delay` sets guest chatter speed
- `__sign` (`__kana`, `__title`, `__stars`)
- `__log` of `__msg` items (`--me`, `--desk`; `__who`)
- `__form` with `__name`, `__text`, `__send` and `__label`s
- `__rules` - fine print
## Customise
| Token | Controls |
|---|---|
| `--ik-navy`, `--ik-navy-light` | sign colours |
| `--ik-gold`, `--ik-gold-dark` | trim and borders |
| `--ik-cream`, `--ik-ink` | log paper and text |
| `--ik-room` | other guests' accent |
| `--ik-font`, `--ik-serif` | fonts |
| `--ik-log-height` | log height (200px to 420px) |

Slots: sign text, welcome line, the `GUESTS` array and default room name.
## Behaviour
Guests post from the list on a timer (slower when the tab is hidden, paused entirely). Sending adds your message and a Front Desk reply. The last 30 messages are kept in `localStorage` under `ik:hotel-lobby-chatbox`. A real site would post to a server instead.
## Accessibility
Log is `role="log"`; fields have labels; message text is inserted as text, never HTML.
## Remix ideas
- A green-screen terminal "BBS lobby" with nicknames.
- A cosy cafe chalkboard version where rooms are tables.
- A ship's radio room with call-signs.
