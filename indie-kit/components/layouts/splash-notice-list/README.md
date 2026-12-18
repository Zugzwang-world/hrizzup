# Splash: notice list
A very blue entrance page: bobbing title, a lower-case list of honest warnings, and two "i'm ready" links.

## What it is
A gate page that tells visitors what they are in for before they go in. The tone is casual and a little self-mocking; the notices are plain list items, and the two links at the bottom each lead somewhere different.

## Seen on
- [14-4ml.net](https://14-4ml.net/): an entrance with a title image and a bulleted list of notices. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-notice-list` - root card with the tokens
- `__banner`, `__kicker`, `__title`, `__tag` - the title block; each title word is a bobbing span
- `__notices`, `__lead`, `__list` - the lead-in sentence and the notices
- `__ways`, `__way` - the two entry links
- `__fine` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-panel` | card and banner colours |
| `--ik-text`, `--ik-accent`, `--ik-hot` | text, title/bullets, lead-in and hover |
| `--ik-border` | frame colour |
| `--ik-font`, `--ik-title-font` | body and title fonts |
| `--ik-wave-time` | title bob speed |

Slots: the site name and tagline, the lead-in sentence, each notice, the two link texts.

## Behaviour
No script. The title words bob with a staggered CSS animation; reduced motion stops it.

## Accessibility
Headings and a list in reading order; the title carries an `aria-label` so the letters are read once. Links have a visible dashed focus ring. Colours pass 4.5:1.

## Remix ideas
- Hot-pink and black with a skull bullet for a gothic gate.
- Paper-and-pencil version with hand-ruled bullets.
- Add a third link for people who want the text-only version.
