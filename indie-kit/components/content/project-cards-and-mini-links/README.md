# Project cards and mini links
A numbered list of main projects with descriptions, followed by a row of smaller project links, with a status filter.

## What it is
A projects page in two tiers: the big three get numbers, status badges and a sentence or two; the rest sit below as chunky link chips. Filter buttons narrow both tiers by status.

## Seen on
Observed on [dimden.neocities.org](https://dimden.neocities.org/), where projects with descriptions are followed by a row of smaller project links. This component is an original rebuild of the idea, with invented projects and its own blueprint look.

## Anatomy
- `.ik-project-cards-and-mini-links` - root panel
- `__head`, `__title`, `__filters`, `__filter` - heading and status buttons
- `__list` and `__project` - ordered projects, each with `__num`, `__name`, `__badge`, `__desc`, `__tags`
- `__more` and `__mini` - the small-links heading and chip row (`__chip`)
- `__empty` - message when a filter matches nothing

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | panel paper |
| `--ik-ink` | text and outline |
| `--ik-accent` | numbers and link underline |
| `--ik-line` | borders and shadows |
| `--ik-chip` | mini link fill |
| `--ik-done`, `--ik-wip` | status badge colours |
| `--ik-font`, `--ik-display` | body and heading fonts |

Slots: each project's name, link, status (`data-ik-status`: done, wip, shelved), description and tags; the chip row.

## Behaviour
Filter buttons set `hidden` on projects and chips whose `data-ik-status` does not match. Nothing is stored. Chips lift slightly on hover; with reduced motion they do not move.

## Accessibility
Ordered list of projects, real links and buttons with `aria-pressed`, visible focus rings, status shown in words not colour alone, and an announced empty message.

## Remix ideas
- A museum catalogue with accession numbers instead of project numbers.
- A neon arcade select screen where the mini links are tiny cartridges.
- A recipe-box index with index-card chips.
