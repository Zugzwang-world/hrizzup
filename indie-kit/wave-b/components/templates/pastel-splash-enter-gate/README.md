# Pastel splash gate home page
A cheeky cat site's entrance gate: bobbing mascot, puffy logo, content note, an ENTER door that opens the rooms, oven-fresh updates and badges.

## What it is
A complete home page built as a splash-style gate, the kind a personal site puts in front of everything else: a floating mascot you can boop, a big puffy wordmark, a friendly content note (best on a computer, needs JavaScript, light innuendo and cat puns), and an ENTER button. Pressing ENTER swings open a little panel of rooms, so the gate doubles as the site's front door and menu. A short update log and a row of 88x31-style badges finish the page. All the people, the cat, the words and the drawing are invented: Wren and her bread-shaped cat Biscuit.

## Seen on
- [mishamallow.neocities.org](https://mishamallow.neocities.org): borrowed the entrance-gate structure and mood (a floating character above a logo, then a content note about desktop viewing, JavaScript and cheeky cat humour). The ENTER door, rooms, update log and badges are our own additions to make it a full home page.

## Anatomy
Sections in order, each with the kit pattern it corresponds to:

1. `.ik-pastel-splash-enter-gate__sprinkles`: drifting sprinkle layer behind everything (backgrounds/tile-patterns-set).
2. `.ik-pastel-splash-enter-gate__top`: the header, holding
   - `__floater` (a button with the inline SVG `__cat`) and `__bubble` (live region for boop lines): **float-bob**;
   - `__brand` with `__logo` (outlined puffy wordmark, `__amp`) and `__tagline`: **logo-wordmark**.
3. `.ik-pastel-splash-enter-gate__notice`: the content note, `__heading` and `__list`: **notice-warning-boxes** with a **badge-best-viewed** line.
4. `.ik-pastel-splash-enter-gate__mininote`: the short second copy of the note, shown only under 600px: **notice-warning-boxes**.
5. `.ik-pastel-splash-enter-gate__enter`: `__enter-btn` and `__leave` link: **splash-enter-page**.
6. `.ik-pastel-splash-enter-gate__inside`: room links in `__rooms`, hidden until ENTER: **splash-enter-page** (its menu).
7. `.ik-pastel-splash-enter-gate__updates`: dated `__log`: changelog-update-log.
8. `.ik-pastel-splash-enter-gate__badges`: `__badge-row` of `__badge` (variants `--lilac`, `--cream`) and `__small` print: badge-best-viewed / buttons-88x31-set.

## Customise
| Token | What it changes |
|---|---|
| `--ik-sky-top` | top of the page gradient |
| `--ik-sky-bottom` | bottom of the page gradient |
| `--ik-cream` | box faces and logo fill |
| `--ik-pink` | buttons, badges and sprinkles |
| `--ik-lilac` | second accent for badges and sprinkles |
| `--ik-ink` | outlines, hard shadows and text |
| `--ik-berry` | headings, links and focus ring |
| `--ik-font-head` | rounded display font for logo, headings and buttons |
| `--ik-font-body` | body text font |
| `--ik-radius` | corner rounding of boxes and buttons |
| `--ik-bob-time` | one float of the mascot |
| `--ik-speed` | hover and press speed |

Content slots: the mascot drawing and its boop lines (`data-ik-boops`, separated by `|`), the logo words and tagline, the content-note list, the small-screen note, the ENTER and leave labels, the room links, the update log, the badges and the small print.

## Behaviour
- Clicking the floating mascot shows the next boop line in the speech bubble (read out politely) and gives it a quick squish.
- ENTER shows or hides the rooms panel, flips its label to CLOSE, sets `aria-expanded` and moves focus to the rooms heading.
- Nothing is stored. No sound.
- With reduced motion the mascot stops floating, the sprinkles stop drifting, the squish and the door swing are skipped and the buttons no longer move on hover.

## Accessibility
The mascot and the ENTER door are real buttons with a dashed focus ring; boop lines go to a `role="status"` live region; ENTER reports `aria-expanded` and hands focus to the revealed rooms; the sprinkle layer and the SVG drawing are hidden from screen readers; text sits on cream or pastel at well over 4.5:1.

## Remix ideas
- "Make it a spooky gate: midnight purple sky, a floating ghost cat, bone-white logo and a candle-flicker ENTER button."
- "Turn the content note into a ticket booth: a striped awning, the rules on a paper ticket and ENTER as a rubber stamp."
- "Swap the cat for a floating teacup, use mint and butter-yellow tokens, and make the rooms panel look like a café menu board."
