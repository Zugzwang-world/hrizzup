# Creature field-guide entry
A naturalist's page for an invented creature: ink plate, Latin name, stats, tabbed field notes and a "seen one" tick-box.

## What it is
Part old field guide, part RPG monster manual. A framed illustration with a softly pulsing lamp sits beside the entry number, name, danger pips and three tabs of notes. It works for pets, bands, game characters or anything you want to catalogue.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bogleech.com](https://bogleech.com/mortasheen.htm) - Grids of creature thumbnails each linking to a detail page with name and tagline.

## Anatomy
- `.ik-bestiary-entry` - root, tokens
- `__plate` with `__art` (inline SVG, glowing `__lamp`) and `__fig` caption
- `__body`: `__no`, `__name`, `__latin`, `__stats` (with `__pips` made of `__pip`, `--on` when filled)
- `__tabs`, `__tab` and `__panel` for the field notes
- `__seen` row: `__check` and `__note`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink` | paper and ink |
| `--ik-ink-soft` | secondary text |
| `--ik-gold` | border and number line |
| `--ik-leaf` | fern colour in your own art |
| `--ik-danger` | pips, drop initial, check box |
| `--ik-glow` | lamp colour in your own art |
| `--ik-title-font`, `--ik-font` | fonts |
| `--ik-pulse` | lamp pulse period |

Slots: the SVG plate, entry number, names, stat rows, number of filled pips, the tab and panel pairs.

## Behaviour
Tabs switch panels, with arrow, Home and End keys. The sighting tick-box is saved per entry in `localStorage` under `ik:bestiary-entry:<index>`. The lamp pulses slowly with CSS; reduced motion holds it still.

## Accessibility
Proper tab roles and focusable panels; the danger rating has a text label ("Danger 1 out of 5"); the plate has a description; the tick-box is a real labelled checkbox.

## Remix ideas
- A deep-sea dive-log page with blue ink and a depth gauge instead of danger pips.
- A pixel-art monster manual with an 8-bit portrait and chunky stat bars.
- A haunted-house ghost register in black and violet with a flickering candle plate.
