# Home-made tools links
A pegboard rack of tool-tag links that open working mini tools: a notepad, a tone-dialling web phone, a webring builder and a projects list.

## What it is
A personal "tool shed" page: a row of quick links to the little utilities you built yourself. Each tag swings on its hook and opens its tool in the workbench below, so the whole thing works on one page.

## Seen on
[xiokka.neocities.org](https://xiokka.neocities.org/): a row of quick links to home-made tools such as a notepad, a web phone, a webring builder widget and small projects. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-home-made-tools-links` - root
- `__head`, `__title`, `__sub` - heading
- `__rack` with `__tag` links (`data-tool`) and `__hook`
- `__bench` holding one `__tool` panel per tool (`data-panel`) and `__empty`
- tool parts: `__pad`, `__phone`, `__screen`, `__keys`/`__key`, `__btn`, `__input`, `__code`, `__projects`

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-bench` | pegboard and workbench |
| `--ik-ink` | text and outlines |
| `--ik-tag`, `--ik-tag-active`, `--ik-hook` | tags and hooks |
| `--ik-screen`, `--ik-key` | phone |
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-swing-time` | tag swing |

Add a tool by adding a tag with `data-tool="x"` and a panel with `data-panel="x"`.

## Behaviour
Tags open one panel at a time. The notepad saves to `localStorage` (`ik:home-made-tools-links:note`). The phone plays two-tone keypad sounds and a ringing tone, only after you press a key. The webring builder turns a comma list into a prev/next bar and shows the markup.

## Accessibility
Real links, buttons, labels and a textarea; the current tag uses `aria-current`; screens are live regions.

## Remix ideas
- A glossy desktop-gadgets sidebar with the same four tools.
- A lab-notebook version where each tool is a pasted-in page.
- A tiny arcade cabinet with the tools as game carts.
