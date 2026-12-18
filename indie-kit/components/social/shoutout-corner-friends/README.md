# Shoutout corner
A small taped-paper corner that shouts out friends' sites.

## What it is
A compact sidebar box: a title, five friends, each with a link and a one-line reason to visit. A "Surprise me" button highlights one at random.

## Seen on
[artivadar.neocities.org](https://artivadar.neocities.org/): a small corner of shoutouts to friends with links. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-shoutout-corner-friends` - root aside
- `__fold` - the folded corner
- `__title`, `__intro` - heading and blurb
- `__list`, `__item`, `__link`, `__dot`, `__why` - one friend
- `__pick`, `__out` - random picker and its result

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | paper and text |
| `--ik-accent` | title, underline, shadow |
| `--ik-tape`, `--ik-hover`, `--ik-border` | fold, highlight, outlines |

Slots: title, intro, friend entries.

## Behaviour
Surprise me highlights a random friend, never the same twice in a row, and says who in text. Nothing is stored. Reduced motion stops the star spin on hover.

## Accessibility
Native links and button; result announced via a polite output; focus rings visible.

## Remix ideas
- A pixel bulletin board with pinned cards.
- Gothic parchment with a wax-seal bullet.
- A tiny CRT with channels for each friend.
