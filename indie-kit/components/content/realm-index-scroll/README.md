# Realm index scroll
A long vertical atlas where every big heading is a link to its own sub-page, a short blurb beneath, and tags for pages, PDFs and pictures.

## What it is
A table of contents that has personality: each section of a world-building site gets a numbered heading that is also its link, a paragraph telling you what you will find, and a small tag saying whether it opens a page, a PDF or a picture, so nobody is surprised by a download. Chips at the top filter the list by kind.

## Seen on
- [axayacatl.neocities.org](https://axayacatl.neocities.org/realms): a long vertical list where every section heading links to a sub-page under a realms path, with a one-paragraph blurb beneath; some entries open PDFs or a JPG.

Ours is an original rebuild of the idea, with our own realms, names and copy.

## Anatomy
- `.ik-realm-index-scroll` - root and tokens
- `__head`, `__eyebrow`, `__title`, `__filters`, `__chip` - heading area and filter buttons
- `__list` - the scrolling ordered list
- `__entry` (with `data-ik-kind`: page, pdf or img) containing an `h2` link, `__num`, `__tag` and a blurb
- `__empty`, `__foot` - empty-state line and footer

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bg`, `--ik-ink`, `--ik-dim` | surface and text |
| `--ik-gold` | links and frame |
| `--ik-line`, `--ik-chip-bg` | rules and chips |
| `--ik-max-height` | list height before it scrolls |

Slots: every entry's numeral, title, tag text, blurb and `data-ik-kind`.

## Behaviour
The chips show or hide entries by kind and scroll the list back to the top. If nothing matches, a gentle empty line appears. Links are `href="#"` and are held in place; point them at real pages, PDFs or images. Nothing is stored and nothing animates.

## Accessibility
Real headings and links; chips use `aria-pressed`; the kind is spelled out in text; hidden entries use the `hidden` attribute; contrast is light text on deep indigo.

## Remix ideas
- A cream parchment version with drop caps and red numerals.
- A museum catalogue look with accession numbers and small thumbnails.
- A sci-fi star chart where each realm is a system and the tag shows its distance.
