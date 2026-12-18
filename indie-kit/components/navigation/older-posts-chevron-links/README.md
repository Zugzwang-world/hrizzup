# Older posts chevron links
Blog feed closed by plain "View Older Posts >>" style links that reveal more entries, in a handheld-screen frame.

## What it is
A game diary shown on a green LCD inside a grey console body. Below the posts sit two text links ending in `>>`: one that reveals older posts and one that points to the game index.

## Seen on
- [miela583.neocities.org](https://miela583.neocities.org/): text links ending in a double arrow, such as "View Older Posts >>" and "View the Game Index >>".

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-older-posts-chevron-links` - root with the tokens and `data-ik-batch`
- `__head` (`__title`, `__sub`) - heading
- `__feed` - posts list (live region); `__post` with `__date`
- `__links` - the link row; `__link`, with `--older` for the one that loads more

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-screen`, `--ik-ink`, `--ik-dark` | screen colours |
| `--ik-body` | console body |
| `--ik-link`, `--ik-link-hover-bg`, `--ik-link-hover-text` | link states |

Slots: posts (add `hidden` to those that start folded away), link texts, `data-ik-batch`. `--ik-chevron-shift` is how far a hovered link nudges right.

## Behaviour
Clicking the older-posts link reveals the next batch of hidden posts. When none remain, the link text changes and it is struck through and marked `aria-disabled`. Nothing is stored. Reduced motion removes the fade.

## Accessibility
Real anchors; new posts are announced politely; the finished state is conveyed in text, not just style.

## Remix ideas
- Render the chevrons as animated pixel arrows that nudge right on hover.
- A newspaper skin where "Older Posts" turns into "Previous Edition".
- A terminal feed with `more >>` prompts.
