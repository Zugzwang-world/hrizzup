# Neon palm banner column
A one-column nostalgic home page: neon palm sign, drifting purple-teal backdrop, beam diagram viewer and an archived old-site window.

## What it is
A starter home page for a small, warm, 90s-Miami-flavoured personal site. A palm tree in an oval wrapped in twinkling lights sits over flashing neon lettering; below it come prose, an animated diagram you can pause and step, a "retrospective" window and a contact line.

## Seen on
[divergentrays.com](https://divergentrays.com): borrows the single centred column, the neon palm-tree welcome sign with lights, the purple-to-teal backdrop, the animated technical diagram and the archived screenshot of the older site. All content and art here are original.

## Anatomy
1. `__header` - site title and tagline (title and tagline, no kit pattern)
2. `__banner` - the sign: `__sign` SVG palm with `__bulbs`, `__neon` lettering, `__power` switch (`neon-glow-sign`, `fairy-lights-string`, `gradient-shift`)
3. `__intro` - welcome prose
4. `__viewer` - beam diagram with `__controls` play, step and frame counter (`sprite-animation-viewer`)
5. `__retro` - old-site screenshot in a bevelled window (`browser-window-retro`)
6. `__contact` - contact line
7. `__footer` - last-updated line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-2` | backdrop gradient colours |
| `--ik-surface`, `--ik-ink` | panel surface and text |
| `--ik-accent`, `--ik-border` | pink and teal accents |
| `--ik-neon-blue`, `--ik-neon-green`, `--ik-neon-red`, `--ik-neon-warm` | lettering colours |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-shift` | backdrop drift time (8s to 30s) |

Slots: site name, tagline, sign word, prose, the figure's captions, the archive window text, contact address. `data-ik-frames` sets the number of animation frames.

## Behaviour
The script steps the beam diagram through its frames (autoplay every 0.6s, paused when the tab is hidden), and the Sign button switches the lights off and on. Nothing is stored. With reduced motion the backdrop, lettering, bulbs and dashes stand still and the diagram does not autoplay.

## Accessibility
The sign is an image with a label; lettering flickers softly, well under three times a second; buttons are real buttons with visible focus. Body text is light on deep purple.

## Remix ideas
- Swap the palm for a pine tree and the colours for midnight blue and gold for a winter cabin page.
- Replace the beam diagram with a pixel sprite of your pet walking.
- Turn the retrospective window into a timeline of three earlier versions of your site.
