# Changelog / update log
A grey desktop-window update log with version headings, dated releases, NEW/FIX/TWEAK badges and checkboxes to filter them.

## What it is
The "what's new" page of a personal site, written like a software release note. A bevelled window frames a monospace log; each release has a version, a date and a few entries tagged by type. Three checkboxes filter by type.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-changelog-update-log` - root, tokens
- `__titlebar` - heading and decorative `__ctl` buttons
- `__tools` - type checkboxes (`data-type`), `__status` line
- `__scroll` - the log area (focusable)
- `__release` - one version: `h3` with `time`, then a list; each `li` has `data-type` and a `__badge` (`--new`, `--fix`, `--tweak`)
- `__foot` - status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | interface and log fonts |
| `--ik-face`, `--ik-light`, `--ik-dark`, `--ik-darkest` | window grey and bevel |
| `--ik-title-from`, `--ik-title-to` | title bar gradient |
| `--ik-paper` | log background |
| `--ik-new`, `--ik-fix`, `--ik-tweak` | badge colours |

Slots: add a release by copying an `article`; add a type by adding a checkbox, a badge modifier and its colour.

## Behaviour
Unchecking a type hides its entries; a release with nothing left is hidden too; the status line counts what is showing. Nothing is stored.

## Accessibility
Scroll area has `tabindex="0"` so keyboard users can scroll it. Badges are text labels, so colour is not the only cue. Checkboxes have visible focus.

## Remix ideas
- A glossy app-store "Version history" with soft rounded cards and release notes.
- A parchment scroll with wax-seal version numbers.
- A green phosphor terminal printout with `+` and `-` diff lines.
