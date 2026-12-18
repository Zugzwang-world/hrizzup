# About me card
A bubbly profile card with a drawn avatar, quick facts on notebook lines, interest chips and link buttons.

## What it is
The "about me" box every personal page opens with: a picture, a name, a few facts, a short hello and where to go next. This one is a gradient title bar over a cream card with a hard drop-shadow, and the avatar is a Snapshot-style drawing tilted a little.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [emreed.net](https://emreed.net/) - Portrait, short bio paragraph.
- [jadeeverstone.com](https://jadeeverstone.com/) - Greeting from the artist introducing themselves as illustrator and comic maker.
- [koy.fish](https://koy.fish/) - Short bio of the illustrator.
- [linwood.neocities.org](https://linwood.neocities.org/) - Welcome heading with 'what's going on here?' subheading and intro paragraph.
- [meyyebs.neocities.org](https://meyyebs.neocities.org/) - Short intro stating the mood goal and promising silly fonts and pixels later, ending with a two-word tagline separated by slashes.
- [plasticdino.net](https://plasticdino.net/) - Profile with small icon-labelled fields (name, age, pronouns, favourite music) then a bio paragraph.

## Anatomy
- `.ik-about-me-card` - root, holds the tokens
- `__bar` - gradient title bar with `__bar-title` and decorative `__bar-dots`
- `__body` - wrapping flex area
- `__photo` - tilted figure with `__avatar` (inline SVG) and `__caption`
- `__info` - the text column: `__name` with `__tag`, `__tagline`, `__facts` (a definition list), `__blurb`, `__chips`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and heading fonts |
| `--ik-bg`, `--ik-text` | card background and text |
| `--ik-accent`, `--ik-accent-2` | the two accent colours |
| `--ik-border`, `--ik-shadow` | outline and hard drop-shadow |
| `--ik-bar-from`, `--ik-bar-to` | title bar gradient |
| `--ik-chip-bg` | interest chips |

Slots: replace the SVG with an `img`, edit the facts, blurb, chips and links.

## Behaviour
No script. The layout wraps: the photo sits above the text on narrow screens.

## Accessibility
Real headings, a definition list for the facts and a list for the interests. The avatar SVG has `role="img"` and a label. Text contrast is above 4.5:1.

## Remix ideas
- A dark terminal "whoami" card with green text and a blinking prompt.
- A trading-card version with a holographic border and stat numbers.
- A cottagecore pressed-flower card on torn paper with handwriting font.
