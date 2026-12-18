# Personal wiki article
A homepage written as an encyclopedia article with an infobox, collapsible contents, footnotes and edit links.

## What it is
A personal-site layout that wears the clothes of a reference wiki: left sidebar of tools, article/talk/edit tabs, a floated infobox with a drawn picture, a contents box, section headings with [edit] links, superscript citations and a references list.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-personal-wiki-article` - shell
- `__side`, `__menu` - sidebar
- `__tabs` - article tabs
- `__main`, `__title`, `__tagline` - article head
- `__box` - the infobox (`__boxtitle`, `__pic`)
- `__toc` - contents box
- `__h2`, `__edit`, `__refs`, `__foot` - body parts

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page background |
| `--ik-side` | sidebar background |
| `--ik-border` | borders |
| `--ik-text` | body text colour |
| `--ik-link` | link colour |
| `--ik-visited` | visited-link colour |
| `--ik-box-bg` | box heading or panel background |
| `--ik-box-head` | infobox header colour |
| `--ik-font-body` | body font stack |
| `--ik-font-head` | heading font stack |

Slots: article title and lead; infobox rows; section headings and text; references.

## Behaviour
The [hide]/[show] button collapses the contents list. Demo links are kept from jumping. Nothing is stored.

## Accessibility
Contents list is a labelled nav with a show/hide button using aria-expanded; headings are in order; no animation.

## Remix ideas
- Big fan-wiki look with a bright header and a dark mode.
- Field guide entry for a plant with a Latin name box.
- Library catalogue card look, all typewriter and index tabs.
