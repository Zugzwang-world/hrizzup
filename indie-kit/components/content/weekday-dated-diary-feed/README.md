# Weekday-dated diary feed
A plain typewriter blog where each entry is headed by its weekday and date, with weekday filters and a box to pin a new entry.

## What it is
A no-frills diary: every entry starts with the day of the week and the date, then runs on as free text. Filter by weekday, or write a new entry that is stamped with today.

## Seen on
[humanfinny.neocities.org](https://humanfinny.neocities.org/): blog posts there are headed by weekday and date and then flow as plain text. Ours is an original rebuild of the idea, with invented entries.

## Anatomy
- `.ik-weekday-dated-diary-feed` - root card
- `__top` (`__title`, `__sub`) - heading
- `__filters` / `__filter` - weekday toggles
- `__list` of `__entry` (each with `__date` and paragraphs; `--new`, `--user` modifiers)
- `__form` - `__label`, `__input`, `__post`, `__reset`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-muted` | paper and text |
| `--ik-rule` | borders and heavy rules |
| `--ik-accent` | weekday name |
| `--ik-wash` | new-entry highlight |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: the entries. Give each `<article>` a `data-ik-day` matching its weekday name so filters work.

## Behaviour
Filters show entries by weekday. Posting adds a stamped entry at the top and remembers up to 20 in `localStorage` under `ik:weekday-dated-diary-feed`; Reset demo clears them. Text is inserted as text, never HTML. Reduced motion removes the fade-in.

## Accessibility
Native buttons and form controls, labelled textarea, `role="status"` messages, visible focus, strong contrast.

## Remix ideas
- A pastel lined-notebook look with doodled margins for a teenage-diary vibe.
- A dark terminal log where dates are timestamps.
- A handwritten script on tea-stained paper for a travel journal.
