# Start-here signposts
A "brand new? start here" banner that points newcomers at three doors.

## What it is
A theatre-poster welcome block: big title, a friendly lead, then three arched doors numbered 1 to 3 (introduction, FAQ, magic pages). A small "what brings you in?" chooser highlights the door that suits the visitor, adds a "start here" tag and says why. Doors you open are ticked off.

## Seen on
- [numbersstory.com](https://numbersstory.com/): a heading section that steers newcomers to an intro, FAQ and magic pages.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-start-here-signposts` - root, tokens
- `__head`, `__kicker`, `__title`, `__lead` - the banner
- `__ask` - the radio chooser; `__say` - the reply line
- `__doors`, `__door` (with `data-door`), `__link`, `__num`, `__name`, `__desc`, `__flag` - the three doors
- `__door--pick`, `__door--seen` - recommended and opened states
- `__progress`, `__count`, `__reset` - how many doors you have opened

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | text and heading fonts |
| `--ik-paper`, `--ik-ink` | poster and text |
| `--ik-red`, `--ik-gold` | accent and trim |
| `--ik-door`, `--ik-pick` | door and recommended-door backgrounds |
| `--ik-pulse` | bob speed |

Slots: all copy, the three link targets, and the `SAY` replies. Match `data-door` and the radio `value`s to add more doors.

## Behaviour
Choosing a radio highlights that door and updates the reply. Clicking a door marks it opened (demo links do not navigate; remove `preventDefault` for a real site) and the opened list is saved in `localStorage` under `ik:start-here-signposts`. Reduced motion stops the bob and hover lift.

## Accessibility
Ordered list of real links, a fieldset with a legend, a polite live reply, and a text tag (not only colour) for the recommended door. Visible focus rings.

## Remix ideas
- A park trail map with wooden signposts pointing three directions.
- A museum-lobby "visit in 1 hour / 1 day / 1 week" guide.
- A spooky manor with three doors whose glow follows the pick.
