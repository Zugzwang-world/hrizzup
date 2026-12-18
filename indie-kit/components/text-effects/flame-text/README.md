# Flame text
Heading text wrapped in layered, flickering fire glows with rising embers, in a hot and a cold-flame colour set.

## What it is
Pure CSS fire. A stack of hot-to-cool `text-shadow` layers swaps between slightly different offsets so the glow licks and sways, and a few ember dots float up from the title. The demo is a heavy-music band page with a big flaming title, small fiery headings and a blue "gas ring" variant.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flame-text` - root and whole page shell, holds tokens
- `__fire` - any flaming heading; sizes `__fire--big`, `__fire--small`; colour set `__fire--blue`
- `__embers` - decorative dots inside a flaming title (`aria-hidden`)
- `__nav`, `__stage`, `__kicker`, `__tagline`, `__cols`, `__card`, `__dates`, `__copy` - the band page around it

## Customise
| Token | Controls |
|---|---|
| `--ik-core` | the white-hot centre (also the text colour) |
| `--ik-hot`, `--ik-mid`, `--ik-outer`, `--ik-smoke` | the glow layers, inner to outer |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-ink`, `--ik-panel` | body text and card colours |
| `--ik-flicker` | seconds for one flicker swing |

Override the five fire tokens on one element to make a new flame colour, as `__fire--blue` does. Slots: the heading texts, tour list, copy.

## Behaviour
No script. CSS animates the `text-shadow` list between three poses and floats the embers upward on a loop. With reduced motion the flame is a still glow and the embers are removed.

## Accessibility
The heading is ordinary text; embers are decorative and `aria-hidden`. Light text on near-black keeps high contrast. The glow changes gently and nothing flashes.

## Remix ideas
- Green witch-fire for a spooky recipe blog.
- Candle-lit serif title that flickers slowly for a gothic poetry page.
- Dragon-egg launch countdown where the numbers burn.
