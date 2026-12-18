# Geek code sheet
A self-description code block printed on green-bar computer paper with click-to-decode tokens.

## What it is
A compact "this is me" section in the style of old newsgroup signatures: a block of terse tokens, each standing for a trait. Ours uses an invented code ("Quokka 1.3"), and clicking a token explains it in plain words underneath.

## Seen on
- [shens.world](https://shens.world/): a geek-code self-description block used as a section. Ours is an original rebuild of the idea with an invented code and invented content.

## Anatomy
- `.ik-geek-code-sheet` - root, the whole printout
- `__holes` - the tractor-feed margins (two)
- `__paper` - the ruled paper with alternating bands
- `__title` - BEGIN and END lines
- `__code` and `__tok` - the code lines and each clickable token
- `__out` - the decoded line (a live region)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and code size |
| `--ik-paper`, `--ik-band`, `--ik-feed`, `--ik-hole` | paper and feed margins |
| `--ik-ink`, `--ik-tok`, `--ik-hot` | text, tokens, selected token |

Slots: each token's meaning is in its `data-ik-t` attribute. Keep the line height at 64px so lines sit on the bands.

## Behaviour
Clicking a token marks it pressed and prints its meaning; clicking it again clears it. Nothing is stored.

## Accessibility
Tokens are buttons with `aria-pressed`. The result is announced politely. No animation.

## Remix ideas
- Amber phosphor terminal version on black.
- A dot-matrix receipt with a torn bottom edge.
- A vintage library card with a typewriter font.
