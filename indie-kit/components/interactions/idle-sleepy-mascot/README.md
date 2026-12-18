# Idle sleepy mascot
A round little mascot that gets drowsy, then falls asleep in a nightcap when the visitor stops interacting, and wakes on any movement.

## What it is
A site pet with moods tied to attention. Left alone, it yawns (drowsy), then sleeps with floating Zs and a darkening room; touch the page and it perks up. An alertness meter shows how close it is to dozing off, and a button tucks it in on demand, which is also how you see the sleep state without waiting.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-idle-sleepy-mascot` - root; `data-state` is `awake`, `drowsy` or `asleep`; `data-ik-idle` is the idle time in ms before sleep
- `__window`, `__moon`, `__star` - the night window
- `__room`, `__pet`, `__svg` - the mascot, a button wrapping inline SVG (`__ear`, `__body`, `__eyes--open|half|shut`, `__mouth`, `__cap`)
- `__zzz` - floating Zs, shown when asleep
- `__card`, `__title`, `__say`, `__how` - the diary card and its live line
- `__meter`, `__fill`, `__label` - alertness bar
- `__nap` - tuck-in button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-wall`, `--ik-wall-night` | room colour awake and asleep |
| `--ik-fur`, `--ik-fur-line` | mascot body and outline |
| `--ik-ink` | text colour |
| `--ik-cheek` | cheeks and inner ears |
| `--ik-card` | diary card colour |
| `--ik-accent` | title and focus colour |
| `--ik-fade` | how slowly the room changes mood |

Slots: the lines in `SAY` and `POKES` at the top of `script.js`, and `data-ik-idle`. Replace the SVG with your own mascot as long as it keeps the same state classes.

## Behaviour
Any pointer move, press, key, wheel or touch resets the idle timer. At 60% of the limit the mascot turns drowsy; at 100% it sleeps and the timer stops, so a sleeping page costs nothing. The next input wakes it. The timer pauses while the tab is hidden. Nothing is stored. With reduced motion the bobbing, twinkling and floating Zs stop (the Zs just sit still) and colours change without fading.

## Accessibility
The mascot is a real button, so keyboard users can wake and poke it. Mood text is in a `role="status"` region. The meter is decorative and hidden from assistive tech. Nothing flashes.

## Remix ideas
- A grumpy desk plant that droops, then wilts, then sprouts a flag saying "water me".
- A pixel-art cat curled on a monitor with a sleepy-eyed blink cycle.
- A lighthouse keeper whose lamp dims as the page idles.
