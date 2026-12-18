# Scrolling tab title
Browser tab title that crawls like a ticker, with an on/off switch, shown in a mock browser window.

## What it is
The old trick of rotating `document.title` one character at a time so the tab text scrolls. This version adds the courtesy most sites forgot: a visible switch to turn it off. A fake browser tab mirrors the title so you can see it even in a screenshot.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [overthesea.neocities.org](https://overthesea.neocities.org/) - Poetic page title used as the tab name.

## Anatomy
- `.ik-scrolling-tab-title` - root; holds tokens and the `data-ik-*` settings
- `__window`, `__titlebar`, `__tabs`, `__tab`, `__urlbar` - the decorative mock browser (remove for real use)
- `[data-ik-mirror]` - the mock tab text that copies the real title
- `__page` - the demo page content
- `__toggle` - the on/off button (`__lamp`, `__togglelabel` inside)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-face`, `--ik-light`, `--ik-dark` | window face and bevel edges |
| `--ik-title-from`, `--ik-title-to` | title bar gradient |
| `--ik-page-bg`, `--ik-ink` | page paper and text |
| `--ik-accent` | heading and favicon |
| `--ik-scroll-time` | pulse of the lamp |

Slots: `data-ik-text` (what scrolls), `data-ik-speed` (milliseconds per step, minimum 120), `data-ik-plain` (title when off; defaults to the page's own title) and the page content.

## Behaviour
A `setInterval` rotates the text one character at a time into `document.title` and the mock tab. The switch stops it and restores the plain title. The choice is saved in `localStorage` under `ik:scrolling-tab-title`. Visitors who prefer reduced motion start with it off.

## Accessibility
The switch is a real button with `aria-pressed`. Moving titles can be annoying, so the off switch is always on the page. The mock browser is `aria-hidden`. No flashing: the lamp pulses slowly.

## Remix ideas
- A pastel "now playing" ticker that scrolls a song name instead of a page name.
- Green phosphor terminal chrome instead of the grey window.
- Swap the characters for a marquee of tiny emoji with a pause-on-hover tab.
