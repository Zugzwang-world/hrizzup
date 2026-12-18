# Plant growth
A potted plant on a windowsill that grows a little every real day, droops when you forget to water it, and blooms at about seven weeks.

## What it is
An SVG plant redrawn from its age in days: seed, sprout, seedling, leafy plant, bud, flower. The right-hand card shows the age, a stage line, a grumpy-or-happy quote from the plant, a water button, a replant button, a "peek into the future" slider and a checklist of growth stages.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-plant-growth` - root; `data-ik-name` (the plant's name) and `data-ik-start-age` (how old it already is on a visitor's first visit)
- `__window` with `__sun`, `__svg` (the plant) and `__sill`
- Drawn parts: `__stem`, `__leaf`, `__bud`, `__petal`, `__eye`, `__pot`, `__rim`, `__soil`, `__seed`, `__drop`, wrapped in `__sway`
- `__panel`, `__title`, `__age` (`__days`), `__stage`, `__mood`
- `__actions` with `__water` and `__replant`; `__peek` with `__range`; `__log` stage checklist
- modifier `--thirsty` on the root when it needs water

## Customise
| Token | Controls |
|---|---|
| `--ik-sky`, `--ik-sky-low` | window sky |
| `--ik-frame`, `--ik-frame-edge`, `--ik-sill` | window frame and sill |
| `--ik-leaf`, `--ik-leaf-dark`, `--ik-stem` | greens |
| `--ik-pot`, `--ik-pot-dark`, `--ik-soil` | pot and soil |
| `--ik-petal`, `--ik-center` | flower |
| `--ik-ink`, `--ik-card`, `--ik-accent` | text, card and highlight |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-grow-time` | growth transition |

Slots: the plant's name, starting age, the stage names and quotes in `script.js`.

## Behaviour
The first visit stores a planting day (today minus the start age) and a last-watered day in `localStorage` under `ik:plant-growth`. Age is simply days since planting, so it grows without the visitor doing anything. If it has gone more than three days without water, the plant droops and its leaves fade. "water" resets the thirst, "replant" starts again from a seed, and the slider previews up to 45 days ahead without changing anything. Reduced motion stops the sway and the raindrops.

## Accessibility
The picture has a text alternative; all information (age, stage, thirst) is also written in text. Controls are real buttons and a labelled slider. The stage line is a polite status. Droop is shown by shape as well as colour.

## Remix ideas
- A pixel-art cactus that only needs water once a month.
- A bonsai that grows a ring on its trunk each year.
- A shared garden where each friend's plant sits in its own pot.
