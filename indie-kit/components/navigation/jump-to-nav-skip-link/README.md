# Visible skip-to-navigation link
A hazard-striped "jump to navigation" bar that is always on show.

## What it is
Skip links are usually hidden until a keyboard user tabs onto them. This one is a loud yellow bar pinned to the top of the page, so everyone can see and use it. The demo is a link-heavy garden blog whose navigation sits at the end; pressing the bar moves focus straight there and tells you how many links you did not have to tab through.

## Seen on
- [skep.place](https://skep.place/): a plain visible "jump to navigation" link at the top of the page.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-jump-to-nav-skip-link` - root, a faux browser window with tokens
- `__chrome` - decorative title strip
- `__page` - the scrolling page body
- `__skip` - the sticky skip link (first in the tab order)
- `__masthead`, `__logo`, `__tags`, `__post`, `__h` - content with plenty of links
- `__nav` (`id="ik-jtn-nav"`, `tabindex="-1"`), `__nav-title`, `__list` - the target navigation
- `__landed` - status line; `__nav--landed` flashes the block on arrival
- `__foot`, `__again` - footer with a second skip link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | interface and article fonts |
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-skip-bg`, `--ik-skip-ink` | skip bar colours |
| `--ik-accent` | links |
| `--ik-nav-bg`, `--ik-nav-ink` | navigation block |
| `--ik-flash` | landing flash length |

Slots: the skip text, the page content, the nav links. Point the skip link `href` at any element with an `id` and `tabindex="-1"`.

## Behaviour
On activation the script focuses the nav without scrolling, scrolls the page body to it, counts the links before it and writes the count into the status line. Without JavaScript the anchor jump still works. Nothing is stored. Reduced motion removes the flash and smooth scrolling.

## Accessibility
First focusable element, always visible, with a strong focus ring. The target is a labelled `nav` that can receive focus; arrival is announced through a status region.

## Remix ideas
- A terminal skin with a blinking `[ skip to nav ]` command line on top.
- A pastel sticky-note tab sticking out of the page corner.
- A museum-ticket stub that says "express entrance" and tears off when used.
