# Pledge badge wall
A pinned wall of 88x31 pledge badges; press one to read its fine print on a little certificate.

## What it is
A button wall where every badge is a promise the site owner has made: made by a human, back up your files, no spying, sign every guestbook. The badges are drawn in CSS at twice their classic size and pinned to a sheet of ruled paper. Pressing one puts its small print on a certificate underneath, complete with a wax seal and a cat as witness.

## Seen on
[shens.world](https://shens.world/): a large wall of small badges that included pledges such as human-made and back-up-your-files. Ours is an original rebuild of the idea, with our own badges, art and wording.

## Anatomy
- `.ik-pledge-badge-wall` - root: the taped paper sheet, holds the tokens
- `__head`, `__title`, `__sub` - heading and the intro line
- `__wall` - the list of badges; `__item` is one pinned place
- `__badge` - one 88x31 pledge, a toggle button; `__badge--human`, `--backup`, `--nospy`, `--plain`, `--tea`, `--kind`, `--owl`, `--guest`, `--typo`, `--plants`, `--credit`, `--slow` are the colourways
- `__icon`, `__words`, `__big`, `__small` - the badge's symbol cell and its two lines
- `__oath`, `__oath-name`, `__oath-text` - the certificate showing the chosen pledge
- `__sign`, `__count` - the signature line and the "3 of 12 read" tally

## Customise
| Token | Controls |
|---|---|
| `--ik-u` | size of one badge pixel (2px gives 176 by 62 badges; 1px gives true 88 by 31) |
| `--ik-font` | font on the badges |
| `--ik-hand-font` | handwriting font of the title and intro |
| `--ik-paper`, `--ik-edge`, `--ik-tape` | the sheet, its border and stitching, the tape |
| `--ik-ink`, `--ik-ink-soft` | main and secondary text |
| `--ik-pin` | drawing pins, selected ring, wax seal |
| `--ik-cert-bg` | certificate background |
| `--ik-badge-bg`, `--ik-badge-fg` | a badge's two colours; each `__badge--name` class sets its own pair |
| `--ik-lift-time` | hover lift speed |

Slots: the title, the intro line, each badge's symbol, two lines, `data-ik-name` and `data-ik-oath`, and the signature line. To add a pledge, copy an `__item`, give it a new modifier class with two colours, and write its fine print.

## Behaviour
The script makes the pressed badge the current one (`aria-pressed`), writes its name and fine print onto the certificate, and keeps a tally of how many you have read. Nothing is stored. Without the script the wall still shows every badge and the first pledge's text. Reduced motion removes the hover lift and the nod of the chosen badge.

## Accessibility
Every badge is a real `<button>` with a dashed focus ring, reachable in reading order; the certificate is a polite live region, so the fine print is read out when a badge is pressed. The symbols are hidden from screen readers. All badge colour pairs pass 4.5:1.

## Remix ideas
- A black noticeboard with neon badges for a cyber site's "rules of this server" wall.
- True-size 88x31 badges (`--ik-u: 1px`) in a tight sidebar strip, certificate hidden.
- A cottagecore version: linen sheet, pressed-flower pins, pledges about gardening and letters.
