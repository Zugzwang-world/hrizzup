# Teaser shards fragments
Small named shard cards that blur a sneak peek of an unreleased site until poked.

## What it is
A "coming soon" section made of broken-glass shaped cards. Each has a file-like name and a blurred description; opening it reveals the text and counts toward the total.

## Seen on
[detondev.neocities.org](https://detondev.neocities.org/): pieces of an unreleased site shown early as small named fragments before replacing the main site. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-teaser-shards-fragments` root
- `__head` (`__kicker`, `__title`, `__sub`, `__seen`)
- `__grid`, `__cell`, `__shard`, `__name`, `__peek`
- `__foot`

## Customise
| Token | Meaning |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bg` | panel background |
| `--ik-ink`, `--ik-dim` | text |
| `--ik-shard`, `--ik-shard-open`, `--ik-shard-open-ink` | shard states |
| `--ik-glow` | accent |
| `--ik-width` | panel width |

Slots: kicker, title, shards, launch line. Update the "of 6" text if you change the shard count.

## Behaviour
Clicking toggles a shard open or closed and updates the opened count. Nothing is stored. Shards drift gently; reduced motion stops that.

## Accessibility
Buttons carry `aria-expanded`; the text is blurred, not removed; focus ring is inside the shard.

## Remix ideas
- Torn paper scraps in a zine style.
- Pixel-art cartridge slots for an upcoming game site.
- Frosted ice tiles in a winter palette.
