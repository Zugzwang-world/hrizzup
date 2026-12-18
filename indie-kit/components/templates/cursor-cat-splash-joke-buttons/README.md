# Cursor cat splash with joke buttons
A one-column old-web splash page with a pointer-chasing cat, an enter banner, a mood badge and a row of joke badges.

## What it is
A starter home page for a tiny, weird personal site. Everything is invented: the Mothball Parlour, its owner Pim, and the cat.

## Seen on
[corruptedunicorn.neocities.org](https://corruptedunicorn.neocities.org): borrows the single-column splash layout, the cursor pet, the mood badge and the badge row with hover jokes. Original rebuild; no text or art copied.

## Anatomy
- `__heading` - site title and tagline (kit pattern: cursor-pet-follower, the title is the cat's link)
- `__divider` (three variants) - animated bars (divider-animated)
- `__intro` - welcome lines and the cat switch (splash-enter-page)
- `__enter` / `__banner` - the clickable banner to the real home page (splash-enter-page)
- `__mood` - "the internet is feeling" badge with a picker (status-mood-widget)
- `__buttons` / `__badges` / `__joke` - badge row with hover jokes (site-badges-made-with)
- `__signoff` - closing line under a divider (divider-animated)
- `__cat` - the pointer-chasing pet (cursor-pet-follower)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | title, links, gold trims |
| `--ik-heading-font`, `--ik-body-font` | font stacks |
| `--ik-btn-w` | width of each badge |

Slots: every line of copy, the badge titles (which become the joke line), the mood list (`data-face`, `data-text`).

## Behaviour
The cat eases toward the pointer on each move and naps (a gentle breathing) when it arrives. Hover or focus on a badge prints its `title` joke in the line below. The mood buttons change the badge. A switch hides the cat. Nothing is stored. Reduced motion makes the cat jump directly and stops all looping animation.

## Accessibility
Real buttons and links, visible focus rings, the cat is decorative and `aria-hidden`, the mood and joke lines are polite live regions. Keyboard focus sends the cat to the focused item.

## Remix ideas
- A pixel dog or a paper boat as the follower, on a pastel grid background.
- A dark terminal version where the badges are green phosphor tags.
- Swap the splash for a shrine to a single fruit, with a fruit that follows the pointer.
