# Early-2000s portal with grouped nav
A calm personal portal with a three-label navigation and a site-of-the-month callout.

## What it is
A starter home page for an archive-minded person: notebook, collections, film log and photos. All content is invented.

## Seen on
[philia995.neocities.org](https://philia995.neocities.org): borrows its banner, grouped nav and stacked sections. This is an original rebuild.

## Anatomy
- `__banner` - site title
- `__nav` (`__group`) - `sidebar-link-boxes`
- `__welcome` - welcome text
- `__linking` - `link-back-button-code`
- `__updates` - `changelog-update-log`
- `__photos` - `photo-lightbox`
- `__playlist` - `player-playlist`
- `__sotm` - `site-of-the-month`
- `__rings` - `webring-nav-bar`
- `__footer` (`__led`) - `hit-counter-led`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, links and labels, headings |
| `--ik-border` | borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: nav groups, updates, photo captions, track list, featured site, ring names.

## Behaviour
Photo thumbnails open a lightbox (Escape or close button). The play button synthesizes a short looping tune with WebAudio, only after a click, and stops when the tab is hidden. Swap in a real audio element for real tracks. Nothing is stored.

## Accessibility
Native buttons and links, dialog role on the viewer, visible focus. No animation.

## Remix ideas
- Sage green with a bookshelf banner.
- Dark navy "late night" version.
- Replace the film log with a recipe box.
