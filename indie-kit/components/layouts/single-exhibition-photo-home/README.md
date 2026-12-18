# Single exhibition photo home
A manifesto-style home page: one short heading, one black-and-white exhibition photograph, a caption and three quiet links.

## What it is
A home that refuses to explain itself. The photo is an inline SVG drawn to look like an old press photograph of a crowded glass hall: arches, flags, a tall clock, small dark figures, film grain and a vignette. It "develops" in when the page loads.

## Seen on
- [winter537.org](https://winter537.org/): the home page is one black-and-white photograph from a historical exhibition under a short heading.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-single-exhibition-photo-home` - the whole page shell and tokens
- `__head` (`__title`, `__kicker`) - heading
- `__figure` with `__photo` (SVG) and `__caption`
- `__foot` with `__link` - three links

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-bg`, `--ik-text`, `--ik-muted` | colours |
| `--ik-link`, `--ik-rule` | links and photo border |
| `--ik-photo-width` | photo width limit |
| `--ik-title-size` | heading size |
| `--ik-fade-time` | develop-in fade length |

Slots: heading, kicker, the photograph (replace the SVG with an `img` for your own picture), caption and links.

## Behaviour
Pure CSS: a short develop-in fade. No script, nothing stored. Reduced motion shows the photo at once. Collapses to a single column naturally at 320px.

## Accessibility
The photograph has a descriptive `aria-label`. One `h1`. Contrast is high. Links are underlined with a visible focus ring.

## Remix ideas
- Sepia tint and a deckled paper border for a family-archive feel.
- Replace the photo with a colour polaroid and a handwritten heading.
- Make the photo a link: the only door into the site.
