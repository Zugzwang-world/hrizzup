# Surprise-me random page button
A kawaii capsule machine: press the button, names shuffle on a little screen, and one random page of your site pops out as a link.

## What it is
The "take me somewhere" button, staged as a toy capsule dispenser. It never repeats the previous pick, shows a short blurb for the chosen page and keeps a small list of past pulls.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [jamesland.org](https://jamesland.org/) - Random game and random video pickers with skip-animation and exclude checkboxes.
- [numbersstory.com](https://numbersstory.com/) - Links to Random Character and Random World.
- [plasticdino.net](https://plasticdino.net/) - Link to a random splash-text generator.

## Anatomy
- `.ik-random-page-button` - root; reads `data-ik-spin`
- `__title`, `__sub` - heading text
- `__machine` - the pink body with `__dome` (and `__ball` capsules), `__screen`/`__ticker` and `__button`
- `__card` - the result box with `__kicker`, `__result`, `__go` (the link) and `__blurb`
- `__history` - last few picks
- `__pool` - hidden list of candidate pages (`li` text is the name, `data-ik-blurb` the blurb)
- Demo page only (outside the component): a `mochi's nest` header, a taped "today in the nest" note with an inline SVG sleeping cat, and a footer line, so the machine sits in a believable page.

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text` | panel and text |
| `--ik-border` | all outlines and hard shadows |
| `--ik-pink`, `--ik-pink-dark` | machine body, button, link |
| `--ik-mint` | title shadow |
| `--ik-screen`, `--ik-screen-text` | screen |
| `--ik-font` | font |

Slots: the `__pool` list (give each `li` an `href` in a data attribute of your own and set `link.href` in the script for real navigation), `data-ik-spin`.

## Behaviour
Click shuffles names every 100 ms for `data-ik-spin` milliseconds, then lands on a random page different from the last one and moves focus to the result link. The interval stops when it lands. Nothing is stored. Reduced motion lands immediately and the capsules stay still.

## Accessibility
Button disables itself while shuffling; the shuffling screen is not a live region (it would chatter), and focus lands on the result link so its name is read out. Pop-in animation is removed with reduced motion.

## Remix ideas
- A pixel arcade claw machine in neon on black, with a coin slot instead of a button.
- A fortune-cookie version: the result is a slip of paper unrolling from a cookie.
- A cardboard "lucky dip" bin where hand-drawn envelopes shuffle and one flips open.
