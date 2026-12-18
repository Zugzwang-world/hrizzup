# Theme page card grid
A change-theme link opens a two-column grid of cards for skins, bullet icons, layouts and CSS snippets, each one really restyling the little site.

## What it is
A mini personal site with a "change theme" link in the header. The link opens a theme page whose four link cards sit in a two-column grid. Each card opens a small chooser: four skins (paper, midnight, bubblegum, terminal), menu bullets, a sidebar layout and two CSS snippets whose code is shown. Choices apply immediately and are remembered.

## Seen on
- [cinni.net](https://cinni.net/) - a change-theme link and a theme page of skins, desktop icons, layouts and CSS snippets as two-column link cards. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-theme-page-card-grid` - root; `data-ik-skin`, `data-ik-icons`, `data-ik-layout`, `data-ik-snippet` hold the choices
- `__top`, `__change` - header and the change-theme link
- `__site` - the sample home view (`__nav`, `__main`, `__side`), with an updates list (`__updates`, `__date`) and a visitor stamp (`__stamp`) so every skin has dates, boxes and small print to dress
- `__themes`, `__cards`, `__card` - the theme page and its grid
- `__drawer`, `__opts` - the chooser opened by a card
- `__code` - the snippet text

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-border` | accents and borders |
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-radius` | corner rounding |

Slots: add a skin by writing one more `[data-ik-skin="name"]` block of tokens and a button for it.

## Behaviour
Opening swaps the site view for the theme view; options set attributes on the root, which CSS reads. Choices are saved in `localStorage` under `ik:theme-page-card-grid`. There is no animation.

## Accessibility
Real links and buttons, `aria-pressed` on the active option, visible focus, focus returns to the change-theme link on closing. Every skin keeps text above 4.5:1.

## Remix ideas
- Cards that preview each skin as a tiny screenshot.
- Add a "wallpaper" card with tiled backgrounds and a "cursor" card.
- Make it a paper-doll dressing room for the site mascot.
