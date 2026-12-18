# Footer link bar
A small-print page footer with pipe-separated links, a row of 88x31 style badges and a cheeky copyright line.

## What it is
The tiny fine-print strip at the bottom of every personal site: a row of links divided by pipes, a handful of little pixel badges (all drawn in CSS, all invented) and a copyright line with a joke in it. No JavaScript.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-footer-link-bar` - root `footer` and token holder
- `__nav`, `__links`, `__link` - the pipe-separated link row; `aria-current="page"` marks the current page
- `__badges` and `__badge` - the 88x31 buttons; colour variants are `--pond`, `--notepad`, `--res`, `--ring`, `--ad`; each holds a big word (`span`) and a small caption (`b`)
- `__print` - the copyright and small print

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text` | footer colours |
| `--ik-link`, `--ik-link-hover` | links |
| `--ik-rule` | separators, badge outline |
| `--ik-badge-text` | badge text |
| `--ik-font`, `--ik-print-font` | fonts |

Slots: links, badges (copy one and set its `--ik-b1`/`--ik-b2` gradient colours), and the print line.

## Behaviour
Static. The links wrap onto more lines on narrow screens and the badges wrap too. Nothing is stored and nothing moves.

## Accessibility
Real links in a labelled `nav`; the current page is bold, has a marker and `aria-current`. Badges carry `title`s, and their visible text is real text. Text contrast is 4.5:1 or better on the dark footer.

## Remix ideas
- A paper receipt footer: dotted rules, monospace, badges as rubber stamps.
- A glowing neon strip with scanlines and badges as tiny arcade buttons.
- A pastel kawaii footer with sticker badges and a heart between each link.
