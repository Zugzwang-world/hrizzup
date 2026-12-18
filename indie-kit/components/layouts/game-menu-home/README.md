# Game menu home (RPG title screen)
Homepage styled as an RPG title screen: big logo, cursor menu, save-select slots, bestiary and options window.

## What it is
A whole-page shell that treats the homepage as a game's start menu. The menu on the left switches the dialog window on the right between an "about me", a save-file picker (your site sections), a bestiary (friends, pets, links) and a few real options.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [daliwali.neocities.org](https://daliwali.neocities.org/) - Games section with two entries each showing a preview image, logo and a small notes link.

## Anatomy
- `.ik-game-menu-home` - root and page shell, holds the tokens
- `__header`, `__title`, `__kicker`, `__tag` - logo block
- `__menu` and `__item` - the cursor menu (buttons); `__cursor` is the arrow
- `__window` and `__panel` - the dialog window and its four panels (`data-panel` matches the menu item)
- `__slots` and `__slot` - save files; `__status` announces the loaded one
- `__beasts` - definition list for the bestiary; `__opt` - option toggles
- `__footer` - credits row with the blinking prompt

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-window`, `--ik-window-edge` | dialog fill and border |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent` | title, cursor, highlights |
| `--ik-hill` | foreground hill |

Slots: title text, menu labels and their panels, save file names, bestiary entries, footer links.

## Behaviour
Clicking a menu item shows its panel; Up and Down arrows move through the menu and switch panels. Save slots mark the chosen file and update the status line. Option checkboxes add modifier classes for scanlines, big text and a night palette. Nothing is stored.

## Accessibility
Real buttons with `aria-pressed`, visible dashed focus, live status text. The cursor nudge and the "press enter" blink are switched off with reduced motion and blink slower than 3 times a second.

## Remix ideas
- A green-phosphor terminal adventure menu with a text cursor.
- A pastel farming-sim title card with wooden signposts instead of windows.
- A spooky dungeon crawler with torch flicker and a candle cursor.
