# Swaying palm header
Small glossy beach scene for the top of a page: a palm tree sways, the sun glows, a cloud drifts and waves roll, all in CSS and inline SVG.

## What it is
The little animated picture that opens a page before the logo: a tiny holiday postcard that sets a sunny mood. Here it is drawn in code instead of an animated GIF, so it stays crisp and recolourable.

## Seen on
- [knoxstation.neocities.org](https://knoxstation.neocities.org): a small animated palm-tree picture sits at the very top of the home page; this is our own drawing and our own take on the idea.

## Anatomy
- `.ik-swaying-palm-header` - root figure, holds the tokens
- `__scene` - the glossy framed sky, announced as one image
- `__sun`, `__cloud` - the glowing sun and the drifting cloud
- `__palm` - inline SVG with `__trunk` and `__fronds` (the fronds sway)
- `__island`, `__waves` - the sand hump and the rolling sea
- `__caption` - the line under the picture

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | caption font |
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-sun` | sun colour and glow |
| `--ik-sea`, `--ik-sea-foam` | sea and wave crests |
| `--ik-sand` | island |
| `--ik-trunk`, `--ik-frond` | the palm |
| `--ik-frame` | white frame |
| `--ik-caption-color` | caption text |
| `--ik-size` | width of the whole picture |
| `--ik-sway-time` | length of one sway |

Slots: the caption text and the scene's `aria-label`.

## Behaviour
No script. CSS keyframes sway the fronds, pulse the sun, drift the cloud and roll the waves. Nothing is stored. With reduced motion every animation stops and the scene stands still.

## Accessibility
The scene is a single `role="img"` with a spoken description; the SVG is `aria-hidden`. No flashing. The caption is dark blue on a pale background.

## Remix ideas
- A night version: navy sky, a moon instead of the sun and twinkling stars.
- A pixel-art take with square fronds and a stepped island for a retro handheld look.
- A wide banner version with three palms and a tiny sailboat crossing the waves.
