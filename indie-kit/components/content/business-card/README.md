# Business card
A letterpress business card that flips to its contact side and swaps between cream, kraft and black paper stocks.

## What it is
A contact card for a freelancer or maker page. The front shows a mark, name and role; the back lists how to reach them and carries a pixel code. Three stocks demonstrate how tokens alone restyle it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-business-card` - root; `data-stock` picks `cream`, `kraft` or `noir`
- `__card` - the tilted, flipping card
- `__face--front`: `__mark`, `__studio`, `__trade`, `__name`, `__role`
- `__face--back`: `__list` of contact rows, `__code`, `__scan`
- `__controls` with `__btn` buttons (`data-act` flip, stock, copy) and `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-sans` | serif and small-text font stacks |
| `--ik-paper` | paper stock colour |
| `--ik-ink`, `--ik-accent` | main and accent ink |
| `--ik-edge` | card thickness edge |
| `--ik-flip-time` | flip duration |

Slots: studio, trade line, name, role, contact rows, the code SVG; the email to copy is a constant in `script.js`.

## Behaviour
Clicking the card or the flip button turns it. "Change paper stock" cycles the `data-stock` attribute, which re-declares the tokens in CSS. "Copy email" uses the clipboard when allowed and otherwise prints the address. Nothing is stored. Reduced motion makes flips instant.

## Accessibility
Only the visible face is exposed to assistive tech. All actions are native buttons with a polite status message. Every stock keeps at least 4.5:1 contrast for text.

## Remix ideas
- A neon cyber card with a holographic edge and monospace type.
- A riso-print zine card in two clashing inks on pink stock.
- A vertical card for a gardener with a pressed-leaf illustration.
