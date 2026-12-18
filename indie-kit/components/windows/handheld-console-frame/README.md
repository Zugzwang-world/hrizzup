# Handheld console frame
A mint-green handheld game console shell that holds your page content on its four-shade LCD, with a working D-pad, A and B buttons, Start and Select.

## What it is
Your content, as if it were a game cartridge. The screen shows a gardener's diary, a backpack list and a links page. A or the right arrow turns to the next page, B or the left arrow goes back, up and down scroll the screen, Start returns to page one, and Select cycles the LCD tint (green, amber, ice, grey).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-handheld-console-frame` - root, the plastic shell; tokens and `data-ik-palette`
- `__top`, `__brand`, `__ridge` - the label strip
- `__left` with `__dpad` and `__d` buttons; `__right` with `__ab` and `__round` buttons
- `__bezel` with `__bezeltext`, `__led` - the dark surround
- `__screen` - the scrollable LCD; each `__page` is one article with `data-ik-page="Name"`
- `__bottom` with `__pill` (Start and Select) and `__grille` - the speaker slots

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | LCD and label font |
| `--ik-body`, `--ik-body-dark`, `--ik-body-light` | plastic shell |
| `--ik-bezel`, `--ik-bezel-text` | screen surround |
| `--ik-lcd-0` to `--ik-lcd-3` | the four LCD shades, darkest to lightest |
| `--ik-btn`, `--ik-btn-dark` | A and B buttons |

Slots: the `__page` articles (add or remove as many as you like), brand text, bezel labels. Four LCD tints live in the `[data-ik-palette]` rules.

## Behaviour
Buttons call one small handler: pages swap with the `hidden` attribute, up and down scroll the screen by about half its height, Select cycles the tint and remembers it in `localStorage` under `ik:handheld-console-frame:palette`. When the screen has focus the arrow keys, Z, X and Enter work too. Reduced motion stops the hint blinking and smooth scrolling.

## Accessibility
Every console button is a real, labelled button with a visible focus ring. The screen is a focusable region, so plain arrow-key scrolling also works. LCD text uses the darkest shade on the lightest, well above 4.5:1 in all four tints.

## Remix ideas
- A translucent grape-purple shell with a see-through back and neon buttons.
- A chunky yellow rugged model with a rubber strap and orange buttons.
- A black-and-silver late-90s model with a tiny stylus slot and a blue LCD.
