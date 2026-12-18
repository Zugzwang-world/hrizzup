# Cloud header
A blue sky header with drifting CSS clouds, a sun and a puffy cloud bank.

## What it is
A site header that sits in a sky: clouds drift slowly across, a sun glows in the corner, and a scalloped bank of cloud forms the bottom edge. The title and nav float on top.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [kry.pt](https://kry.pt/) - Five identical cloud texture images in a horizontal strip across the top.

## Anatomy
- `.ik-cloud-header` - root, holds the tokens
- `__sky` - decorative layer (clouds, sun, bank); `aria-hidden`
- `__cloud` (`--a` to `--d`) - one cloud each, built from one element and two pseudo-elements
- `__bank` - the scalloped cloud edge made of radial gradients
- `__body` - `__title`, `__tagline` and `__nav` with `__link` (`--current` marks the page)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | the sky gradient |
| `--ik-cloud`, `--ik-cloud-shade` | cloud and its underside |
| `--ik-sun` | sun colour |
| `--ik-title-color`, `--ik-link-color` | outline, text and nav colours |
| `--ik-font` | font |
| `--ik-drift` | crossing time of the clouds |

Slots: title, tagline, nav links. Add clouds by copying a `__cloud` span and setting `--w`, a `top` and a negative `--d`.

## Behaviour
Pure CSS. Each cloud slides across the sky container using a container-width unit, and loops. With reduced motion the clouds stop and rest at fixed spots.

## Accessibility
The sky is hidden from assistive tech. Links are real anchors with visible focus and the current page is marked. Text has strong contrast on the pills.

## Remix ideas
- Sunset: orange-to-pink sky, grey-lilac clouds, a low sun.
- Night: navy sky, dim clouds, a pale moon replacing the sun.
- Pixel clouds: stepped box-shadow clouds for a 16-bit look.
