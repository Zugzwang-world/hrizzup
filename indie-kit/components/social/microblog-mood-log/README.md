# Microblog mood log
A lined-notebook microblog: dated entries, each with an emoji face, a short post and a mood and activity line, plus a form that really posts.

## What it is
A tiny personal feed in the old style: day-month-year dates, one emoji per post, a few words and a "mood / doing" chip. The form at the top adds new entries to the top of the list.

## Seen on
- [lydels.neocities.org](https://lydels.neocities.org/): microblog entries dated day-month-year, each with an emoji, a short post and a mood or activity status line. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-microblog-mood-log` - root; `__head`, `__title`, `__sub`
- `__form` with `__faces` (radio emoji), `__field`, `__pair`, `__actions`, `__btn`, `__count`
- `__list` of `__entry`: `__face`, `__body`, `__date`, `__post`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and handwriting fonts |
| `--ik-paper`, `--ik-line`, `--ik-margin` | the notebook page |
| `--ik-ink` | text |
| `--ik-accent` | buttons and dates |
| `--ik-chip` | mood chip |

Slots: seed entries (`li` with `data-ik-seed`), emoji faces, mood options, `data-ik-max` (posts kept).

## Behaviour
Submitting adds a post dated today as DD-MM-YYYY, newest first, and stores your posts in `localStorage` (`ik:microblog-mood-log`). "Reset diary" clears your posts and keeps the seed entries. The counter shows letters left. Nothing animates.

## Accessibility
Labelled controls; the face picker is a radio group with a visible focus ring; each date is a `<time>`; the list is a polite live region. Emoji are decorative.

## Remix ideas
- A sticky-note wall where each entry is a different coloured note.
- A hacker-terminal log with `[18-12-2026] mood=cosy` lines.
- A vertical timeline with a moon-phase icon for each date.
