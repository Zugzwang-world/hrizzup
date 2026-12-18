# Spoiler reveal text
Hidden inline text that clears when you hover it or press it, in three cover styles, with a reveal-everything button.

## What it is
The "don't read this if you haven't seen the show" trick. Each secret sits in a button: smudged and blurred, covered by a dotted marker block, or hidden under a shimmering glitter strip. Hovering (on devices that hover) peeks; clicking, tapping, Enter or Space keeps it revealed. The demo is a TV recap page in a scrapbook style.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spoiler-reveal-text` - root, holds tokens
- `__spoiler` - the button wrapping a secret; styles `--block` and `--sparkle` (default is blur); its state lives in `aria-expanded`
- `__txt` - the secret text inside it
- `__bar`, `__all`, `__count` - the reveal-everything button and the status line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-accent` | warning and button accent |
| `--ik-cover`, `--ik-cover-dot` | the marker block |
| `--ik-reveal-bg` | highlight behind a revealed secret |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-time` | how fast covers clear |

Slots: the secrets inside `__txt`, the surrounding paragraphs, the warning line.

## Behaviour
Clicking toggles `aria-expanded` on that one button. "reveal everything" opens all, or hides all if they are all open. The status line counts revealed spoilers. While hidden, a secret is `aria-hidden` and its button is named "Spoiler, press to reveal". Nothing is stored. With reduced motion, covers change instantly and the glitter stops moving.

## Accessibility
Real buttons, keyboard operable, with `aria-expanded`; hidden secrets are not read out until revealed; the count is a polite live region. Hover-reveal is limited to hover-capable devices, so touch users tap. Focus shows a thick outline.

## Remix ideas
- A pixel-art cover that crumbles away in blocks when opened.
- A gothic ink-blot style with a wax-seal label for a horror review blog.
- Quiz answers hidden until you tap them, with a score counter.
