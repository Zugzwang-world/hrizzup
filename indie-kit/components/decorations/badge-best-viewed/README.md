# Best viewed in... badges
Six jokey "best viewed in" plaques with CSS icons, one of which reads your real window size and gives a verdict.

## What it is
The old web's polite ultimatum, rebuilt as a set of larger plaques. Each has a drawn icon (an invented navigator logo, a phosphor monitor, an eye, a moon, a chunky monitor, a window), a small line, a big line and fine print. The `--live` plaque measures the visitor's window and comments on it.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bmh.neocities.org](https://bmh.neocities.org/) - Small badges for the old tools used (FrontPage, Paint Shop Pro, Animation Shop, Firefox, Winamp).
- [dokode.moe](https://dokode.moe/) - Technical notice listing autoplay audio, iframes, JavaScript, no ads, min 900px width, Firefox recommended, not for young children.
- [bugkisser.neocities.org](https://bugkisser.neocities.org/) - Mobile-unfriendly and resolution notice.
- [calzonie.neocities.org](https://calzonie.neocities.org/) - Joke button reading 'best viewed with eyes'.
- [cloudcover.neocities.org](https://cloudcover.neocities.org/) - Note on the design resolution (1920x1080) and recommending landscape view.
- [displayman.neocities.org](https://displayman.neocities.org/) - Best-viewed-in banners for two old browsers with a resolution note.

## Anatomy
- `.ik-badge-best-viewed` - root, one per plaque; variants `--browser`, `--res`, `--eyes`, `--night`, `--crt`, `--live`
- `__icon` - the drawn picture
- `__small`, `__big`, `__fine` - the three lines
- live only: `__size` (the "w x h" text) and `__verdict`

## Customise
| Token | Controls |
|---|---|
| `--ik-face`, `--ik-face2` | face gradient |
| `--ik-ink`, `--ik-accent` | text and big-line colour |
| `--ik-light`, `--ik-dark` | bevel edges |
| `--ik-font` | lettering |
| `--ik-speed` | spare timing token |

Slots: the three lines, `data-ik-target` (for example `800x600`) on the live plaque, and the variant class.

## Behaviour
The live plaque reads `window.innerWidth` and `innerHeight` on load and on resize (at most once per frame) and writes the numbers and a short verdict. Nothing is stored. Reduced motion stops the orbit, blink and twinkle.

## Accessibility
Everything is real text with high contrast; icons are decorative. The live text is not an `aria-live` region, so resizing does not chatter at screen readers.

## Remix ideas
- Pixel-art plaques in a monochrome palette for a handheld-console fan page.
- Stitched-felt plaques with embroidered text for a craft blog.
- A "best read at" version with a tiny sun that tracks the visitor's local time.
