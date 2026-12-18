# Dreamy cyber minimal link row
A hushed zine landing page: poetic heading, bullet-separated links, ambient sound link, mixtape, neighbours and a closing question.

## What it is
A near-empty, night-blue home page for a small zine or radio. There is almost no chrome: a heading, one row of links, a sound link with no visible player, a drawn cassette with a tracklist, four neighbouring sites and a last line that asks a question.

## Seen on
[lainzine.org](https://lainzine.org): borrows the minimal heading-and-link-row structure, the bare sound link, the mixtape image beside its track links, the short friends list and the closing existential line. All content and art here are original.

## Anatomy
1. `__header` - kicker and poetic title
2. `__nav` - bullet-separated links (`navbar-button-row`)
3. `__ambient` - the `__hum` sound link (`bare-audio-ambient-link`)
4. `__mixtape` - drawn `__tape`, `__tracks` list, `__liner` notes thumbnail (`mixtape-tracklist`)
5. `__friends` - four neighbours (`neighbours-affiliates-list`)
6. `__signoff` - closing line and gloss (`question-sign-off`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panel colours |
| `--ik-ink`, `--ik-accent`, `--ik-glow` | text, link and glow colours |
| `--ik-border` | panel borders |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-drift` | moon breathing time (10s to 40s) |

Slots: title, link names, tracks, neighbours, sign-off lines.

## Behaviour
Pressing the sound link builds a quiet WebAudio drone (three sines through a slow low-pass) and fades it in; pressing again fades it out and closes the audio context. To use a real file, replace the link's script with an `<audio>` element wired to the same link. Nothing is stored. Reduced motion stops the moon, fade-in and reels.

## Accessibility
The sound link announces its pressed state and nothing plays until it is pressed. Links have visible focus; the nav marks the current page; the Japanese line has a plain-English gloss.

## Remix ideas
- Switch to warm paper and ink for a printed-zine feel, keeping the same structure.
- Swap the cassette for a minidisc or a CD-R with felt-tip writing.
- Make the sign-off rotate through a handful of questions.
