# Cooking playlist trio
Three home-made kitchen players sharing one synth: a recipe-card playlist, a toaster whose toast rises with the song, and a tiny egg-timer widget.

## What it is
Personal sites often carry several hand-built players rather than one standard one. This set shows three: a recipe card where each song is a cooking step, a toaster you work with a lever (the toast pops up as the song nears its end and it dings), and a pocket-sized round widget with a progress ring. They share one audio engine, so starting one stops the others. All songs are short original loops synthesized live.

## Seen on
[pirahxcx.neocities.org](https://pirahxcx.neocities.org/) has several self-built players, a mini widget and a cooking playlist. Ours is an original rebuild of the idea, with invented songs and our own kitchen art.

## Anatomy
Each player is its own root with the shared class `ik-cooking-playlist-trio` plus a modifier:
- `--card`: `__head`, `__tag`, `__h`, `__serves`, `__steps` and `__step` (`--on`), `__now`, `__nowtext`, `__bar`, `__time`, `__ctl`, `__btn`, `__vol`, `__stain`
- `--toaster`: `__cap`, `__body`, `__slots`, `__slot`, `__toast`, `__lever`, `__readout`, `__chips`, `__chip` (`--on`); `--up` and `--pop` are state classes
- `--mini`: `__mbtn`, `__ring`, `__icon`, `__mtext`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-rule` | recipe card paper and lines |
| `--ik-ink` | text and outlines |
| `--ik-tomato`, `--ik-mark` | accents and highlighter |
| `--ik-mint`, `--ik-mint-dark`, `--ik-chrome` | toaster |
| `--ik-hand`, `--ik-font` | fonts |

Slots: each song is an element with `data-seed` (a different melody), `data-bpm`, `data-mode` (`maj` or `min`), `data-root` (0 to 11) and `data-wave`; its text is the title. Add steps to the card by adding list items.

## Behaviour
Sound starts only after a click. One scheduler (shared by all three players) plays melody, bass and hat for the current song. The card moves through its steps in order and ends with a message; the toaster ends with a ding and pops the toast; the widget plays a short 10-second jingle and its ring fills as it goes. Volume is shared. Nothing is stored. To use real files, give each player an `<audio>` element and call `play()` and `pause()` from the same buttons.

## Accessibility
Native buttons and a range input throughout, with names; the lever is a pressed-state toggle; steps are focusable and answer Enter and Space; the card and toaster use polite live text. With reduced motion the lever and toast jump instead of sliding.

## Remix ideas
- A night-time version: a lamp that dims as the song ends and a mug of cocoa that steams.
- Turn the recipe card into a workout plan with one song per set.
- Add a fourth player shaped like a kitchen timer with a twist knob.
