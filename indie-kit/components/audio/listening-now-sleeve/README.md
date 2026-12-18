# Listening now sleeve
A "currently listening" card: record sleeve art, album, artist and label link, with a vinyl you can slide out.

## What it is
A show-and-tell for what is on your turntable this week. There is no player: it only tells visitors what you are into, with a small paper note on the side.

## Seen on
- [skep.place](https://skep.place/): a currently-listening spot with album art, artist, album and a label link and no player. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-listening-now-sleeve` - root and tokens
- `__stage` - holds the sleeve and the record
- `__sleeve`, `__art`, `__spine` - cardboard cover, inline SVG art and a side tag
- `__disc`, `__label` - the vinyl and its centre label
- `__tag` - the paper note: `__eyebrow`, `__album`, `__artist`, `__meta`, `__link`, `__note`, `__btn`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-accent` | note colours |
| `--ik-sleeve` | cardboard colour |
| `--ik-vinyl`, `--ik-label-bg` | record and its label |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-size` | sleeve width |
| `--ik-slide-time` | slide speed |

Slots: album, artist, label link, the handwritten note and the SVG cover.

## Behaviour
The button toggles a modifier class and `aria-pressed`; the record slides out and slowly spins. Nothing is stored. Reduced motion: no slide and no spin.

## Accessibility
Native button with pressed state, link is a real anchor, art has a text description, the record is `aria-hidden`.

## Remix ideas
- Cassette inlay with a tape peeking from the side.
- Glossy y2k jewel case with a tiny star sticker.
- A stack of three sleeves, the top one showing "last week".
