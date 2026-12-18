# Status and mood widget
A retro desktop window showing your mood emoji, status text, how long ago you set it, and a live clock.

## What it is
The "what am I up to" box from profile pages and away messages. The current mood is a big emoji; below, a small form lets you change it.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [antikrist.lol](https://antikrist.lol/) - Stats section with iMood widget and a temperature line.
- [dimden.neocities.org](https://dimden.neocities.org/) - Systems status: OK table listing each service with OK marks.
- [ita.toys](https://ita.toys/) - Animated gif acting as a mood indicator.
- [lydels.neocities.org](https://lydels.neocities.org/) - Microblog entries dated DD-MM-YYYY, each with an emoji, short post and a mood or activity status line.
- [alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org/main/main.html) - Embedded mood-tracker widget showing the owner's current mood.
- [cinni.net](https://cinni.net/) - Mood display widget with pastel purple and blue colours plus a live game online-status image.

## Anatomy
- `.ik-status-mood-widget` - root window and token holder
- `__title` (with `__clock`) - the title bar
- `__show` with `__emoji`, `__who`, `__mood`, `__text`, `__when` / `__ago` - the display
- `__history` with `__history-title` and `__log` - the last few statuses, newest first
- `__form` with `__picker` (radio emoji), `__label`, `__input`, `__btn` - the editor

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-dark` | the bevelled window |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar gradient and text |
| `--ik-screen` | display background |
| `--ik-text` | text colour |
| `--ik-pop` | emoji pop time |
| `--ik-size` | base text size; the window scales from it |

Slots: title, starting mood and text, the mood radios (`value` = word, `data-e` = emoji).

## Behaviour
Updating swaps the emoji, mood and text, stamps the time, pushes the old status to the top of the history list (four kept), and saves both under `ik:status-mood-widget` in `localStorage`. The history starts from whatever `<li>` items you write in `__log`. Every 30 seconds (tab visible) the clock and "set ... ago" refresh. Reduced motion removes the emoji pop.

## Accessibility
Radios are real inputs with visible focus, each with a title; the status text is a polite live region. Black on cream passes comfortably.

## Remix ideas
- A pastel sticker card with a cloud-shaped speech bubble.
- A moody terminal prompt showing `mood=sleepy`.
- A pixel-art pet that changes sprite with the mood.
