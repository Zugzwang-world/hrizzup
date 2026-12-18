# Freebies and resources text lists
A plain-text link-hub page of four bullet lists (freebies, resources, favourites, sitemap) with a jump bar and a live find box.

## What it is
The humble "everything is a list" home page: a header, a row of jump links, and bulleted lists of freebies, resources, favourites and the site's own map. A find box trims the lists as you type.

## Seen on
[pixelglade.neocities.org](https://pixelglade.neocities.org/): a page whose text lists sections such as freebies, resources, favourites and a sitemap. Ours is an original rebuild of the idea, with our own names and list items.

## Anatomy
- `.ik-freebies-resources-text-lists` - the page shell
- `__header` (`__logo`, `__tagline`), `__jump` - heading and jump links
- `__tools` (`__find`, `__count`) - filter box
- `__cols` of `__block` (an `h2` and a `ul`)
- `__footer`; `__block--flash` highlights a jumped-to list

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink` | paper and text |
| `--ik-link`, `--ik-visited`, `--ik-hover` | link states and heading bars |
| `--ik-rule`, `--ik-band` | rules and header band |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: logo, tagline, every list entry, footer. Add a section by copying a `__block` with a new `data-ik-section`.

## Behaviour
Jump links flash their list. The find box hides non-matching items and empty lists, and reports a count. Links with `href="#"` do not navigate in the demo. Nothing is stored. Reduced motion removes the flash.

## Accessibility
Real headings, lists and links; labelled search input; status count announced; strong contrast and visible focus.

## Remix ideas
- A terminal-green monospace skin with `[+]` and `[-]` bullets.
- A pastel pink version with heart bullets and a bubbly heading font.
- A newspaper classifieds layout with column rules.
