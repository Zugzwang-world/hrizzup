# New-badge sitemap
A graph-paper sitemap of about 22 pages with tiny flipping NEW badges, a second heading for a sister site, and a quick filter.

## What it is
The humble "where is everything" page: columns of bulleted links, small badges marking pages touched recently, and a second block for a companion site. Ours adds a find box and an "only the new ones" toggle.

## Seen on
- [liedown1.neocities.org/sitemap](https://liedown1.neocities.org/sitemap): a bulleted list of about twenty-two pages with small animated "new" badges and a second heading for a sister site's pages.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-new-badge-sitemap` - root
- `__head` - title, lede, `__tools` (`__search`, `__only-box`)
- `__cols` - responsive grid of `__sec` blocks (`__sec--sister` is the dashed sister-site block)
- `__list` / `__item` - one link per item; add the `data-ik-new` attribute and a `__badge` for new pages
- `__none` - the "no matches" line, `__foot` - the footer note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-bg`, `--ik-grid` | paper and grid lines |
| `--ik-ink` | text and borders |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-badge-a`, `--ik-badge-b` | the two colours the NEW badge flips between |
| `--ik-sister` | background of the sister-site box |

Slots: headings, links, which items carry `data-ik-new`, footer text.

## Behaviour
Typing in the find box hides items whose text does not match; the checkbox limits the list to items marked `data-ik-new`. Nothing is stored. Badges flip colour once every 0.8 seconds in CSS; reduced motion holds them still.

## Accessibility
Plain lists and links, labelled controls, visible focus. Badge colours keep 4.5:1 text contrast in both states.

## Remix ideas
- A library card-catalogue drawer look with typewriter type.
- A dark terminal `tree` output with green NEW tags.
- A kawaii stationery version with star-shaped badges.
