# Decorated unicode headings
Headings framed on both sides by symbols and kaomoji added with CSS pseudo-elements, on a pastel kawaii card.

## What it is
Five heading frames built from plain characters: stars, hearts, corner brackets, a waving face and a musical rule. The symbols live in `::before` and `::after`, so the HTML stays a normal heading and each frame can be swapped by changing one line of CSS.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-decorated-unicode-headings` - root card and tokens
- `__h` - any heading; modifiers `--stars`, `--hearts`, `--brackets`, `--kaomoji`, `--lines` choose the frame
- `__p`, `__a` - demo paragraphs and links

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-border` | card and its border |
| `--ik-ink` | text |
| `--ik-deco`, `--ik-deco-2` | decoration colours |
| `--ik-twinkle` | twinkle length |

Slots: the heading text, and the escaped characters in each `content` rule (for example `"\2605"` is a star). Keep a trailing or leading space inside the string so the symbol never touches the word.

## Behaviour
Pure CSS. The star frame fades slowly in and out. Reduced motion holds everything still. Nothing is stored.

## Accessibility
Decoration sits in generated content, not in the heading's own text, so the heading reads cleanly in most assistive tech. Contrast of text is high. Characters come from common fonts; if one is missing on a device it just shows a plain box in the frame, not in the text.

## Remix ideas
- Gothic frames of daggers, crescent moons and tiny bats on a black card.
- Cottagecore frames of leaves, mushrooms and wheat on a paper-bag background.
- Y2K frames of chrome stars and `~*~` squiggles with a sparkling gradient.
