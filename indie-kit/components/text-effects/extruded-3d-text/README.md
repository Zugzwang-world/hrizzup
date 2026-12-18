# Extruded 3D text
Chunky block letters pushed into the page by fourteen stacked shadows, with sliders for the light angle and depth.

## What it is
The old school-gym-banner look: a face colour, an outline, then a long two-tone extrusion that gets darker with depth and ends in a soft cast shadow. Two range sliders turn the whole block around live.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-extruded-3d-text` - root, tokens, `data-ik-angle`, `data-ik-depth`
- `__small`, `__line` - plain text
- `__title` - the extruded headline
- `__bill`, `__title--mini` - a row of smaller extruded words that follow the same light and depth
- `__panel`, `__field`, `__range` - the slider panel (`data-ik-angle-input`, `data-ik-depth-input`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | headline and body fonts |
| `--ik-panel`, `--ik-ink` | card and text colours |
| `--ik-face` | letter face colour |
| `--ik-ext-a`, `--ik-ext-b` | near and far extrusion colours |
| `--ik-outline` | outline and frame colour |
| `--ik-dx`, `--ik-dy` | extrusion direction (the script sets them) |
| `--ik-size` | headline size |

Slots: headline, small line, body line, `data-ik-angle` (degrees), `data-ik-depth` (0.2 to 1.2).

## Behaviour
The script converts angle and depth to `--ik-dx` and `--ik-dy`; all fourteen shadow layers multiply those. With no script the headline uses the default 45 degree direction from the CSS. Nothing is stored.

## Accessibility
Real text; sliders are native range inputs with labels and focus rings. No motion except a 0.15s shadow shift, removed under reduced motion. Dark ink on the face-coloured text keeps contrast through the outline.

## Remix ideas
- A pink and purple bubble extrusion for a kawaii party invite.
- A single-colour pixel extrusion in green for an arcade high score.
- Pull the light angle to 270 for a "carved into stone" inscription.
