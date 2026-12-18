# Include my badges (click to copy)
A pinned notice offering four 88x31 badges; pressing one copies its ready-made link-back HTML and shows it in a code box.
## What it is
The "link to me" corner of a personal site. A corkboard note holds four badges drawn in inline SVG (night insects, made by hand, best on any screen, a webring). Pressing a badge copies a snippet that links back to the site with that badge, and shows the same snippet in a code box so it can be copied by hand.
## Seen on
Observed on [jamesland.org](https://jamesland.org/): an "include my badges" area with four badge images where clicking one copies its code. Ours is an original rebuild of the idea; the demo site address is a reserved example one.
## Anatomy
- `.ik-include-my-badges-copy` - root note, holds `data-ik-site`
- `__title`, `__lead` - heading and invitation
- `__rack` and `__badge` - the list of badge buttons, each holding an SVG
- `__label`, `__code` - the labelled read-only code box
- `__status` - result message (`--ok` when copied)
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-code-font` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-edge` | note colours |
| `--ik-accent`, `--ik-pin` | heading, selection and pin |
| `--ik-code-bg`, `--ik-code-text` | code box |
| `--ik-badge-scale` | badge size, 1 to 3 times |

Slots: the heading and lead, each badge's key and alt text, and the site address. The copied snippet expects each badge file at `<site>badges/<key>-88x31.gif`; change `codeFor` in script.js to match your hosting.
## Behaviour
Pressing a badge marks it, writes `<a><img></a>` code into the box and copies it with the clipboard API, falling back to selecting the text for a manual copy. The snippet uses scheme-relative addresses so it works on any host. Nothing is stored.
## Accessibility
Each badge button says what it copies, the status is announced, the code box is keyboard reachable and readable, and focus returns to the badge after copying.
## Remix ideas
- A vending machine where each badge drops out of a slot when clicked.
- A pixel-art cartridge shelf with badges as game labels.
- A sticker-sheet with peel-off animation and a bigger "copy all" button.
