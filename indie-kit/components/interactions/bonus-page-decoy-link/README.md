# Bonus page decoy link
A hazard-striped IMPORTANT SPECIAL BONUS link on a cheerful 90s page that, with a straight face, opens a plain text robots file.
## What it is
A hidden-link gag. The page promises a bonus; the bonus is a boring machine file with jokes in the comments. It rewards curiosity with a laugh and works as a template for any "special page" link.
## Seen on
- [eggramen.neocities.org](https://eggramen.neocities.org/): an important special bonus page link that leads to a robots.txt. Ours is an original rebuild of the idea, with its own page and file text.
## Anatomy
- `.ik-bonus-page-decoy-link` - root, `data-ik-view` is `home` or `bonus`
- `__home` - the page: `__title`, `__text`, `__menu`, `__bonus` link with two `__star`s, `__small`
- `__window` - the viewer: `__bar`, `__back`, `__address`, `__file`
## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-paper-light`, `--ik-paper-dark` | the grey bevelled window |
| `--ik-ink` | text and outlines |
| `--ik-title` | heading colour |
| `--ik-bonus-a`, `--ik-bonus-b` | bonus link yellow and star red |
| `--ik-term-bg`, `--ik-term-ink` | plain text file colours |
| `--ik-font`, `--ik-mono` | fonts |

Slots: heading, intro, menu, the bonus label and the file text.
## Behaviour
Clicking the bonus link swaps the page for the text viewer; Back or Escape returns. Focus follows the change. Nothing is stored. The stars blink slowly; reduced motion stops them.
## Accessibility
Native link and button, visible focus outlines, high contrast, no fast flashing.
## Remix ideas
- A glitter-pink "VIP lounge" link that opens a blank page saying you are already in it.
- A terminal-green version whose bonus is a fake sitemap of the site's snacks.
- A zine version where the bonus page is a folded paper note.
