# Underscore and bang headings
Section titles wrapped in typed punctuation like !!_WORD__WORD_!! with a small heading maker that copies the text.

## What it is
Headings set in capitals with joined words and a frame of typed characters around them, the way a hand-made site labels its news and works pages. Five frames are built in, and a tiny press at the bottom builds your own and copies the plain text.

## Seen on
[corru.works](https://corru.works/): section headings framed in bangs, dots and underscores. Ours is an original rebuild of the idea, with our own words, colours and code.

## Anatomy
- `.ik-underscore-bang-headings` - root and tokens
- `__block` - one heading with its blurb
- `__h` - the heading, `data-frame` names the frame; `__deco` the punctuation, `__w` the words
- `__p` - blurb
- `__lab`, `__field`, `__out`, `__copy`, `__note` - the heading press

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-bg`, `--ik-ink` | panel and body text |
| `--ik-head` | the words |
| `--ik-deco`, `--ik-deco-alt` | the punctuation |
| `--ik-line` | borders |
| `--ik-size` | heading size |
| `--ik-pulse` | punctuation pulse time |

Slots: the words, the `data-frame` value, and the frames list in script.js.

## Behaviour
The headings are plain HTML. The script only powers the press: it rebuilds the preview as you type, keeps letters and digits, and copies the plain text with the clipboard when allowed, otherwise it shows the text to copy by hand. Nothing is stored.

## Accessibility
Decoration is `aria-hidden` and each heading carries an `aria-label` with the words in normal case. Contrast is high. Reduced motion stops the pulse.

## Remix ideas
- Pink bubble-letter frames for a kawaii diary: `<3_MY__DIARY_3>`.
- A stone-carved look with cream on slate and chiselled shadows.
- Auto-number sections like `[01]_ABOUT__ME_[//]` for a portfolio.
