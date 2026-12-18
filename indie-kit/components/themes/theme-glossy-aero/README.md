# Theme: glossy aero sky
A glass-panel homepage skin under a bright blue sky, with gloss highlights, glowing sun and drifting bubbles.

## What it is
A bright sky-and-hills skin where every panel is frosted glass with a glossy top highlight. Buttons are two-tone glass pills that glow green on hover and for the current page.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-glossy-aero` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__box` - the shared panel class; `__heading`, `__link`, `__badge`, `__count`, `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box and panel background |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour (buttons, bars, highlights) |
| `--ik-accent-text` | text colour on the accent |
| `--ik-border` | border and bevel colour |
| `--ik-heading-font` | heading font stack |
| `--ik-body-font` | body font stack |
| `--ik-link` | link and nav text colour |
| `--ik-glass-edge` | thin outer edge of glass panels |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. Two glass bubbles drift upward and back with a slow CSS animation, which reduced motion switches off.

## Accessibility
Panels are 74% white glass with dark blue text, comfortably above 4.5:1; the green badge uses white text on dark green. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Make it an evening sky: purple glass on a sunset gradient.
- Add a fish-bowl bubble that follows the status line.
- Swap the green hover glow for orange to get a warm autumn version.
