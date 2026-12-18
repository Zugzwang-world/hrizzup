# Lowercase link lists with tooltips
A bare, personal link directory: plain bulleted lists under lowercase headings, each link with a small hover or focus tooltip.

## What it is
The no-fuss home page: six little shelves of links (about me, stuff i like, stuff i made, toybox, file dumps, other sites), all lowercase, all square bullets, in a serif that feels like a printed page. Each link carries a one-line note that pops up above it.

## Seen on
[foggybear42.site](https://foggybear42.site/home): plain bulleted link lists under lowercase headings with hover tooltips. Ours is an original rebuild of the idea, with our own sections, links and notes.

## Anatomy
- `.ik-lowercase-link-lists-tooltips` - root `nav`, holds the tokens
- `__site` and `__intro` - name and one-line welcome
- `__grid` - responsive columns
- `__section`, `__heading`, `__list` - one shelf
- `__link` - a link; its `data-ik-tip` text is drawn as the tooltip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-text`, `--ik-heading` | text and heading colours |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-bullet` | bullets and heading rules |
| `--ik-tip-bg`, `--ik-tip-color` | tooltip colours |
| `--ik-heading-size` | heading size |

Slots: the headings, each link's text, `href` and `data-ik-tip`.

## Behaviour
No script. Tooltips are CSS generated content from `data-ik-tip`, shown on hover and on keyboard focus. Reduced motion removes the fade and slide.

## Accessibility
Tooltips are an extra, never the only information: the link text still says where it goes. Because they are generated content, add `title` or `aria-describedby` if a tip must be read aloud.

## Remix ideas
- Monospace and a dark background, with tooltips styled as terminal hints.
- Hand-lettered headings with doodle underlines and a different bullet per shelf.
- A two-column "table of contents" layout with page numbers in the tooltips.
