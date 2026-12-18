# Inline NEW! and UPDATED! badges
Small tilted NEW!, UPDATED!, HOT! and BETA badges that sit inline after links and wrap with the sentence.

## What it is
The little stickers webmasters put next to what changed. Each badge is a `<span>` placed straight after its link, in the same line of text, with a hard outline and a drop shadow like a printed label.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [camo93.neocities.org](https://camo93.neocities.org/) - Small red NEW gif badge beside the latest rows of a dated updates table.
- [keysklubhouse.com](https://keysklubhouse.com/index2.html) - Animated NEW GIFs beside many entries.
- [webforests.neocities.org](https://webforests.neocities.org/home) - Small NEW badge gif beside the shrines entry.

## Anatomy
- `.ik-new-updated-badge-inline` - root and tokens
- `__badge` - the shared badge; modifiers `--new`, `--updated`, `--hot`, `--beta`
- `__a` - links; `__list`, `__nav`, `__h` - the site-map lists
- `__para` - the badges inside running text
- `__head`, `__title`, `__sub` - the page header

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-page`, `--ik-ink`, `--ik-link` | paper, text and outline, links |
| `--ik-new-bg`, `--ik-new-fg` | NEW! colours |
| `--ik-updated-bg`, `--ik-updated-fg` | UPDATED! stripes and text |
| `--ik-hot-bg`, `--ik-beta-bg` | HOT! and BETA colours |
| `--ik-bob` | bob speed |

Slots: put `<span class="ik-new-updated-badge-inline__badge ik-new-updated-badge-inline__badge--new">NEW!</span>` after any link or word. Delete it when the page gets old.

## Behaviour
Pure CSS. Each badge bobs two pixels at a different phase so they never move in lockstep. Reduced motion holds them still.

## Accessibility
The badge is text, not an image, so assistive tech reads it with the link. It is not part of the link, so the link's own name stays clean. Colour pairs all clear 4.5:1.

## Remix ideas
- Pixel starburst NEW! badges in a candy palette for a kawaii fan page.
- Rubber-stamp UPDATED! in faded red ink with a rotated border for a zine.
- Neon sign tags that glow on a dark navigation list.
