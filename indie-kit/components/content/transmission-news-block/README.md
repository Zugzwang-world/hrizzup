# Transmission news block
A news feed where each entry is a "::TRANSMISSION::" block: a drawn picture, a dated headline and a body that decodes out of static.
## What it is
News entries dressed as intercepted radio transmissions from an invented space station. Each block has a numbered header with a signal-strength meter, a small SVG scene, a headline, a cycle-and-day date, a priority label and a short text that resolves from scrambled glyphs when the page opens (and on "re-decode"). Filter chips show all, urgent or routine entries.
## Seen on
News entries framed as transmission blocks with an image and a date, as seen on [corru.works](https://corru.works/). This is an original rebuild of the idea with an invented station, our own SVG pictures and code.
## Anatomy
- `.ik-transmission-news-block` - the feed
- `__head`, `__title`, `__filters`, `__chip` - heading and priority filter
- `__entry` (with `data-ik-prio`) - one transmission: `__tag` and `__sig`, `__row`, `__pic`, `__main`, `__headline`, `__date`, `__copy` (`__text` and the decorative `__ghost`), `__decode`
- `__end` - closing line
## Customise
| Token | Controls |
|---|---|
| `--ik-font` | everything |
| `--ik-bg`, `--ik-panel` | page and block backgrounds |
| `--ik-ink`, `--ik-dim` | main and quiet text |
| `--ik-amber` | tags, signal bars and the scramble |
| `--ik-line` | borders |
| `--ik-pic-w` | picture width |
| `--ik-scan` | scanline strength |

Slots: copy the `<article>` block for each entry; swap the SVG for your own picture; set `data-ik-prio`.
## Behaviour
On load the first entry decodes: the visible text is an overlay of scrambled characters that settles into the real words over about a second, while the real paragraph stays in the page for screen readers. The re-decode button replays it. Filter chips hide entries. Under reduced motion nothing scrambles and the header does not pulse.
## Accessibility
The real text is never replaced, the scramble overlay is `aria-hidden`; each picture has a text description; chips use `aria-pressed`. The only repeating motion is a gentle half-opacity pulse, once every 1.6 seconds.
## Remix ideas
- A lighthouse keeper's log in cream paper and ink with watercolour pictures.
- A pirate-radio zine page with photocopy grain and hand-cut headlines.
- A cosy "weather balloon" bulletin with pastel gradients and sticker pictures.
