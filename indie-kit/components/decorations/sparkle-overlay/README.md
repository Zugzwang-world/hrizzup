# Sparkle overlay
Wrap any element in twinkling four-point stars that wink out and reappear in new places, always or on hover.

## What it is
A glitter effect for anything: a title, a picture, a button. The script drops a layer of small stars around the wrapped content. Each star grows, spins and shrinks away, then comes back somewhere else with a new size and colour.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [anlucas.neocities.org](https://anlucas.neocities.org/) - Row of five animated gifs (fireworks, candle cake, neon) flanking the welcome heading.
- [plasticdino.net](https://plasticdino.net/) - Header title with a rainbow sparkle gif beside it and a tiny faux window-close control.

## Anatomy
- `.ik-sparkle-overlay` - root, wraps the content; settings in `data-ik-*`
- `__stars` - the layer the script adds (extends past the content by `--ik-reach`)
- `__star` - one sparkle (a clipped star with a white core)
- `__density` - optional demo slider that scales the amount

## Customise
| Token / attribute | Controls |
|---|---|
| `--ik-reach` | how far stars stray outside the content |
| `--ik-size` | default star size |
| `--ik-speed` | default twinkle time |
| `data-ik-count` | number of stars |
| `data-ik-colors` | comma list of star colours |
| `data-ik-trigger="hover"` | only twinkle on hover or focus |

## Behaviour
On load the script builds the star layer, giving each star a random duration and negative delay so they start mid-twinkle, and re-places it on every `animationiteration`. Cost is only CSS animation. Nothing is stored. With reduced motion the stars stay still and small. In the demo only, the "make a wish" button answers in a polite live caption and briefly triples its own sparkles (skipped with reduced motion); the slider rebuilds every sparkler at a scaled count.

## Accessibility
The layer is `aria-hidden` and `pointer-events: none`, so it never blocks clicks. Hover mode also reacts to `:focus-within`. The slider is a labelled range input.

## Remix ideas
- Black-and-white sparkle stickers for a punk zine title.
- Snowy cold-blue crystals around an ice-themed button.
- Golden confetti dots instead of stars for a birthday guestbook.
