# Archived site retrospective window
A retro browser window that shows old snapshots of a personal site from three different years, with year buttons, back and forward, and a page that loads in line by line.

## What it is
The "look how it used to be" corner: a fake 1990s-style browser (made-up name, our own colours) opening archived versions of the owner's first site. Each snapshot is real HTML styled to its era: a starfield home page with a visitor counter, a neon-on-black menu site, and a clean orange weblog. Switching years makes the page draw in top to bottom while a striped progress bar fills.

## Seen on
- [divergentrays.com](https://divergentrays.com/): an archived 1990s screenshot of the old site shown as a retrospective. Ours is an original rebuild of the idea, with an invented site, browser and pages.

## Anatomy
- `.ik-archived-site-retrospective` - root and tokens, `data-ik-load` (load time in ms)
- `__plaque` - the caption card above the window
- `__window`, `__titlebar`, `__menu`, `__toolbar`, `__address`, `__years` - the browser chrome
- `__viewport` with `__page--y1997`, `--y1999`, `--y2002` - the snapshots (each carries `data-ik-year`, `-saved`, `-title`, `-url`)
- `__status` with `__state`, `__meter`, `__saved` - the status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-serif` | chrome font and the 1997 page font |
| `--ik-chrome`, `--ik-chrome-light`, `--ik-chrome-dark` | window face and bevel |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-ink` | title bar gradient and text |
| `--ik-paper`, `--ik-ink` | page paper and default text |
| `--ik-plaque` | caption card colour |
| `--ik-load` | how long a page takes to draw in |

Slots: add a snapshot by adding a `__page` with its data attributes and a matching `__year` button.

## Behaviour
Year buttons, Back, Forward, Reload and Home all work; Back and Forward disable at the ends. Each change updates the address, title, status text and saved date, and replays the draw-in. Nothing is stored. With reduced motion the page simply appears.

## Accessibility
Year choices are buttons with `aria-pressed`, the page area is focusable and scrollable and announces changes politely, the status line is a live region, and the decorative menu and window buttons are hidden from assistive tech. Links inside the snapshots do nothing.

## Remix ideas
- A single Polaroid-framed screenshot with a caption and a "then and now" slider.
- A green-screen terminal browser showing a BBS-era page.
- Add a fourth year in chunky pastel Y2K glass and a "compare" side-by-side mode.
