# Secret code easter egg
Type the old up-up-down-down code (or tap it on the on-screen pad) to unlock a pixel-art surprise.

## What it is
A fan-page easter egg: the page quietly listens for a secret sequence of keys. A row of ten dots fills as you get it right; finish it and a "secret level unlocked" card pops up with a bobbing pixel king slime, and the page keeps a little wink (a rainbow border, a small slime peeking in the corner, a "secret found" note) next time you visit. The sprite is drawn by the script from a text grid, so there are no image files.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [underwhite.neocities.org](https://underwhite.neocities.org/home) - Link to a Konami-code embed.

## Anatomy
- `.ik-konami-code-secret` - root: the page; `data-ik-code` holds the key sequence, space-separated
- `--unlocked` - modifier added once the secret has been found
- `__head`, `__title`, `__tag`, `__nav`, `__link` - demo header
- `__cols`, `__shelf`, `__cart`, `__label`, `__notes`, `__hint`, `__found` - demo content
- `__pad`, `__dpad`, `__key`, `__round`, `__meter`, `__dots`, `__dot` - on-screen controller and progress dots (the `data-ik-key` buttons feed the same code)
- `__overlay`, `__card`, `__ribbon`, `__hero`, `__big`, `__msg`, `__close` - the reward card
- `__peek` - the small slime that stays after unlocking; `data-ik-sprite` boxes receive the pixel art

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | text fonts |
| `--ik-bg`, `--ik-ink` | page and text colours |
| `--ik-red`, `--ik-gold` | header and highlight colours |
| `--ik-plastic`, `--ik-plastic-dark` | controller and cartridge plastic |
| `--ik-slime`, `--ik-slime-dark` | slime colours (the palette is also in the script) |

Slots: all page text, `data-ik-code` (any sequence of `KeyboardEvent.key` names), the reward card text, and the sprite grid and palette in `script.js`.

## Behaviour
A keydown listener on the document compares each key to the next one in the sequence; a wrong key resets (or restarts at 1 when it matches the first key). Arrow keys are never blocked, so the page still scrolls. The on-screen buttons send the same keys. On success the card opens with focus on "keep playing"; Esc, the button, or a click outside closes it and returns focus. The discovery is remembered in `localStorage` (`ik:konami-code-secret`). Reduced motion stops the pop-in and the bobbing.

## Accessibility
Keyboard and touch both work. The card is a modal `role="dialog"` with a labelled heading, focus moves into it and back out, and Escape closes it. Typing in text fields never counts toward the code. The progress dots are decorative. The bobbing is slow and stops with reduced motion; nothing flashes.

## Remix ideas
- A haunted-house page where a whispered word (typed anywhere) makes ghosts drift across the screen.
- A pastel page where the code is "m e o w" and a cat parade walks along the footer.
- A band fan site where a secret chord, entered on a drawn keyboard, reveals unreleased lyrics.
