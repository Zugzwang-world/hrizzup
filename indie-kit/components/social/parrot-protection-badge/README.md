# Parrot protection badge
A "protected by a parrot" badge with a rotating fact and an adopt link.

## What it is
A mock security seal for your site, guarded by a painted parrot. A button cycles through four silly facts, and a link invites visitors to get a guard of their own.

## Seen on
[isntreal.neocities.org](https://isntreal.neocities.org/): a "Protected by a PARROT" widget with a fact and a link. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-parrot-protection-badge` - root aside
- `__seal`, `__bird`, `__banner` - striped seal, SVG parrot, banner
- `__fact`, `__label`, `__n`, `__text` - fact panel
- `__next`, `__link` - button and link

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-green`, `--ik-red`, `--ik-gold` | button, banner, stripe |
| `--ik-border` | outlines |

Slots: banner text, the `FACTS` list in `script.js`, link text and target.

## Behaviour
The button shows the next fact and updates the counter. Nothing is stored. The parrot sways gently; reduced motion stops it.

## Accessibility
Labelled SVG, native button and link, polite live region for facts.

## Remix ideas
- A cat-guard version with a loaf silhouette.
- A pixel-art owl badge for a night-mode site.
- A castle gate with a goose sentry.
