# Old-web button wall homepage
A long, text-heavy classic personal homepage built around a giant button wall.

## What it is
One cream column of sections divided by rules and yellow banner strips: masthead with a joke "not mobile friendly" warning, quick links, a wall of 88x31 buttons plus squares and the owner's own, home-made tools (with a notepad that really works), favourites you can filter, contact and RSS links, pixel icons, "made with" badges and a footer link list.

## Seen on
[xiokka.neocities.org](https://xiokka.neocities.org): borrows the one-column button-exchange layout and the row of links to the owner's own tools. All text and art here is original.

## Anatomy
- `__masthead` - title, tagline, warning (`under-construction-banner` style strip)
- `__quick` - quick link row incl. guestbook (`guestbook-classic`)
- `__intro` - hello text
- `__buttons` - 88x31 grid, squares, own buttons (`button-wall-88x31`)
- `__tools` - tool links and live notepad (`self-hosted-webtools-links`)
- `__faves` - filterable shelf (`favourites-media-shelf`)
- `__contact` - social links and feeds (`contact-links-card`, `follow-feed-buttons`)
- `__icons` - pixel icons (`pixel-icons-set`)
- `__badges` - made-with badges (`site-badges-made-with`)
- `__footer` - icon link list (`footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and boxes |
| `--ik-text`, `--ik-link` | text and links |
| `--ik-accent`, `--ik-accent-2` | red and blue accents |
| `--ik-border`, `--ik-strip` | rules and banner strips |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: add buttons by adding `li > a`; colours cycle automatically. Favourites use `data-ik-kind`.

## Behaviour
Filter buttons hide or show favourites. The notepad saves as you type to `localStorage` key `ik:old-web-button-wall-homepage`. Every seventh button brightens slowly; reduced motion stops that.

## Accessibility
Semantic headings and lists, labelled textarea, `aria-pressed` filters, visible focus.

## Remix ideas
- A green phosphor "terminal" version with the same long list of sections.
- Pastel scrapbook look where the button wall sits on corkboard.
- Turn the favourites shelf into a record-collection or recipe box.
