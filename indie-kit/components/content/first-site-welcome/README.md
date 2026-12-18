# First-site welcome card
A cheerful 'my very first website' welcome with a recommended 1920x1080 view and a live diagram of how your window compares.

## What it is
The humble first-page intro: a friendly welcome that admits the site is a first, experimental attempt, and recommends a desktop view size. Ours also measures the visitor's window and draws it inside a mini 1920x1080 screen.

## Seen on
[toribytez.neocities.org](https://toribytez.neocities.org/): a short welcome mentioning a first, experimental site and a recommended 1920x1080 desktop view. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-first-site-welcome` - root article, tokens and `data-ik-ideal-w` / `data-ik-ideal-h`
- `__tape` - construction strip; `__badge`, `__title`, `__text`, `__sign` - the welcome
- `__rec` - the recommendation box with `__size`, `__screen`, `__you`, `__yours` (`__dim`) and `__verdict`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-hot`, `--ik-cool` | headline and badge colours |
| `--ik-warn` | construction strip |
| `--ik-ok` | positive message colour |

Slots: welcome copy, the ideal size attributes and the three verdict lines in script.js.

## Behaviour
Reads the window size on load and on resize (throttled to one frame), sets the two script-written properties `--ik-you-w` and `--ik-you-h`, and picks a verdict. Nothing is stored. Reduced motion removes the diagram's size transition.

## Accessibility
The verdict is a polite live region; the diagram is decorative; colours keep 4.5:1 contrast; no blinking.

## Remix ideas
- A cosy "pardon the mess" sign-on-a-door version.
- Terminal boot message that checks your screen like a POST test.
- Handwritten postcard that tells people to zoom out a little.
