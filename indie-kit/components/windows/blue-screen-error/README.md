# Blue screen 404
A full-screen fatal-error page in white monospace on deep blue, used as a "page not found" screen.

## What it is
The most famous error screen of the grey-desktop era, repurposed as a 404. A grey tag, a fake exception code, a stop line with silly hex words, a list of possible causes and a memory dump that counts up to 100%. Pressing the restart key starts the dump again.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-blue-screen-error` - root, a full-bleed blue page; holds tokens and `data-ik-speed`
- `__title` and `__tag` - the grey label at the top
- `__p` - explanation paragraphs; `__key` is an inline link or button styled as a key name
- `__tech` - the preformatted stop code and causes
- `__dump` with `[data-ik-dump]` - the progress line the script rewrites
- `__prompt` and `__cursor` - the fake command prompt with a slow blinking underscore

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | screen colour |
| `--ik-ink` | text colour |
| `--ik-tag-bg`, `--ik-tag-ink` | the grey label |
| `--ik-font` | monospace stack |
| `--ik-size` | base text size |
| `--ik-cursor-speed` | one blink cycle |

Slots: all the copy, the home link target (`href`), and `data-ik-speed` (milliseconds per dump step).

## Behaviour
On load the script counts the dump from 0 to 100% in random small steps, then writes a closing line. The Ctrl+Alt+Del button restarts the count. Pressing Enter anywhere follows the home link. The count pauses while the tab is hidden. Nothing is stored. With reduced motion the dump shows complete at once and the cursor stops blinking.

## Accessibility
Real links and buttons with visible focus; text is pale on blue at high contrast. The decorative cursor is hidden from screen readers and the progress line is not announced on every step. The blink is slow (about once a second).

## Remix ideas
- A green-on-black terminal "kernel panic" for a hacker-zine site.
- A pastel pink "oopsie" screen with a sad kaomoji and a heart for the restart key.
- A parchment "the map ends here" 404 with a ship's log in the dump line.
