# Neon glitch gate
A one-column artist gate that warns you about its effects, music and hidden achievements before you ENTER.

## What it is
A starter entrance page for an illustrator or musician whose site is loud on purpose. It tells visitors up front what will happen (torn text, optional music, blinking GIFs, secret badges) and lets them switch the harshest effect off.

## Seen on
- [ne0nbandit.art](https://ne0nbandit.art) - borrows its structure and mood: a gate with banner, notices, now-playing line, feature-warning box, human-made badge and a closing ENTER link. Ours is an original rebuild.

## Anatomy
1. `__banner` - glitching logo and tagline (`splash-enter-page`)
2. `__notices` - broken-layout and music notices (`notice-warning-boxes`)
3. `__bgm` - play/pause button with an equaliser (`bgm-toggle-corner`) and `__nowplaying` (`now-playing-card`)
4. `__warnings` - the hazard-striped feature list with an aberration switch (`notice-warning-boxes`)
5. `__achievements` - six hidden badges (`achievement-badges`)
6. `__foot` - `__human` badge (`site-badges-made-with`) and `__enter` link (`splash-enter-page`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panel colour |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2`, `--ik-accent-3` | the three neon colours |
| `--ik-border` | quiet borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-shift` | aberration offset (0 to 4px) |

Slots: banner words, notice text, track name, the warning list items, the achievement names.

## Behaviour
Play starts a looping synthesised tune (WebAudio, created on the first click, paused when the tab hides). The switch sets `data-ik-aberration` on the root. Achievements unlock from real actions and are stored in `localStorage` as `ik:neon-glitch-gate-warning-list`. Reduced motion stops the glitch, equaliser and pulse.

## Accessibility
Real controls throughout; the play button uses `aria-pressed`. Nothing flashes faster than the spec allows; the glitch is a brief clip shift a few times a minute. The harshest effect has an off switch.

## Remix ideas
- Recolour to a calm amber-on-brown "old terminal" gate for a writer.
- Replace the logo with a pixel portrait that tears apart on hover.
- Turn the achievements into stamps in a passport.
