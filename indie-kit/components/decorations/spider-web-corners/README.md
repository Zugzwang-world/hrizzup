# Spider web corners
Silvery cobwebs in all four corners of a panel, with a spider on a thread that you can click to climb or drop.

## What it is
A classic spooky-season flourish: an SVG cobweb tucked in every corner of a page panel and a little spider dangling on a silk thread. The spider lowers itself on load and is a button that sends it back up.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spider-web-corners` - root panel, holds tokens and `data-ik-delay`
- `__defs` - hidden SVG holding the one web drawing (`__spokes`, `__rings`, `__dew`)
- `__web--tl`, `--tr`, `--bl`, `--br` - the four corner copies, mirrored with CSS
- `__dangler` - swinging wrapper with the `__thread` and the `__spider` button
- `__page` - your content (the demo has `__head-block`, `__entry`, `__aside`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-edge` | panel background |
| `--ik-text`, `--ik-heading` | text colours |
| `--ik-web` | cobweb strands |
| `--ik-spider`, `--ik-spider-rim`, `--ik-eye` | spider body, outline, eyes |
| `--ik-web-size` | corner web size |
| `--ik-thread-down` | how far the spider drops |
| `--ik-font` | text font |

Slots: everything inside `__page`, and `data-ik-delay` (milliseconds before the first climb).

## Behaviour
The spider hangs low on its thread and, after `data-ik-delay` milliseconds, climbs up once to show it can. Clicking it toggles between dropped and tucked up; the thread length animates with CSS. Nothing is stored. With reduced motion the swaying and leg twitching stop and it stays put until clicked.

## Accessibility
Webs are `aria-hidden`. The spider is a `<button>` with `aria-pressed` and a label that changes with its state, and a visible focus ring. Text sits clear of the webs at high contrast.

## Remix ideas
- Frosty icicle-and-snowflake corners for a winter diary.
- A pastel pink web with a tiny bow-wearing spider for a kawaii page.
- Neon wireframe web and a robot spider on a cable for a cyber look.
