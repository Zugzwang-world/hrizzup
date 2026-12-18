# Accordion
Stacked question-and-answer panels built on native `<details>`, with open all, close all and a one-at-a-time switch.

## What it is
A spooky inn's FAQ. Each question is a `<details>` element so it works without any script; the script adds the optional "only one open" behaviour and the bulk buttons.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/) - Each text section ends with a 'click once to hide text' line that collapses it.

## Anatomy
- `.ik-accordion-details` - root, token holder, `data-ik-single="true"` for one-at-a-time
- `__head`, `__crest`, `__title`, `__sub` - heading block
- `__tools`, `__tool`, `__single` - open all / close all / checkbox
- `__item` - a `<details>`; `__summary` - its clickable question; `__body` - the answer

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | outer panel colour |
| `--ik-panel` | item colour |
| `--ik-border` | frame and item borders |
| `--ik-text`, `--ik-muted` | main and quiet text |
| `--ik-accent` | arrow, crest, open-item stripe |
| `--ik-font` | font |
| `--ik-open-time` | speed of the arrow turn and fade |

Slots: heading text, questions, answers, which items start with `open`.

## Behaviour
Click or press Enter/Space on a question to open it. With one-at-a-time on, opening an item closes the others. The checkbox changes the mode live. Nothing is stored. Reduced motion removes the fade and arrow turn.

## Accessibility
Native `details`/`summary` give keyboard and screen-reader support for free. Focus outlines are thick. The arrow is CSS only and carries no meaning on its own.

## Remix ideas
- Pastel rounded cards with emoji bullets for a kawaii FAQ.
- A beige 1998 help-file look with plus and minus boxes.
- Numbered chapters in a serif zine style with ruled lines.
