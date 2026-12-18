# Follow: RSS and view source
A blueprint-style follow panel with a big RSS subscribe button, four social links and a cheeky "view source?" toggle that reveals the code.
## What it is
The follow corner of a hand-coded site. A chunky orange subscribe button with the radio-wave icon leads, with the feed address and a copy button under it. Four social links sit beside it as bevelled chips. At the bottom, a dashed "view source?" button opens a little green-on-black snippet, because the author is proud of the markup.
## Seen on
Observed on [zumi.neocities.org](https://zumi.neocities.org/): links to an RSS feed and social profiles plus a "view source?" link to the code repository. Ours is an original rebuild of the idea; the snippet and repo name here are invented.
## Anatomy
- `.ik-follow-rss-view-source` - root panel
- `__head`, `__title`, `__sub` - heading block
- `__feed`, `__rss`, `__wave` - the subscribe button and its SVG icon
- `__addr`, `__copy` - feed address and copy button
- `__socials` - four social links
- `__peek`, `__source`, `__status`, `__code` - the "view source?" toggle and its panel
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-bg`, `--ik-ink` | panel paper and ink |
| `--ik-rss`, `--ik-rss-dark` | feed button colours |
| `--ik-chip`, `--ik-chip-edge` | social chip colours |
| `--ik-code-bg`, `--ik-code-text` | source panel |
| `--ik-dash` | dashed guide lines |

Slots: heading, feed address, social names, the snippet and both status sentences.
## Behaviour
Copy puts the feed address on the clipboard where allowed. The source toggle shows or hides the snippet and swaps its own label and the note beside it. Nothing is stored. The radio waves pulse on hover; reduced motion turns that off.
## Accessibility
Real links and buttons, `aria-expanded` and `aria-controls` on the toggle, hidden content truly hidden, visible focus outlines and strong contrast on the paper panel.
## Remix ideas
- A neon sign for a night-owl blog, the feed as a glowing antenna.
- A pastel sticker sheet where each follow link is a die-cut label.
- A terminal where the view-source toggle opens a `cat index.html` output.
