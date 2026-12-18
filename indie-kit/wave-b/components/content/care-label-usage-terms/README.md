# Care-label usage terms
An artist's please-don't-take-my-art rules drawn as a stitched fabric care label with laundry-style symbols, flipping over to a made-by note.

## What it is
A rules box for artists who want to say "please don't repost or trace my work" without sounding cross. The rules are printed on a soft cloth tag like the one sewn into a plush toy, each with a little laundry-style symbol: crossed squares and circles for "don't", a triangle tick for "yes please", a rounded question mark for "ask first". A button flips the tag to its back, where the maker's note and a contact link live.

## Seen on
- [strawbunimilk.neocities.org](https://strawbunimilk.neocities.org): its footer says the art and code are not free to take. This component turns that kind of notice into a friendly tag; the wording and design are new.

## Anatomy
- `.ik-care-label-usage-terms`: root; holds the tag and the flip button.
- `__tag`: stacks the two faces in one grid cell and gives the 3D perspective.
- `__face`, `__face--front`, `__face--back`: the cloth sides, with a woven texture and an inner dashed stitch line.
- `__loop`: the little sewn loop at the top.
- `__title`, `__sub`, `__size`: label text lines.
- `__rules`: the list; each line has a `__sym` (`--no`, `--ok`, `--ask`, `--round`, `--tri`).
- `__link`: contact link on the back.
- `__flip`: the toggle button.

## Customise
| Token | What it sets |
|---|---|
| `--ik-fabric` | label cloth colour |
| `--ik-weave` | fine woven texture lines |
| `--ik-stitch` | stitching, loop and drop shadow |
| `--ik-ink` | text, symbol outlines and focus ring |
| `--ik-ok` | allowed symbol fill |
| `--ik-no` | not-allowed symbol fill and button |
| `--ik-ask` | ask-first symbol fill and button hover |
| `--ik-font` | label body font |
| `--ik-font-head` | title and button font |
| `--ik-flip-time` | how long the flip takes |

Slots: front title and subtitle, the rule lines (pick a symbol modifier for each), the size joke, the back title, back paragraphs and contact link. Add `data-ik-start="back"` on the root to show the back first.

## Behaviour
The script toggles `is-flipped` on the root when the button is pressed, updates the button's label and `aria-pressed`, and makes the hidden face `inert` and `aria-hidden`. Nothing is stored. The turn is a CSS transform; with reduced motion the sides swap instantly.

## Accessibility
The flip is a real button with a visible focus ring and a pressed state. Only the visible side can be read or tabbed into. Symbols are decorative; each rule's meaning is in its text. Dark plum text on cream cloth is well above 4.5:1.

## Remix ideas
- "Make it a gothic version: black satin label, silver stitching, bat and cross symbols."
- "Turn it into a shipping tag on string with a brown kraft paper texture and stamped symbols."
- "Make it a pixel-art label with chunky 8-bit symbols and a stepped flip."
