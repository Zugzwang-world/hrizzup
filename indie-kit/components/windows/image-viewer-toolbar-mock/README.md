# Image viewer with browser toolbar
A small picture-viewer window wearing a browser's toolbar: back, forward, open in tab, copy, search and download.

## What it is
The toolbar looks like a mock-up but every button works. Click a postcard to open it; Back and Forward walk your history; "Open in new tab" pins up to four pictures as tabs; Copy puts the picture's address on your clipboard; the search box filters the shoebox; Download saves the picture as an SVG file made on the spot. Pictures are inline SVG scenes, no image files.

## Seen on
- [ichomancer.com](https://ichomancer.com/) - a browser-style toolbar mock with back, forward, open-in-tab, copy, search and download-image buttons. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-image-viewer-toolbar-mock` - root window
- `__titlebar`, `__lights`, `__wintitle`
- `__tabs`, `__tab` - built by the script
- `__toolbar`, `__btn`, `__ico`, `__search`, `__addr`
- `__page`, `__index` (`__h`, `__grid`, `__thumb`, `__cap`, `__empty`), `__single` (`__big`, `__title`)
- `__toast` - status message

## Customise
| Token | Controls |
|---|---|
| `--ik-frame`, `--ik-frame-light`, `--ik-frame-dark` | window face and bevel |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-ink`, `--ik-field`, `--ik-page` | text, fields and gallery paper |
| `--ik-accent` | focus ring |
| `--ik-font` | interface font |
| `--ik-toast-time` | how long messages stay |

Slots: add an `li` with a `data-ik-name` title and an `a[data-ik-pic][data-ik-file]` holding an SVG (numbered in order).

## Behaviour
Keeps a back/forward history of views; tabs persist (indices only) in `localStorage` as `ik:image-viewer-toolbar-mock`. Copy uses the clipboard API and says so if the browser blocks it. Download builds a Blob URL of the serialized SVG. Reduced motion shows messages without fading.

## Accessibility
Native labelled buttons that disable when they cannot act, tabs with `aria-selected`, a live toast, visible focus rings, a text label on every picture.

## Remix ideas
- A glossy aqua-style viewer with brushed-metal toolbar.
- A pixel-art handheld camera roll with big chunky buttons.
- A film-contact-sheet version where search dims non-matching frames.
