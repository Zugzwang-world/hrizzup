# Button copy snippet ask
An animated 88x31 site button with a copy-ready HTML snippet and a small form asking visitors who use it to say hello.
## What it is
A "link to us" index card. It shows the site's button big enough to admire, the three steps to use it, the code to paste, and a polite request to tell the owner. Replies pile up as chips on the card.
## Seen on
- [nukochannel.neocities.org](https://nukochannel.neocities.org/): a site button with an HTML snippet and a request to send a message if you use it. Ours is an original rebuild of the idea, with its own button and card.
## Anatomy
- `.ik-button-copy-snippet-ask` - root
- `__tab`, `__title`, `__steps`
- `__preview`: `__button` (`__sparks`, `__button-text`, `__ghost`) and `__size`
- `__code` snippet, `__row` with `__copy` and `__copied`
- `__ask` form (`__label`, `__input`, `__send`) and `__wild` list
## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-rule`, `--ik-margin` | the ruled index card |
| `--ik-ink` | text and outlines |
| `--ik-accent` | tab, title, buttons |
| `--ik-button-a`, `--ik-button-b` | the site button's gradient |
| `--ik-code-bg`, `--ik-code-ink` | snippet colours |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-shimmer` | sparkle speed (1s to 5s) |

Slots: button text, steps, the snippet (point `src` at your own saved copy, never someone else's server).
## Behaviour
Copy uses the clipboard where available and falls back to selecting the code. The form adds a chip to the list and keeps the last six in `localStorage` under `ik:button-copy-snippet-ask`; a real site would send the message to its owner.
## Accessibility
Labelled fields, a status message for copying, a keyboard-focusable code block; sparkles slow and stop for reduced motion.
## Remix ideas
- A pixel-art arcade token with the snippet on its back.
- A glitter-gel sticker sheet with several button sizes.
- A terminal "wget" style snippet card.
