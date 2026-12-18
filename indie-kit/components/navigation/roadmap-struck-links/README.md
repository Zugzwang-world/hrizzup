# Roadmap struck links
A chalkboard nav where open pages are links and planned ones are struck through with a target date, a seedling and a nudge button.

## What it is
A menu that is honest about what is not built yet. Finished sections are chalk links; sections still on the to-do list stay in the menu but are crossed out, with a rough date and a tiny seedling that grows as visitors nudge it. The nudge counts tell the webmaster what to water first.

## Seen on
- [webforests.neocities.org](https://webforests.neocities.org/home): unavailable planned sections shown struck through as a roadmap.

Ours is an original rebuild of the idea, with our own board, sections and copy.

## Anatomy
- `.ik-roadmap-struck-links` - root (a `nav`) and tokens
- `__title`, `__sub`, `__cols`, `__head` - board text and the two columns
- `__list` - open links; `__list--future` - planned items
- `__stage` - the CSS seedling; `__nudge` - the counting button
- `__foot`, `__msg`, `__reset` - message line and the wipe button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | chalk lettering |
| `--ik-board` | the board |
| `--ik-chalk`, `--ik-chalk-dim` | bright and quiet chalk |
| `--ik-struck` | strike-through colour |
| `--ik-sprout` | seedlings and dates |
| `--ik-wood`, `--ik-wood-dark` | frame |
| `--ik-hl` | highlight |

Slots: titles, link lists, each planned item's `data-ik-id`, `data-ik-stage` (1 to 3) and date.

## Behaviour
Nudging adds one to that item's count, saved in `localStorage` under `ik:roadmap-struck-links` (a local note only; a real site would send it somewhere). Every five nudges the seedling grows a step. "Wipe the board" clears the counts. When an item is finished, turn its `s` into a link and move it to the open list. Seedlings sway gently; reduced motion keeps them still.

## Accessibility
Planned items are not links, so nobody lands on a missing page; the strike is backed by a visible date and the word "still growing"; buttons have clear labels; messages are announced politely.

## Remix ideas
- A subway-map version where planned stations are drawn as dotted, greyed circles.
- A paper to-do list with ink strikes and a red "done!" stamp when an item opens.
- A construction-site hoarding with hazard tape and a progress bar per section.
