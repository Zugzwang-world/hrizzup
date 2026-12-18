# Button builder workbench
A working toolbench: make an 88x31 button, gather buttons into a scrolling button box, and write a blogbox, each with copyable HTML.

## What it is
Three tiny tools in one tabbed panel. Tool 1 designs a button (text, colours, pattern, border) and shows it at actual size and three times bigger, with a contrast check. Tool 2 collects your saved buttons into a scrolling box with a chosen number of columns. Tool 3 turns a few lines of diary into a scrolling blogbox. Each writes self-contained HTML you can paste into a page.

## Seen on
- [erikhoudini.com](https://erikhoudini.com/): linked tools for building 88x31 button boxes, a button iframe and a blogbox. Ours is an original rebuild of the idea as one working workbench.

## Anatomy
- `.ik-button-builder-workbench` - root; `__tabs` / `__tab` / `__panel`
- `__form` - controls; `__stage` - dark preview screen with `__small`, `__big`, `__contrast`
- `__box`, `__boxtitle`, `__boxgrid` - the button box preview
- `__blog`, `__blogtitle`, `__blogbody` - the blogbox preview
- `__code`, `__codelabel`, `__btn` - exported code and buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-edge` | panel colours and frame |
| `--ik-tab` | tab and button faces |
| `--ik-accent` | focus ring |
| `--ik-screen`, `--ik-screen-ink` | the preview screen |

Slots: form defaults in the HTML, the starter shelf in script.js, the sample blogbox lines.

## Behaviour
One function (`buttonCss`) writes the button's CSS, so the preview and the exported code always match. "Add to my shelf" keeps the button in `localStorage` (`ik:button-builder-workbench`). Copy selects the code and copies it where the browser allows. Exports use inline styles and `href="#"`; change the links before using them.

## Accessibility
Tabs follow the arrow-key pattern. Every control has a visible label. The contrast readout is a status message and warns below 4.5 to 1. Preview boxes that scroll are focusable. No motion.

## Remix ideas
- A pixel-art editor tab where you paint a 88x31 grid and export it as CSS.
- A cardboard-and-stickers look for a craft site.
- Add a fourth tool: a webring badge maker.
