# Tabbed single page
A one-page site in a glossy y2k shell where tabs swap Home, About, Gallery, Links and Contact without reloading.

## What it is
A personal homepage where every section lives on one page: a gel-button banner with jelly-bean logo, a row of tabs, panels with news, facts, a sticker gallery drawn in CSS, a link list and a contact line.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tabbed-single-page` - shell
- `__banner`, `__logo`, `__title`, `__tag` - banner
- `__tabs`, `__tab` - the tab row
- `__panels`, `__panel` - panel containers
- `__news`, `__facts`, `__grid`, `__sticker`, `__links` - panel content
- `__foot` - footer

## Customise
| Token | Controls |
|---|---|
| `--ik-gel` | gel button colour |
| `--ik-gel-light` | gel highlight |
| `--ik-gel-dark` | gel shadow |
| `--ik-accent` | accent colour for headings and links |
| `--ik-paper` | page or paper colour |
| `--ik-ink` | main text colour |
| `--ik-line` | borders and rules |
| `--ik-font` | main font stack |
| `--ik-font-head` | heading font stack |

Slots: site title and tagline; tab names; panel content; footer line.

## Behaviour
Selecting a tab shows its panel and hides the others, keeps aria-selected in step and remembers the tab in `localStorage` under `ik:tabbed-single-page`.

## Accessibility
Full tabs pattern: tablist, tab and tabpanel roles, arrow, Home and End keys, roving tabindex; reduced motion removes the panel pop.

## Remix ideas
- Dark mode hacker tabs with monospace labels.
- Folder-style tabs on kraft paper.
- Pastel kawaii tabs with a different sticker on each.
