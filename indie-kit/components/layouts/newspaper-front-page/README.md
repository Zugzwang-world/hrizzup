# Newspaper front page
A broadsheet homepage with a masthead, ruled columns, a lead story with art, classifieds and letters.

## What it is
A personal site laid out like the front page of a small-town paper: blackletter-style masthead, dateline, section nav, a three-column body with a lead story, short items, boxed classifieds and a letters panel in an accent colour.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-newspaper-front-page` - page shell
- `__mast`, `__name`, `__dateline`, `__nav` - masthead block
- `__body` - the three-column grid
- `__lead`, `__headline`, `__byline`, `__art` - lead story
- `__col`, `__sub` - middle column items
- `__side`, `__box`, `__ads` - classifieds and letters
- `__foot` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page or paper colour |
| `--ik-ink` | main text colour |
| `--ik-rule` | rules and column lines |
| `--ik-accent` | accent colour for headings and links |
| `--ik-box-bg` | box heading or panel background |
| `--ik-box-fg` | box heading text |
| `--ik-font-mast` | masthead font stack |
| `--ik-font-body` | body font stack |
| `--ik-font-head` | heading font stack |

Slots: masthead name and dateline; lead story and byline; side stories; classified ads; letters.

## Behaviour
No script. The grid collapses to one column below 760px with rules turning horizontal.

## Accessibility
Plain semantic header, nav, articles and aside; the current section is marked with aria-current; no animation.

## Remix ideas
- Make it a school newsletter on pale blue paper with a clip-art border.
- Restyle as a pink financial-paper look with salmon newsprint.
- Turn it into a tabloid with huge shouting headlines.
