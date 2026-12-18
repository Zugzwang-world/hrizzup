# Tag cloud with warning gates
A 46-topic tag cloud where sized links lead to pages, and flagged ones stop at a content-warning gate first.

## What it is
A big index of topic links, sized by how many pages each has. Topics that might upset someone carry a hazard-tape underline and a warning sign; clicking one opens a small gate with the warning text and "take me in" / "go back" buttons. Plain topics go straight through.

## Seen on
[aacil.neocities.org](https://aacil.neocities.org/): about 45 topic links, some reached through warning pages first. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-tag-cloud-warning-gates` - root, an index card
- `__head`, `__title`, `__intro` - heading and explanation
- `__cloud` - the list; each link has `data-ik-w` (1 to 5, size) and optionally `data-ik-warn="text"` (makes it gated)
- `__gate` - the warning panel (`__tape`, `__gate-title`, `__gate-text`, `__go`, `__back`)
- `__status` - a live line saying what happened

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | serif for topics, mono for notes |
| `--ik-card`, `--ik-ink`, `--ik-line` | card paper, text, ruled lines |
| `--ik-link`, `--ik-link-hover` | topic colours |
| `--ik-warn-a`, `--ik-warn-b` | hazard tape colours |
| `--ik-size-1`, `--ik-size-5` | smallest and largest link size |

Slots: the topics, their weights and warning texts. In `script.js`, replace the body of `enter()` with real navigation to the topic's page.

## Behaviour
Clicking a plain link reports the destination in the status line. Clicking a flagged one opens the gate and moves focus into it; "go back" or Escape closes it and returns focus to the link. The gate drops in with a short slide; reduced motion removes it. Nothing is stored.

## Accessibility
Real links and buttons; the gate is a labelled `role="dialog"` that returns focus; the status line is polite live text. Warnings are marked with a symbol and a pattern, never colour alone.

## Remix ideas
- A pastel sticker sheet where gated tags are covered by a peel-back flap.
- A dark-mode terminal "directory" with `[!]` flags and a `y/n` prompt.
- Make the gate remember "don't warn me again" per topic in `localStorage`.
