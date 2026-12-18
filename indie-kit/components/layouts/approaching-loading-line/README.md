# Approaching loading line
A big hand-lettered "approaching..." line as a loading teaser, with a tiny walker heading for a tower.

## What it is
A loading state that has a little story: a word that cycles its dots, a stick-figure walker who advances along a dashed ground line, and a tower that grows as it gets nearer. At the end the word becomes "arrived!" and a button lets you watch again.

## Seen on
- [i-land.online](https://i-land.online/): a bare "approaching..." line used as a teaser or loading state before a hand-drawn web game. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-approaching-loading-line` - root, with `data-ik-steps` and `data-ik-tick`
- `__word`, `__text`, `__dots` - the word and its dots
- `__road`, `__ground`, `__walker`, `__tower` - the scene
- `__small` - sub-line
- `__again` - replay button

## Customise
| Token | Controls |
|---|---|
| `--ik-ink`, `--ik-paper` | text/outlines and card |
| `--ik-accent`, `--ik-tower`, `--ik-ground` | walker, tower, ground |
| `--ik-font` | font |
| `--ik-step-time` | glide time |

Slots: the words, `data-ik-steps` (how many steps to the tower), `data-ik-tick` (milliseconds per step). To make it a real loader, call your own "ready" function where the script writes "arrived".

## Behaviour
A timer advances `--ik-progress` once per tick, cycles one to three dots, and stops at the end, revealing the replay button. Nothing is stored. With reduced motion the glides are off and the steps are half as frequent.

## Accessibility
The word is `role="status"`, so "arrived" is announced; the drawing is decorative; the button is a real button.

## Remix ideas
- A snail on a leaf stem approaching a flower.
- Monochrome pixel version with a ten-step block counter.
- Replace "arrived" with a door that opens onto the real page.
