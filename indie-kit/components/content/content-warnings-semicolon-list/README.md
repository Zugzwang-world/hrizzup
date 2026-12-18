# Content warnings (semicolon list)
A 'Content Warnings' heading over a semicolon-separated list whose items are blacked-out bars you tap to reveal, each with a short note.

## What it is
A warnings block for a comic, story or art page. The warnings run on as one sentence separated by semicolons, but each is covered by a black bar, so a visitor chooses what to see. A line below explains the one you opened.

## Seen on
- [knifebeetle.neocities.org](https://knifebeetle.neocities.org/): a plain 'Content Warnings' heading followed by a semicolon-separated list. Ours is an original rebuild of the idea, with our own words and layout.

## Anatomy
- `.ik-content-warnings-semicolon-list` - root and tokens
- `__head`, `__title`, `__stamp` - heading row
- `__lead` - intro
- `__list` and `__item` - the bars; the semicolons come from CSS
- `__note` - explanation of the opened item
- `__all` and `__go` - reveal-all toggle and the continue link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-paper` | page colour |
| `--ik-ink` | text and outline |
| `--ik-bar` | bar colour |
| `--ik-accent` | stamp, underline, focus |
| `--ik-reveal-bg` | revealed highlight |
| `--ik-size` | list size |

Slots: heading, intro, list text and each item's `data-note`, link.

## Behaviour
Pressing a bar reveals it and shows its note; pressing again covers it. Reveal all opens every bar. Nothing is stored. Reduced motion removes the fade.

## Accessibility
Real buttons with `aria-pressed`; the explanation is a polite live region. Hidden text is still readable by screen readers, so nobody is surprised unless they look.

## Remix ideas
- A cute pastel version with sticker labels instead of black bars.
- A museum wall label that lists warnings in small caps.
- A cinema-rating card with an age badge and a short summary.
