# Program-name headings
Section headings written as program filenames like Where_Did_The_Moths_Go.exe; click one to run it and reveal the section.

## What it is
Instead of "About me" or "Sketchbook", every heading is a made-up program: underscores for spaces, a dimmer `.exe` ending, an icon and a file size. Clicking "runs" it with a chunky loading bar before the text opens, and one joke program fails with a fake error.

## Seen on
- [ohmi.art](https://ohmi.art/) - headings written as program names ending in .exe. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-exe-program-headings` - root window
- `__bar` - the title bar with a running count
- `__prog` - one section; `__head` holds the real `h2`
- `__btn`, `__icon`, `__name`, `__ext`, `__size` - the heading row
- `__load`, `__load-fill` - the launch bar
- `__body` - the revealed text

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-face`, `--ik-ink` | window and text colours |
| `--ik-ext` | the `.exe` ending |
| `--ik-hi`, `--ik-hi-ink` | title bar and selected row |
| `--ik-light`, `--ik-dark` | bevel edges |

Slots: names, sizes, body text, `data-run-time` per program, `data-error` for a joke error.

## Behaviour
Click toggles a program. Opening shows a stepped loading bar for `data-run-time` milliseconds, then the text. The title bar counts how many are running. Nothing is stored. Reduced motion skips the bar.

## Accessibility
Headings stay real `h2` elements around buttons using `aria-expanded`. The icon is decorative. No flashing.

## Remix ideas
- Terminal version: `$ ./about_me.sh` headings that print their text line by line.
- Floppy-disk labels as filenames with `.dat` and `.sav` endings.
- Phone-app version where each heading is an app icon with a name under it.
