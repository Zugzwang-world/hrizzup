# Properties tabs dialog
A tabbed Properties dialog used as an about-me page, with General, Interests, Specs and Contact tabs and working OK, Cancel and Apply.

## What it is
Your "about me" as the Properties box of an imaginary object: a pixel-ish cat avatar, a list of facts, ticks for interests, striped meters for self-rated stats, and contact links. Tabs behave like the real thing, and ticking an interest enables Apply.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ginder.neocities.org](https://ginder.neocities.org/) - Profile panel framed as an .EXE window with menu label, bio and interests.

## Anatomy
- `.ik-properties-tabs-dialog` - root and tokens
- `__titlebar`, `__ctrl` - title bar
- `__tabs`, `__tab` - the tab strip (`role="tablist"`)
- `__panels`, `__panel` - the tab panels
- `__avatar`, `__name`, `__list` - General tab
- `__group` - Interests checkboxes
- `__bars`, `__bar` - Specs meters (set `data-ik-fill` 0-100 per bar)
- `__links`, `__note` - Contact tab
- `__buttons`, `__btn`, `__msg` - OK, Cancel, Apply and the message line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-panel` | dialog and panel colours |
| `--ik-light`, `--ik-dark` | bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-accent`, `--ik-meter` | accents and meters |
| `--ik-text` | text colour |

Slots: tab names and panel content, the facts list, checkboxes (keep each `name`), meter values via `data-ik-fill="72"`, contact links.

## Behaviour
The script switches tabs, with roving focus. Interest ticks are remembered in `localStorage` (`ik:properties-tabs-dialog:<key>`) only after Apply or OK; Cancel or Escape puts the saved ticks back. `data-ik-key` separates several dialogs. Nothing animates.

## Accessibility
Standard tabs pattern: arrow keys, Home and End move between tabs, panels are `role="tabpanel"` labelled by their tab, messages are announced politely, focus rings are visible.

## Remix ideas
- A soft pastel "my profile card" with rounded tabs and sticker avatar.
- A spaceship-computer crew file with Specs as the default tab.
- A band member dossier with one tab per member.
