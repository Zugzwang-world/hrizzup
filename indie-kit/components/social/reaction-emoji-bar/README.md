# Reaction counters
A row of reaction pills under a post, each with a symbol, a word and a live count; toggle yours or add a new one.

## What it is
Chat-style reactions for a post or a diary entry. Every pill shows how many people reacted; pressing it adds you, pressing again takes you back. The plus button pulls a new reaction out of the drawer. Symbols are plain Unicode so no image files are needed.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-reaction-emoji-bar` - root with tokens
- `__head` (`__avatar`, `__who`, `__when`) and `__text` - the demo post
- `__bar` - the row of buttons
- `__pill` - one reaction; `data-n` holds the count without you; contains `__sym`, `__name`, `__num`
- `__add` - adds another reaction; `__status` - the announcement line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-line` | borders |
| `--ik-pill` | idle pill colour |
| `--ik-pill-on`, `--ik-pill-on-ink` | pill you have pressed |
| `--ik-accent` | the left stripe and hover border |
| `--ik-bump-time` | count bump duration |

Slots: the post text, each pill's symbol, name and `data-n`, and the `EXTRAS` list in `script.js`.

## Behaviour
Pressing a pill adds one to its count and highlights it; pressing again removes it. Your reactions are stored by name in `localStorage` as `ik:reaction-emoji-bar`. The plus button adds up to five extra reactions starting at zero. Reduced motion removes the bump on the number.

## Accessibility
Pills are buttons with `aria-pressed`; symbols are `aria-hidden` and each pill also shows a word; changes are announced in a status region.

## Remix ideas
- A paper-sticker sheet where reactions are peeled and stuck.
- Pixel-art icons with chunky 8-bit counters.
- Round glossy buttons for a 2000s forum signature.
