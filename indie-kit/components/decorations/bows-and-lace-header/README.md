# Bows and lace header
A stationery-style page header with eyelet lace, a woven ribbon, a big centre bow and two small side bows.

## What it is
A site header dressed like a sewing-box ribbon: a broderie strip on top, the title between two little bows, a ribbon threaded through eyelets and a scalloped lace hem finished with a large bow. The trim is pure CSS gradients and one inline SVG bow.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bows-and-lace-header` - root `<header>`, holds the tokens
- `__broderie` - patterned strip along the top
- `__body`, `__titles`, `__kicker`, `__title`, `__tagline` - the text
- `__bow` (`--small`, `--flip`, `--big`) - the SVG bows; the artwork is defined once in `<defs>` and reused with `<use>`
- `__weave` - the ribbon threaded in and out
- `__lace` - scalloped hem with eyelets

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | header background and text |
| `--ik-ribbon`, `--ik-ribbon-dark`, `--ik-ribbon-light` | ribbon and bow shades |
| `--ik-lace`, `--ik-lace-shadow`, `--ik-eyelet` | lace |
| `--ik-font` | font stack |
| `--ik-sway-time` | how fast the bows wobble |

Slots: kicker, title and tagline. Keep the `<defs>` block when you copy the markup.

## Behaviour
No script. The bows wobble slowly with a CSS animation; with reduced motion they hold still. The small side bows hide below 420px so the title keeps its room.

## Accessibility
The decoration is `aria-hidden`; the title is an `h1`. Text contrast is well above 4.5:1 on the cream paper.

## Remix ideas
- Black lace and a blood-red ribbon for a gothic journal.
- Pastel mint gingham ribbon with a gingham tablecloth edge.
- A shop-front version with a gold foil ribbon and price tags hanging off it.
