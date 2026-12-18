# Warp-star link sidebar
A titled sidebar box called Stars: a spinning warp-star picture on top and a list of star-bulleted links beneath.

## What it is
A small framed navigation box for the side column. The title bar names the box, an inline SVG star spins with streaks racing past it, and each link has a star bullet that twirls on hover.

## Seen on
[dimden.neocities.org](https://dimden.neocities.org/): a sidebar box titled Stars with a warp-star image and links. Ours is an original rebuild of the idea, with our own star art and copy.

## Anatomy
- `.ik-warp-star-link-sidebar` - root `nav`, holds the tokens
- `__title` - the box heading
- `__art` - decorative wrapper with the SVG (`__star`, `__streaks`, `__body`, `__core`)
- `__list` - the `ul` of links
- `__link` - one link; `aria-current="page"` marks the current page
- `__status` / `__where` - the "now orbiting" line naming the current page (polite live region)
- `--warping` - modifier the script adds for a moment after a click, speeding up the star

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of title and links |
| `--ik-panel`, `--ik-panel-edge` | box background, border and bullets |
| `--ik-title-bg`, `--ik-title-color` | title bar |
| `--ik-link`, `--ik-link-hover` | link colours |
| `--ik-star`, `--ik-star-core` | star colours |
| `--ik-warp-speed` | seconds per rotation (try 2s to 12s) |

Slots: the title, the links (text and `href`), the status wording, `data-ik-current` naming which `data-ik-page` is current, and `data-ik-warp-ms` (how long the fast spin lasts, default 1200).

## Behaviour
The script marks the current link with `aria-current`, writes its name into the status line and, in the demo only, moves the marker when a link is clicked and adds `--warping` for about a second so the star spins up and the streaks race. On a real site, set `aria-current` in your markup and delete the click handler. Nothing is stored. Reduced motion stops the spin, the streaks and the bullet twirl, and the script skips the warp burst.

## Accessibility
Labelled `nav`, real links, visible focus ring, current page announced. The star is `aria-hidden`. Link text is pale on deep violet, well above 4.5:1.

## Remix ideas
- Swap the star for a paper boat and the violet for sea blue: a harbour sidebar.
- Make the star a pixel-art sprite with stepped animation for an arcade feel.
- Turn the title into a sticker tab hanging off the box corner, in cottagecore florals.
