# Skip to menu top link
A "Skip to MENU" link that slides into view when a keyboard user first presses Tab, jumping past a long banner.

## What it is
The accessibility courtesy found on busy hand-made pages: the very first focusable thing is a link that hides until it is focused and then carries you straight to the menu. The demo wraps it in a deliberately noisy old-style front page, with a "Show me" button for people without a keyboard handy.

## Seen on
[dimden.neocities.org](https://dimden.neocities.org/): a "Skip to MENU" link at the top of the page. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-skip-to-menu-top-link` - root
- `__skip` - the link, parked above the frame until it has focus
- `__banner` - the long decorative header it lets you skip (`__glyphs`, `__title`, `__tag`, `__badges`, `__hint`, `__try`)
- `__menu` - the target (`id="ik-skip-menu"`, `tabindex="-1"`) with `__menu-title` and a list of links

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | everything |
| `--ik-bg` | page panel |
| `--ik-text`, `--ik-dim` | main and quiet text |
| `--ik-accent` | shadow, focus ring, current marker |
| `--ik-skip-bg`, `--ik-skip-text` | the skip link when visible |
| `--ik-border` | frame and rules |
| `--ik-slide-time` | how long the link takes to slide in |

Slots: the link text, the banner, the menu items. Keep the link's `href` equal to the menu's `id`; if you use several on a page, give each a unique id.

## Behaviour
Pure HTML and CSS do the work: the link is off-screen until `:focus`. The small script only moves focus to the menu when the link is used (so the next Tab continues from the menu) and powers the demo's "Show me" button. Nothing is stored. With reduced motion the link appears without sliding.

## Accessibility
It is the first tab stop, a real link, with a strong focus outline; the target takes focus so screen readers announce the menu. The link is never `display: none`, so it stays reachable.

## Remix ideas
- A paper tab that unfolds from the top-left corner with a stamped "SKIP".
- Two skip links, "Skip to MENU" and "Skip to CONTENT", sitting side by side.
- A neon sign that flickers on once when focused.
