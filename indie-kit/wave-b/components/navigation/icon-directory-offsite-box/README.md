# Icon directory with offsite list
A small titled box of page links, each with a tiny icon, followed by a dashed-off "offsite" sub-list of outside profiles.

## What it is
The sidebar signpost of a personal diary site: a soft pink box headed "directory", one line per page with a little drawn icon, and a second strip underneath for the places you also live online.

## Seen on
- shoujolove.neocities.org: near the top, a "Directory" box of seven icon links with an "Offsite" sub-list under it.

## Anatomy
- `.ik-icon-directory-offsite-box` - root `nav`, holds the tokens
- `__title` - the heading strip
- `__list` - the page links; `__icon` - the inline SVG before each one
- `__sub` - the "offsite" strip, with a dashed top edge
- `__list--offsite` - outside links, bulleted, each ending in `__ext`

## Customise
Set the `--ik-*` tokens on the root: colours of the box, heading, links and icons, the font, and `--ik-width`. Swap the SVG paths for your own icons.

## Behaviour
No script. Links get a tinted background and underline on hover and a ring on keyboard focus. The box shrinks to fit narrow columns and long names wrap.

## Accessibility
A `nav` named by its heading, real lists, icons hidden from screen readers, and colours chosen to stay readable.

## Remix ideas
- Use tiny pixel GIFs instead of SVG icons.
- Add a "new!" badge to a freshly added page.
- Put two of these side by side for "inside" and "outside" links.
