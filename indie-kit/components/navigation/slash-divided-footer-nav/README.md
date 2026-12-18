# Slash-divided footer nav
A quiet text navigation for a page footer: five words separated by leaning slashes, with a hand-inked underline on hover.

## What it is
The simplest footer a portfolio can have: Home / Commissions / Characters / Gallery / Support, centred under the page and wrapping when the screen is narrow. The slashes are drawn by CSS between the list items, so the markup stays a plain list.

## Seen on
[ohmi.art](https://ohmi.art/): a slash-separated text nav with Home, Commissions, Characters, Gallery and Support. Ours is an original rebuild of the idea, with our own styling and demo page.

## Anatomy
- `.ik-slash-divided-footer-nav` - root `footer`, holds the tokens
- `__nav` and `__list` - the labelled nav and its list
- `__item` - one entry; its `::before` draws the slash
- `__link` - the link; `aria-current="page"` marks the current one
- `__fine` - optional fine print line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | link typeface and size |
| `--ik-color`, `--ik-muted` | link and fine-print colours |
| `--ik-slash` | separator colour |
| `--ik-accent` | hover underline and focus ring |
| `--ik-rule` | line above the footer |
| `--ik-gap` | space either side of each slash |

Slots: link text and targets, the fine print, `data-ik-current`.

## Behaviour
The script marks the current page and, in the demo only, moves the marker on click. Nothing is stored. Reduced motion makes the underline appear instantly.

## Accessibility
Real list of real links; the separators are CSS content, not read as text. Focus has a visible outline; the current page is italic, bold and underlined (not colour alone).

## Remix ideas
- Pipe characters in a mono font on a black terminal footer.
- Wavy hand-drawn separators in pastel for a kawaii portfolio.
- Stack vertically on phones with a small flower between each link.
