# Glitch folder 404
A not-found page styled as a glitching file window, with a big split-colour 404, clear exits and a folder of drawn face pages to browse.

## What it is
A custom 404 that treats the missing page as a corrupted file. It says plainly what happened, offers two exits, and lets a lost visitor browse a folder of little faces while they decide where to go.

## Seen on
[fauux.neocities.org](https://fauux.neocities.org/): a glitch-themed folder with a custom not-found page and face pages. Ours is an original rebuild of the idea, with our own faces and wording.

## Anatomy
- `.ik-glitch-folder-404` - root window
- `__bar` (`__path`, `__tab`) - title bar
- `__hero` - `__code` (the 404, with `data-text` for the colour splits), `__msg`, `__sub`, `__exits` with `__go`
- `__folder` - `__files` / `__file` list (`--bad` for the corrupt one) and `__preview` with `__face` SVG (`__eyes`, `__mouth`, `__ghost`, `__tear`) and `__cap`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-panel` | window and folder |
| `--ik-ink`, `--ik-muted` | text |
| `--ik-pink`, `--ik-cyan` | glitch channels, links |
| `--ik-line` | bars and borders |
| `--ik-font` | font |
| `--ik-glitch-time` | glitch cycle (0.8s to 3s) |

Slots: path, messages, links, and the `FACES` array (eyes, mouth, caption).

## Behaviour
Clicking or arrowing through the files redraws the face and caption. The 404's coloured halves jump in stepped keyframes; the face has a drifting outline and a tearing bar. Nothing is stored. Reduced motion stops all glitching.

## Accessibility
Exits are plain links; the file list is a keyboard listbox; the caption is polite; the glitch layers are pseudo-elements, so the 404 text is read once; contrast is high.

## Remix ideas
- A pastel "system error" dialog with bubble faces for a cute 404.
- Green-on-black BIOS crash screen with a memory dump of links.
- A torn-paper zine page with taped-on faces.
