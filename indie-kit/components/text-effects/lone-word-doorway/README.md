# Lone word doorway
Italic story text whose only link is a single word, a glowing doorway that spreads and lights up on hover and leads to the next page of the story.

## What it is
A page with no menu and no buttons: just a paragraph of italic prose in which one word is a link. Hover it and the letters spread, a warm glow comes up and the underline fills in. Click and the next page replaces the paragraph with a new single link, five pages in a loop.

## Seen on
- [arkmsworld.neocities.org](https://arkmsworld.neocities.org/) - a lone inline word link in italic body copy as the only way forward. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-lone-word-doorway` - root
- `__count` - the small page number
- `__page` - live region holding the current paragraph
- `__text` - the italic paragraph
- `__link` - the one link word
- `__foot` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | typography |
| `--ik-ink`, `--ik-dim` | text colours |
| `--ik-link`, `--ik-link-hover`, `--ik-line` | link colours |
| `--ik-hover-time` | hover speed |

Slots: edit the `PAGES` array in script.js (`[before, word, after]`). For a single static page, delete script.js and keep the first paragraph, changing `href` to a real address.

## Behaviour
Clicking the word renders the next page and moves focus to the new link; the last page's link starts again. Nothing is stored. Reduced motion removes the fade-in and the letter-spacing growth.

## Accessibility
One real link, always keyboard reachable, with focus styles matching hover. New text is announced politely. Colours pass contrast on the dark sky.

## Remix ideas
- A paper-and-ink version where the link word is circled in red pen on hover.
- Replace the word with a tiny drawn door that opens on hover.
- Use it as a site entrance: "enter" is the only link on the front page.
