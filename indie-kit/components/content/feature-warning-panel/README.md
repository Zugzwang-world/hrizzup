# Feature warning panel
A hazard-taped notice that lists a site's loud features, each with a working switch, plus a few hidden achievements to find.

## What it is
The warning box many personal sites put at the door: a bold heading and a bullet list that honestly says the site has colour-split text, music, moving pictures and hidden badges. Here each bullet is a real switch that changes the panel itself, so visitors can tame it before going in.

## Seen on
[ne0nbandit.art](https://ne0nbandit.art/): A warning box with a heading and a bulleted list of the site's features: chromatic aberration, autoplay music, decorative gifs and hidden achievements. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-feature-warning-panel` - root; modifier classes `--aberration` and `--gifs` are the live switches
- `__tape`, `__sign`, `__title` - hazard tape, triangle sign and the split-colour heading
- `__list`, `__row`, `__label`, `__switch`, `__box` - one feature with its checkbox
- `__eq` - the music meter (visual only, no sound)
- `__hint`, `__secret`, `__toast`, `__count` - the hidden-achievement game
- `__enter`, `__bat`, `__star` - the button and the decorative movers

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | panel background |
| `--ik-ink` | body text |
| `--ik-warn` | warning yellow |
| `--ik-warn-dark` | tape and sign dark colour |
| `--ik-ghost-a` | left colour ghost |
| `--ik-ghost-b` | right colour ghost and focus |
| `--ik-line` | dashed row lines and shadow |
| `--ik-ok` | checked and success green |
| `--ik-display` | heading font |
| `--ik-body` | body font |

Slots: title, lede sentence, feature rows (bold name plus description), hint text, enter button label.

## Behaviour
Switches toggle the colour-split text and the moving decorations by changing modifier classes; the music switch shows a meter only (no audio is played); the achievements switch reveals a hint and a shy badge button. Three achievements are remembered in `localStorage` under `ik:feature-warning-panel`. Reduced motion stops the bats, star and meter.

## Accessibility
Features are native checkboxes with visible focus, the achievement messages are a polite live region, motion stops under reduced motion, and the pink and cyan ghosts are only decoration over high-contrast text.

## Remix ideas
- A calm cottagecore version: cream paper, ribbon tape and a pressed-flower border.
- A terminal version with green text and a blinking cursor beside each feature.
- A film-style content advisory with rating stamps instead of switches.
