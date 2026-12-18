# Scrapbook CRT panels with settings page
A sticker-and-tape scrapbook hub of stacked panels under CRT scanlines, with a status panel, tabbed info box, devlog carousel and a settings page that calms the effects.

## What it is
A starter home page for a maker who keeps a messy, friendly hub: paper panels held up with washi tape, rows of stickers, small TV screens down the side and a rainbow title, all under CRT scanlines. A real settings page lets visitors pause flashing, switch off the CRT look and hide the extra screens, and a "lights out" button turns the whole page dark.

## Seen on
[frammyjammy.com](https://frammyjammy.com) - borrows its structure and mood: stacked titled panels with stickers between them, a status panel, a tabbed info box, a devlog carousel and a settings page for motion and CRT effects. This is an original rebuild with invented name, text and art.

## Anatomy
- `.ik-scrapbook-crt-settings-panels` - root and page shell
- `__crt` - scanline and vignette overlay (`scanlines-crt-overlay`)
- `__header` with `__title`, `__rainbow`, `__nav`, `__lights` - title (`rainbow-cycle-text`) and the lights-out switch
- `__screens` with `__tv` - decorative side screens
- `__notice` - content note and disclaimer link (`notice-warning-boxes`)
- `__status` with `__mood`, `__stamp` - eating, drinking, listening and so on (`currently-widget`, `last-updated-stamp`)
- `__stickers` - rows of drawn stickers (`sticker-pack`); `__tape-divide` - tape between sections (`washi-tape-strips`)
- `__info` with `__tabs`, `__tabpanel` - news, videos, profile, contact with a loading placeholder (`tabs-panel`)
- `__devlog` with `__carousel` - previous/next logs (`pagination-comic-style`)
- `__settings` with `__toggles` - three toggle buttons (`site-settings-panel`)
- `__footer` with `__ring` - ring links and a random site (`webring-nav-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-paper` | panel colour |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2` | pink and teal accents |
| `--ik-border` | outlines and hard shadows |
| `--ik-tape` | washi tape colour |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-note` | fonts |

Slots: notice text, status lines, tab contents (`data-ik-content`), the `LOGS` list in `script.js`, sticker rows and the ring links. Dark mode overrides the same tokens under `.is-dark`.

## Behaviour
The script switches between the hub and settings, runs the three toggles and lights-out (all stored in `localStorage` under `ik:scrapbook-crt-settings-panels`), cycles the mood face, shows a short loading line before each tab's content, steps the devlog carousel and picks a random ring site. Visitors with reduced motion start with flashing paused; rainbow shimmer, the blinking NEW! sticker and the side screens move only when it is not.

## Accessibility
Tabs use the arrow-key tab pattern, toggles are buttons with `aria-pressed`, the carousel announces politely, and focus rings are dashed and visible. Nothing blinks faster than once a second. Panel text is dark ink on cream (or light on deep purple in dark mode).

## Remix ideas
- A haunted-bedroom version: black paper, candle stickers, green-phosphor scanlines.
- A school-notebook version with ruled paper panels and doodle borders.
- A game-dev studio version where the tabs are builds and the carousel is patch notes.
