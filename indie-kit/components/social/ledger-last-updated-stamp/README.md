# Ledger last-updated stamp
A last-updated date with the sections that changed.
## What it is
A ruled paper card: a Last Updated date, a Sections Updated list and a rubber-stamp seal that reads FRESH or DUSTY.
## Seen on
[asterion.neocities.org](https://asterion.neocities.org/): a Last Updated date plus a line naming changed sections. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-ledger-last-updated-stamp__title`, `__row`, `__key`, `__date`
- `__sections` list of links, `__ago` days line, `__seal` stamp
## Customise
| Token | Meaning |
|---|---|
| `--ik-paper` | paper |
| `--ik-ink` | text |
| `--ik-rule` | labels |
| `--ik-seal` | stamp |
| `--ik-link` | links |
| `--ik-size` | text size |

Slots: edit the `datetime` attribute and the list.
## Behaviour
Script computes days since the date and flips the seal to DUSTY after 30 days. Stores nothing.
## Accessibility
Semantic time and list; seal hidden from assistive tech; no motion under reduced motion.
## Remix ideas
- Terminal-style changelog line.
- Library due-date card.
- Pastel sticky note.
