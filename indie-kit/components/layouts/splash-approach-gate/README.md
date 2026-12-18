# Splash: approach gate
A quiet guide page with viewing notes and one entry prompt worded as walking up to a house.

## What it is
A parchment card: a small painted hillside beside three gentle viewing notes and one button. Pressing it zooms the scene toward the door, rings a two-note bell and reveals the real link.

## Seen on
- [blamensir.neocities.org](https://blamensir.neocities.org/): a guide page with viewing instructions, an audio warning and one entry prompt phrased as approaching a building. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-approach-gate` - root card
- `__scene`, `__svg`, `__mist` - the inline SVG painting (moon, birds, pines, the house with a smoking chimney and fence, a lamp-lit path and an ARCHIVE signpost) and its mist
- `__text`, `__title`, `__steps` - heading and notes; `__ledger` - an italic line on what the archive keeps
- `__go` - the prompt button; `__arrived` - the revealed link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-accent` | page, text, button |
| `--ik-sky`, `--ik-moon`, `--ik-far`, `--ik-near`, `--ik-path` | landscape colours |
| `--ik-wall`, `--ik-roof`, `--ik-door`, `--ik-glow` | the house |
| `--ik-font` | font |
| `--ik-walk-time` | zoom speed |

Slots: title, notes, button wording ("approach the ...").

## Behaviour
On click the script adds `ik-splash-approach-gate--arrived` (CSS zoom), plays a bell built from two WebAudio sine notes, then un-hides the link and focuses it. With reduced motion the zoom is instant and the link appears at once.

## Accessibility
Notes are a real list; the painting is `aria-hidden`; sound only after a click. Focus moves to the new link.

## Remix ideas
- A night version with the windows lit and fireflies.
- Swap the house for a lighthouse, a tent or a treehouse.
- Make the button a draggable lantern you pull toward the door.
