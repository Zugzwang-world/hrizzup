# Split-screen identity
Two halves: a bold art-and-name panel on the left and independently scrolling content on the right.

## What it is
A portfolio-style page that introduces a person with a poster-like half (art, huge name, role) next to a half for the actual content. The left stays still while the right scrolls. Under 640px the halves stack and the page scrolls normally.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-split-screen-identity` - root grid with `data-ik-palette`
- `__identity` - left half: `__art` (SVG with classes `__vase-a`...`__sun`), `__who`, `__role`, `__name`, `__place`, `__shuffle`
- `__content` - right half: `__nav`, `__section`, `__list`, `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and display fonts |
| `--ik-left-bg`, `--ik-left-ink` | identity panel colours |
| `--ik-art-a`, `--ik-art-b`, `--ik-art-c` | art colours |
| `--ik-right-bg`, `--ik-right-ink`, `--ik-accent` | content colours |
| `--ik-split` | width of the identity half |

The four palettes are token sets under `[data-ik-palette="0..3"]`. Slots: name, role, art, sections.

## Behaviour
The button cycles through the four palettes by changing `data-ik-palette`, and remembers the choice in `localStorage` under `ik:split-screen-identity`. Nothing animates; reduced motion removes only the button press offset.

## Accessibility
Real button with visible focus; art is hidden from screen readers; the right half is an ordinary scrolling region; every palette checked for 4.5:1.

## Remix ideas
- Photo or video on the left with a translucent name label.
- Swap sides for right-to-left languages or a mirrored mobile layout.
- Left half slowly scrolls its own marquee of project names.
