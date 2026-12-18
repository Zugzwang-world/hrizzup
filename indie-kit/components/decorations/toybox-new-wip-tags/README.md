# Toybox drawers with NEW, WIP and HOT tags
A cardboard cabinet of labelled drawers, each category plate carrying small NEW, HOT or WIP tags, with a filter that dims everything else.

## What it is
The tiny status tags people stick beside a category label to say "this drawer has something new" or "I am still working on this". Three tag styles are included: a wobbling yellow starburst, a red speech-flame and a hazard-striped pill. The tags are plain inline spans, so lift one out and drop it beside any heading or link.

## Seen on
- [cinni.net](https://cinni.net/toybox/): new and work-in-progress tags placed beside category labels in a toybox index. Ours is an original rebuild of the idea, with invented categories and our own art.

## Anatomy
- `.ik-toybox-new-wip-tags` - root and tokens
- `__filters` / `__filter` - the show-all, new, hot and wip buttons
- `__cabinet` / `__drawer` - the grid and one drawer (with `data-ik-tags`), holding `__plate`, `__name`, `__count`, `__handle`
- `__tag` with `--new`, `--hot` or `--wip` - the tags themselves

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and label fonts |
| `--ik-box`, `--ik-box-light`, `--ik-box-dark` | cardboard and its bevel |
| `--ik-ink`, `--ik-plate` | text and label plate colours |
| `--ik-new`, `--ik-hot` | NEW and HOT tag colours |
| `--ik-wip-a`, `--ik-wip-b` | WIP stripe colours |
| `--ik-pulse` | base tag animation time |

Slots: drawer names, counts, tags per drawer (`data-ik-tags` lists them for the filter).

## Behaviour
The filter buttons dim drawers that lack the chosen tag; "all" restores them. Nothing is stored. Tags wobble, flicker and march slowly; with reduced motion they sit still and the dimming does not transition.

## Accessibility
Filters are buttons with `aria-pressed`; tag words are real text, so they are read out beside each name. Dimmed drawers stay reachable. Slow motion only.

## Remix ideas
- Sparkly "NEW!" ribbons in pastel for a kawaii shrine.
- A pixel-art flame for HOT and a tiny hammer for WIP.
- Tags that expire: hide NEW after 30 days using a `data-ik-date`.
