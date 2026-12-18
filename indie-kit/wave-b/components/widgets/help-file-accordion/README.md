# Help-file accordion
Old help-viewer window whose topics open with buttons, with expand-all, collapse-all and a find box that filters topics.

## What it is
An FAQ dressed as the help file of an old desktop program: a grey window, a small toolbar, and a pale page of topics. Each topic is a bevelled button that opens its answer, and green dotted words act as jump links to more help. Good for a site's FAQ, a how-to corner or notes on your own tiny software.

## Seen on
[crystalsweb.neocities.org](https://crystalsweb.neocities.org) - a help-file styled section with topics that open from buttons; the program, topics and words here are invented.

## Anatomy
- `.ik-help-file-accordion` - root window, holds the tokens
- `__title` - title bar with the help file's name
- `__toolbar` - `__tool` buttons (Expand all, Collapse all) and the `__search` find box with `__input`
- `__page` - the scrolling pale page with `__intro` and `__empty`
- `__topic` - one entry: `__head` holding the `__toggle` button, and its `__panel`
- `__jump` - green jump link inside an answer

## Customise
| Token | Controls |
|---|---|
| `--ik-face`, `--ik-light`, `--ik-dark` | window grey and bevels |
| `--ik-title-bg`, `--ik-title-fg` | title bar and focus ring |
| `--ik-page` | help page colour |
| `--ik-ink` | text |
| `--ik-jump` | jump-link green |
| `--ik-font` | interface font |
| `--ik-speed` | arrow turn speed |

Slots: window title, intro line, topics, jump links, no-match message.

## Behaviour
Each topic button toggles its panel. Expand all and Collapse all act on the visible topics. Typing in Find hides topics that don't contain the word and shows a message when none match. Without JavaScript, mark every panel visible by removing `hidden`.

## Accessibility
Toggles are real buttons inside headings with `aria-expanded` and `aria-controls`; the find box has a visible label; focus shows a dotted ring. With reduced motion the arrow switches without turning. Text is dark on pale yellow, well above 4.5:1.

## Remix ideas
- Make the page pale pink and the title bar lilac for a cute FAQ.
- Use it as a glossary for a fan site, one term per topic.
- Put it inside a desktop-style homepage as the help window.
