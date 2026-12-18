# Skip link (sprout tag)
Skip-to-content tag that hides above the page and slides down, sprouting a leaf, when a keyboard visitor presses Tab.

## What it is
The kindest thing you can put at the top of a home page: a link that lets keyboard visitors jump past your menu. Ours waits above the top edge like a seed-packet tag; the first Tab slides it down on a stitched green label, a little leaf grows out of it, and Enter drops focus straight into your main content.

## Seen on
- [kalechips.neocities.org](https://kalechips.neocities.org) (very top): a skip-to-content link that stayed hidden until it got keyboard focus. Ours is an original rebuild of the idea, with our own code, art and words.

## Anatomy
- `.ik-skip-link-sprout` - root panel, holds the tokens; clips the tag while it waits
- `__link` - the skip tag, the first focusable thing; holds `__leaf` (inline SVG sprout, `__stem`), `__text` and a `__key` cap
- `__header` - site name (`__site`) and the menu (`__nav`) of two `__group` lists; `__group--me` is the personal group
- `__main` - the skip target, with `__title` and a `__tip`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole block |
| `--ik-ink` | body text and key-cap text |
| `--ik-paper` | page panel colour |
| `--ik-line` | borders, stitching, drop shadow and headings |
| `--ik-link` | menu link colour |
| `--ik-tag-bg`, `--ik-tag-ink` | skip tag colours |
| `--ik-leaf` | sprout leaf colour |
| `--ik-focus` | focus outline and hover colour |
| `--ik-key-bg` | key-cap colour |
| `--ik-slide-time` | how fast the tag slides down |
| `--ik-inset` | distance of the tag from the left edge |

Slots: the tag text, the target id (keep the link's `href` and the main block's `id` in step), the site name, the two groups of menu links and the main content.

## Behaviour
No script. The tag is parked above the panel with a transform and slides down on `:focus`; the leaf plays a short grow animation. The link is a plain in-page anchor, and the target has `tabindex="-1"` so browsers move focus there too. Nothing is stored. With reduced motion the tag simply appears and the leaf does not grow.

## Accessibility
It is the first focusable element, its text says exactly where it goes, and it is moved off-edge rather than hidden, so screen readers still find it. Focus lands on the main block with a dashed outline. Text on the tag and the paper is dark on light, well above 4.5 to 1.

## Remix ideas
- A pixel-art floppy-disk tag on a grey desktop panel that says "skip to the files".
- A hot-pink sticker that peels down with a tilted shadow for a zine site.
- Put the tag at the bottom edge and slide it up, for a "back to the menu" companion link.
