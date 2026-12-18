# Retro warning splash with changelog
Tongue-in-cheek 90s entrance page: a loud warning heading, click-the-logo prompt, LED counter, last-updated stamp, changelog and best-viewed badges.

## What it is
A one-screen gate that jokes about its own music and scripts before letting people in. Swap the logo, the jokes and the changelog for your own.

## Seen on
[tapeykatt.neocities.org](https://tapeykatt.neocities.org): borrows the structure and mood of the entrance page. This is an original rebuild with invented art and words.

## Anatomy
1. `__warning` - warning heading and notice (`splash-enter-page`)
2. `__enter` - date, logo button, prompt, sound opt-in (`splash-enter-page`)
3. `__counter` - LED visitor counter (`hit-counter-led`)
4. `__stamp` - last updated line with format spelled out (`last-updated-stamp`)
5. `__changelog` - dated entries (`changelog-update-log`)
6. `__badges` - small badges (`site-badges-made-with`)
7. `__best` - viewing note (`badge-best-viewed`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | panel and inset colours |
| `--ik-text` | text |
| `--ik-accent` | yellow accent and links |
| `--ik-border` | cyan lines |
| `--ik-hot` | headline pink |
| `--ik-led` | counter glow |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: heading, notice, logo art, changelog items, badge text. `data-ik-start` sets the counter's starting number.

## Behaviour
The counter adds one per load and remembers it in localStorage. Clicking the logo shows a message and, only if the box is ticked, plays a short synthesized beep. Reduced motion stops the wobble and flapping.

## Accessibility
Logo is a real button with a label; the status message is a live region; the counter has a plain-number label.

## Remix ideas
- Make the gate a haunted-house door with creaking sound.
- Turn the warning into a fake system error dialog.
- Pastel kawaii version with a heart logo.
