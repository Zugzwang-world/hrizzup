# Select jump menu
A "Go to..." drop-down with grouped pages and a GO button, in a glossy aqua panel.

## What it is
The tiny-footprint navigation of old personal sites: one `<select>` listing every page and a button to go. The demo panel also shows a little screen announcing where you landed, since demo links go nowhere.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [jamesland.org](https://jamesland.org/) - Language switcher links for several languages.

## Anatomy
- `.ik-select-jump-menu` - root `<form>`; `data-ik-auto="true"` makes it jump on change
- `__gloss` - the glossy panel
- `__title`, `__hint` - heading and tagline
- `__row` - label, `__select` and `__go` button
- `__screen` - live status area with `__where` and `__blurb`
- Demo page only (outside the component): a `jelly.zone` header with a hit counter, an inline SVG teleporter pad under the panel, and three sticker badges.

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-panel-top`, `--ik-panel-bottom` | panel gradient |
| `--ik-edge` | borders |
| `--ik-title`, `--ik-text` | heading and body colour |
| `--ik-go-top`, `--ik-go-bottom`, `--ik-go-text` | the GO button |
| `--ik-screen-bg`, `--ik-screen-text` | the status screen |
| `--ik-focus` | focus outline |

Slots: option labels and values (use real URLs), `data-blurb` text on each option, the heading.

## Behaviour
On submit the script reads the chosen option and updates the screen. On a real site replace that with `window.location.href = opt.value`. Without script, point the form `action` at a server page. Nothing is stored. Reduced motion skips the pop-in.

## Accessibility
A real label tied to a native `<select>` with `<optgroup>`s, and a real button; the result is announced through a polite live region. Auto-jump on change is off by default because it surprises keyboard users.

## Remix ideas
- Terminal prompt: `cd /pages/` with a dashed select.
- Pastel kawaii select with a star on the GO button.
- A beveled grey win9x-look combo box.
