# Doorstep adventure window with a warning sign
A jokey one-window entry page: title-bar glyphs, second-person doorstep narration with verb links, a construction sign with a marker note, a bonus link and credits.

## What it is
A tiny front door for a site that is not finished yet. The whole page is one old-desktop window. The narration speaks to you in second person, the verbs really respond and keep a small log, and a hazard sign with a handwritten apology tells you the rest of the site is still being built.

## Seen on
[eggramen.neocities.org](https://eggramen.neocities.org): borrows its structure and mood, a windowed entry page with adventure prose, verb links, a construction sign with a marker note, a bonus link and a credits link. Everything here is an original rebuild.

## Anatomy
- `__titlebar` - title, icon and three working controls (`window-win9x`)
- `__menubar` - decorative menu words
- `__scene` - the pixel-ish doorstep drawing
- `__narration` - the story, the live log and the verb list (`text-adventure`)
- `__sign` - hazard plate and marker note (`notice-warning-boxes`)
- `__bonus` and `__robots` - the mislabelled "top secret extra room" link that opens a fake plain text file (`hidden-secret-link`)
- `__credits` - credits link (`credits-list`)
- `__status` - items and turns counters

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | desktop backdrop (set on the demo stage) |
| `--ik-surface` | window face |
| `--ik-text` | text |
| `--ik-accent` | title bar and heading |
| `--ik-border`, `--ik-shadow` | bevel edges |
| `--ik-paper` | story panel |
| `--ik-warn` | sign yellow |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the narration, the reply lists at the top of `script.js`, the sign text and marker note, the credits line.

## Behaviour
Verb buttons push lines into a log of the last four and count turns; repeated verbs give new replies and unlock two items. "Go home" resets the story. Minimise collapses the window, maximise widens it, and close answers with a joke. The bonus link uses `:target`. Nothing is stored. Reduced motion removes the line fade.

## Accessibility
Real buttons and links with a visible dotted focus; controls have labels; the log is `aria-live="polite"`. Text contrast is at least 4.5:1.

## Remix ideas
- Make it a lighthouse keeper's door with a foghorn button and a ship's log.
- Restyle as a green phosphor terminal with the same verbs typed as commands.
- Turn the sign into a "back in 10 minutes" paper note taped to a shop door.
