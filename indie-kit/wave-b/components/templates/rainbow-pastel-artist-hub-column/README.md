# Rainbow pastel artist hub (home page)
Cheerful one-column home page for an artist: rainbow ribbon header, welcome with avatar, hub notes, sticker links, why-a-homepage, status box.

## What it is
A complete starter home page for someone who draws, animates or makes characters and wants one friendly front door for all of it. Everything stacks in a single centred column of paper cards on a pastel gingham: a rainbow-ribbon header, a hello from a hand-drawn frog avatar, a short "what lives here", three sticker buttons, a wave-back sign-off, a little case for owning a homepage, a tutorials callout, an under-construction status box and a best-viewed note. The demo belongs to Juno, an invented illustrator who learned HTML "out of spite".

## Seen on
- [slushiecafe.neocities.org](https://slushiecafe.neocities.org): the structure and mood, an upbeat artist's welcome and hub statement followed by invitations to the art, the characters and the guestbook, a why-keep-a-site section, a tutorials pointer, an under-construction status box and a best-viewed note. All text, art and colours here are our own.

## Anatomy
Root `.ik-rainbow-pastel-artist-hub-column` is the page shell. Sections in order, each with the kit pattern it stands for:

| Section | Class | Kit pattern |
|---|---|---|
| Header: rainbow ribbon, site name, tagline | `__header` (`__stripe`, `__sitename`, `__tagline`) | (page header) |
| Welcome: avatar and intro | `__welcome` (`__avatar`, `__hello`, `__title`) | about-me-card |
| What lives here | `__hub` (`__shelf`) | site-hub-intro |
| Sticker links to art, characters, guestbook | `__actions` (`__sticker`, `__sticker--pink/--mint/--sky`) | art-gallery-wall, character-oc-sheet, guestbook-classic |
| Sign-off with wave button | `__signoff` (`__wave`, `__wavecount`, `__wavenum`) | guestbook-classic |
| Why have a homepage | `__why` | faq-block |
| Tutorials callout | `__resources` (`__more`) | resources-link-callout |
| Under-construction status | `__status` (`__tape`, `__badge`, `__todo`, `__progress`, `__percent`) | under-construction-banner |
| Best-viewed note and credit | `__viewing` (`__small`) | badge-best-viewed |

Section headings share `__heading`. Each section's markup stands alone, so any one can be removed or moved.

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | body text font |
| `--ik-heading-font` | site name, headings and sticker buttons |
| `--ik-ink` | text, outlines and hard shadows |
| `--ik-paper` | card background |
| `--ik-shell-bg` | page shell background and shelf chips |
| `--ik-border` | every outline and offset shadow |
| `--ik-rainbow` | header ribbon and best-viewed frame gradient |
| `--ik-pink` | first sticker, dot pattern, construction tape |
| `--ik-mint` | second sticker, resources box, waved state |
| `--ik-sky` | third sticker, avatar circle, ruled lines |
| `--ik-hazard` | wave button, status badge, construction tape |
| `--ik-radius` | corner rounding of cards and buttons |
| `--ik-wiggle-time` | sticker hover wiggle speed |

Content slots: site name and tagline; avatar SVG, welcome heading and intro; hub paragraph and shelf chips; the three sticker links; the thank-you line and starting wave count (`data-ik-wave-start` on the root); the why paragraphs; the tutorials callout; the status note and to-do items (`data-ik-done="true"` or `"false"` on each); the best-viewed note and credit line.

## Behaviour
- **Wave back:** the button toggles one wave from this visitor and adds it to the starting count. It is remembered in `localStorage` under `ik:rainbow-pastel-artist-hub-column:<id or index>`; if storage is blocked it still works for the visit.
- **Progress:** the script counts the to-do items marked `data-ik-done="true"` and writes the percentage into the status box, so you only edit the list.
- **Motion:** the construction tape scrolls slowly and the sticker buttons wiggle once on hover or focus. With reduced motion both stop; nothing else moves.

## Accessibility
Stickers and the tutorials link are real links; the wave is a real `<button>` with `aria-pressed`, and the count sits in a polite live region. Focus shows as a dashed outline. Decorative emoji and the ribbon and tape are hidden from screen readers; the avatar has a text label. Body text is dark plum on light pastels, well above 4.5:1. The page collapses to one column at 320px with no sideways scrolling.

## Remix ideas
- "Make it a midnight version: navy shell, neon rainbow ribbon, white text and glow-in-the-dark stickers."
- "Turn it into a bakery-themed hub: cream and strawberry tokens, the ribbon as icing drips, sticker buttons shaped like price tags."
- "Swap the frog for a pixel-art cat avatar and change the wave button into a 'pet the cat' counter."
