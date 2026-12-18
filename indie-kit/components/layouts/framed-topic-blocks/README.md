# Framed topic blocks
A dark cabinet of twelve gilt-framed square pictures, each linking to a topic, with a lowercase label and a one-line tagline.

## What it is
An index page made of about a dozen topic blocks. Each is a framed square thumbnail (drawn here as a tiny inline SVG scene) with a label and a quiet, lowercase tagline underneath.

## Seen on
[incessantpain.neocities.org](https://incessantpain.neocities.org/): a home of roughly a dozen framed square topic blocks with labels and lowercase taglines. Ours is an original rebuild of the idea, with our own topics and art.

## Anatomy
- `.ik-framed-topic-blocks` - root page card
- `__head` (`__title`, `__sub`, `__roll` button)
- `__grid` > `__item` > `__link` > `__frame` (holding an `__art` SVG with a `__sky` rectangle), `__label`, `__tag`
- `__link--pick` - the room chosen by "surprise me"; `__foot` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-muted` | page and text |
| `--ik-frame`, `--ik-frame-dark` | frame gilt and edge |
| `--ik-accent` | hover glow, button |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: each topic's SVG, label, tagline and `href`. The grid adds or drops columns by itself (130px minimum).

## Behaviour
Hover or focus lifts and tilts a frame. "surprise me" highlights a random topic, focuses it and names it in the footer. Demo links do not navigate. Nothing is stored. Reduced motion removes the lift.

## Accessibility
Native links with visible focus, text labels carry the meaning, art is `aria-hidden`, status line is a `role="status"`, light text on near-black.

## Remix ideas
- Thick pastel borders and sticker pictures for a bright zine index.
- Photo thumbnails with film-strip perforations.
- Wooden drawer fronts with brass handles, one per topic.
