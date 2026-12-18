# Orange cat fan shrine stack
A fan page for Tolly, an invented ginger ferry-terminal cat from an invented picture-book series: shrines, a dress-up toy, chat box, FAQ, button wall, rings and cliques in one orange column.

## What it is
A starter template for the cosy "fandom with the full widget stack" page. Under a one-line title and a short main nav, the column stacks a shrine list, status and clap button, toys, a chat box, FAQ and credits, a button wall, updates, fan webrings and cliques.

## Seen on
- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org): borrows the structure and mood only: a cat-fan single column with a title and main nav, shrines to fandoms and characters, then FAQ, credits, buttons, status, updates, rings and cliques, plus a clap button and links to dress-up games. The cat, the picture books, their author, the characters and every word here are our own inventions.

## Anatomy
- `.ik-orange-cat-fan-shrine-stack__header` - title banner with the cat head
- `.ik-orange-cat-fan-shrine-stack__nav` - main links (includes the guestbook link, `guestbook-classic`)
- `.ik-orange-cat-fan-shrine-stack__shrines` - `shrine-page`
- `.ik-orange-cat-fan-shrine-stack__status` - `status-mood-widget`, with `__clap` - `clap-highfive-counter`
- `.ik-orange-cat-fan-shrine-stack__toys` - `toys` (a working dress-up cat)
- `.ik-orange-cat-fan-shrine-stack__chat` - `chatbox-shoutbox`
- `.ik-orange-cat-fan-shrine-stack__faq` - `faq-block`
- `.ik-orange-cat-fan-shrine-stack__credits` - credits list
- `.ik-orange-cat-fan-shrine-stack__buttons` with `__big-buttons` and `__wall` - `button-wall-88x31`
- `.ik-orange-cat-fan-shrine-stack__updates` - `changelog-update-log`
- `.ik-orange-cat-fan-shrine-stack__rings` - `webring-nav-bar`
- `.ik-orange-cat-fan-shrine-stack__cliques` - `cliques-fanlistings`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-panel` | page and panel colours |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-accent`, `--ik-accent-deep` | the orange family |
| `--ik-border`, `--ik-stripe` | frames and stripes |
| `--ik-heading-font`, `--ik-body-font` | font stacks |

Slots: title and subtitle, nav links, shrine entries, mood list (in the script), FAQ questions, credits, button labels, update entries, ring names, clique names.

## Behaviour
Waving at the cat cycles its mood. The clap button adds a clap. The dress-up buttons toggle a hat, glasses and a scarf on the SVG cat. The chat box adds your message to the list. Everything is remembered in `localStorage` under keys starting `ik:orange-cat-fan-shrine-stack`. The cat's head gives a small twitch every few seconds; reduced motion stops it.

## Accessibility
FAQ uses native `details`; toggles use `aria-pressed`; the mood, claps and chat list are live regions; the dress-up cat has a text label. All text is dark on light or light on near-black at 4.5:1 or better.

## Remix ideas
- Swap the cat for a grey dog and the orange for river blues to make a different fandom shrine.
- Turn the dress-up toy into a plant pot with different hats for a gardening fansite.
- Replace the shrines with a "character of the week" rotation and move the FAQ to the top.
