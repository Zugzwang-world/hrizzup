# Marquee (vertical news)
A newspaper-styled box of headlines that scrolls upward forever and stops when you hover or focus it.

## What it is
The "what's new" scroller from a thousand home pages, done in CSS. Two copies of the list sit in a track that slides up by half its height, so the loop is seamless.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [displayman.neocities.org](https://displayman.neocities.org/) - Fresh-news headline list in a scrolling-style block.

## Anatomy
- `.ik-marquee-vertical-news` - root, tokens, paper frame
- `__title`, `__sub` - masthead and dateline
- `__window` - fixed-height focusable viewport
- `__track` - the moving strip
- `__list` - one copy of the headlines (second copy is `aria-hidden`)
- `__foot` - small caption
- `__pin`, `__stamp` - decorative drawing pin and rotated "Late edition" stamp (purely visual; delete freely)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper` | paper colour |
| `--ik-ink` | text colour |
| `--ik-accent` | masthead and headline colour |
| `--ik-rule` | rules and frame lines |
| `--ik-height` | height of the window |
| `--ik-speed` | time for one loop |
| `--ik-size` | text size |
| `--ik-pin` | drawing-pin colour |

Slots: masthead, dateline, headline items (keep both copies identical), foot line.

## Behaviour
Pure CSS. The track animates `translateY` from 0 to -50%; `:hover` and `:focus-within` pause it. Add enough items to be taller than the window.

## Accessibility
Duplicate list is hidden from assistive tech and its link is skipped by Tab. The window is focusable to pause. Reduced motion stops the animation and turns the window into a normal scrollable box.

## Remix ideas
- A green phosphor "system log" box with timestamps.
- A pastel diary-page scroller with washi-tape corners.
- A gothic parchment with blackletter-style headings and red wax dots.
