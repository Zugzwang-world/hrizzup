# Tile patterns set
Seven seamless tiled page backgrounds in pure CSS: checker, gingham, polka dots, stripes, argyle, stars and hearts, each driven by colour tokens.

## What it is
A family of wallpaper patterns. Every pattern lives in the `::before` of its panel, so it can be lifted onto a page, a header or a card without extra elements. Simple patterns are CSS gradients; argyle, stars and hearts use a tiny inline SVG as a mask over a flat colour, which keeps the colours as tokens. The demo shows all seven, each with a readable label on top.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ita.toys](https://ita.toys/) - Gingham-patterned top border image above the header.
- [tabf5.com](https://tabf5.com/museum) - Tiled texture on the page border around the content.

## Anatomy
- `.ik-tile-patterns-set` - the shared root (one per pattern) holding the tokens
- `--checker`, `--gingham`, `--polka`, `--stripes`, `--argyle`, `--stars`, `--hearts` - variant modifiers, each setting its own tokens and one `::before` rule (argyle adds `::after` for stitches)
- `__label` with `__name` and `__note` - the sample card that proves text stays readable

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | base colour behind the pattern |
| `--ik-fg` | pattern colour |
| `--ik-line` | argyle stitch colour |
| `--ik-tile` | size of one repeat |
| `--ik-label-bg`, `--ik-label-text`, `--ik-label-edge`, `--ik-font` | the label card |

Slots: label text. To use one as a page background, put its class and variant on `<body>` and keep the `::before` rule. Add a variant by copying one block and changing the tokens and the pattern.

## Behaviour
No script and no animation. Gingham uses `color-mix` for the see-through bands, and the masked patterns use both `-webkit-mask` and `mask`.

## Accessibility
Decorative only. Put text on a solid panel (as the label does) or keep `--ik-bg` and `--ik-fg` close in value, since busy tiles reduce contrast.

## Remix ideas
- Soft pastel tartan: stack three translucent stripe layers at different angles.
- Pixel hearts and stars made from `box-shadow` squares for a pea-green handheld-LCD wallpaper.
- Seasonal swap: holly and snowflakes in the same masks, switched by a class on `<body>`.
