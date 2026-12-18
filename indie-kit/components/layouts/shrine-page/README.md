# Shrine page
A fan shrine page: banner, welcome, gallery, fast facts, "why I love it" and links, with a candle you can light.

## What it is
A devotional single-page layout for an invented game, drawn as parchment scrolls on a midnight sky. The banner is an inline SVG with a moon and two moths. Scrolls sit on a six-column grid (welcome and gallery wide, facts as a tall side column). The candle button lights a flickering flame and raises a visitor tally.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org/) - List of shrines to fandoms and characters.
- [jeith.com](https://jeith.com/shrines) - Shrine page with logo link, stamp strip of about eleven badges, nav and guestbook.
- [seafare.neocities.org](https://seafare.neocities.org/) - Nine game and fandom shrines listed as a section of the nav, each its own subsite.

## Anatomy
- `.ik-shrine-page` - root and page shell (`data-ik-lit` is the starting tally)
- `__banner` with `__sky`, `__kicker`, `__title`, `__nav`
- `__body` grid of `__scroll` panels: `__intro`, `__gallery`, `__facts`, `__why`, `__links`
- `__candle`, `__light`, `__flame`, `__lit` - the candle control
- `__shots` / `__shot--*` - CSS-drawn gallery pictures with captions
- `__foot`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | serif body and sans labels |
| `--ik-night`, `--ik-night-deep` | sky and page darks |
| `--ik-gold` | trim, nav border, footer |
| `--ik-parchment`, `--ik-parchment-edge` | scroll panels |
| `--ik-ink` | text on parchment |
| `--ik-flame` | flame colour |
| `--ik-flame-time` | speed of the flicker |

Slots: fandom name, intro, gallery captions and scenes, facts list, reflections, link list.

## Behaviour
The candle toggles on and off; the visitor tally goes up or down by one and is remembered in `localStorage` under `ik:shrine-page`. A real shrine would keep the tally on a server. The flame flickers gently; reduced motion keeps it still.

## Accessibility
The candle is a toggle button with `aria-pressed` and a changing label. Dark ink on parchment is above 11:1. Gallery pictures are decorative and carry visible captions. On narrow screens the scrolls stack in one column.

## Remix ideas
- A pastel idol-fan shrine with sparkles, hearts and a "bias" corner.
- A spooky horror-film shrine with a flickering lamp and a black-and-red palette.
- A sports-team shrine with a trophy shelf and match-day countdown.
