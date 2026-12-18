# Gallery page
A quiet museum-wall page of six framed artworks with plaques, each opening in a lightbox with a story.

## What it is
An art portfolio layout: spotlit wall, serif title, uppercase navigation, a responsive grid of matted and framed pictures with a plaque (title and year) under each, and a footer. Every picture is inline SVG, all different in palette and subject. Selecting one opens a darkened lightbox with the enlarged piece, medium and size, a one-line note, and previous/next/close controls.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [linwood.neocities.org](https://linwood.neocities.org/) - Latest art section teasing a 'view gallery' link.
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - Fan art gallery link panel.

## Anatomy
- `.ik-gallery-page` - root and page shell
- `__head`, `__title`, `__nav`
- `__wall` grid of `__work` items: `__frame` (button, `data-ik-title`, `data-ik-meta`, `data-ik-note`, holds an `svg`) and `__plaque`
- `__foot`
- `__lightbox` with `__stage`, `__cap` (`__captitle`, `__capmeta`, `__capnote`) and `__ctrl` buttons (`__prev`, `__close`, `__next`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-label-font` | serif text and sans labels |
| `--ik-wall`, `--ik-wall-shade` | wall gradient |
| `--ik-ink` | text colour |
| `--ik-frame` | frame colour |
| `--ik-mat` | mat (paper border) |
| `--ik-plaque` | plaque colour |
| `--ik-spot` | ceiling spotlight tint |
| `--ik-fade` | hover and fade time |

Slots: artist name and tagline, nav, each artwork's SVG, title, year, medium, note.

## Behaviour
Clicking a frame opens the lightbox with a copy of its SVG. Left and right arrows, or the buttons, move through the set (wrapping); Escape, the Close button or a click on the dark area closes it and returns focus to the frame. Tab is kept inside the three buttons while open. Nothing is stored. Reduced motion removes the fade and the hover lift.

## Accessibility
Frames are buttons, each SVG has a text description, the lightbox is a modal dialog with focus handling and keyboard control. Plaque text is high contrast. Replace the SVGs with `<img>` tags and keep `alt` text for real artwork.

## Remix ideas
- A dark gallery with gold frames and a single moving spotlight.
- A snapshot scatter with captions handwritten on the borders.
- A comic-page archive with year dividers and chapter headings.
