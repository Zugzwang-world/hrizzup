# Hello, I am (word run)
A tilted 'hello my name is' sticker over a long run of self-describing words in a cyber palette, with a button that shuffles them.

## What it is
The about-me shortcut: instead of paragraphs, a name-tag sticker and then a long breathless run of words and little phrases that say who you are. Every few words pick up a different colour, font or size by their position, so pressing **shuffle me** reorders the run and restyles it at the same time.

## Seen on
- [controlcoreangel.neocities.org](https://controlcoreangel.neocities.org): a "hi, my name is / I am..." block followed by a long run of self-describing words in the middle of the home page. Ours is an original rebuild of the idea, with our own code, art and words.

## Anatomy
- `.ik-hello-i-am-word-run` - root panel, holds the tokens
- `__tag` - the tilted name sticker, with `__hello` (HELLO / my name is) and `__name` (the write-in strip)
- `__lead` - the "and i am..." line
- `__words` - the list; each `li` is one word or phrase, separated by `--ik-sep`
- `__bar` - holds the `__shuffle` button and the `__note` line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono`, `--ik-display-font` | fonts of the words, the lead/button/note, and HELLO |
| `--ik-bg`, `--ik-frame`, `--ik-text` | panel, double border and main text |
| `--ik-accent`, `--ik-accent-2` | pink and green word colours, outline, shadows, focus |
| `--ik-tag-bg`, `--ik-tag-text` | the sticker and its HELLO |
| `--ik-name-bg`, `--ik-name-color` | the write-in strip and the name |
| `--ik-sep` | separator character (a string, like `"\2726"`) |
| `--ik-word-size` | size of the word run |

Slots: the name, the lead line, the `li` words (any number), the note line.

## Behaviour
The script shuffles the list items in place (Fisher-Yates) when the button is pressed and writes a short joke into the note line. Styling is by `nth-child`, so the words change look as they move. Nothing is stored. The only motion is the button's small press nudge, which reduced motion removes.

## Accessibility
The words are a plain `ul`, read in order. The shuffle is a real `button` with a visible focus ring; the note line is `aria-live="polite"`, so each shuffle is announced once. All text passes 4.5:1 on its background.

## Remix ideas
- "Make it a pastel kawaii sticker sheet: each word on its own rounded label with a tiny heart separator."
- "Turn it into a green-on-black terminal: the words typed out after a `whoami` prompt."
- "Zine style: words cut from different magazines, black and white, slightly rotated."
