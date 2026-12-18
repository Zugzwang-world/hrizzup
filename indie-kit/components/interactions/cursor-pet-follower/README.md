# Cursor pet follower
A little pixel creature called Gumdrop trots after the pointer, eats dropped cookies and naps when ignored.

## What it is
A desktop-pet in a fenced yard: it walks toward your pointer, hops in a two-frame walk cycle, faces the way it is going, and curls up with a "z z z" after a few idle seconds. Click, tap or press Enter to drop a cookie; it runs over, eats it and floats a heart.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cco0orn.neocities.org](https://cco0orn.neocities.org/) - Tiny floating character image drifting on the page.
- [corruptedunicorn.neocities.org](https://corruptedunicorn.neocities.org/) - Neko cat that chases the pointer, linked from the heading.
- [wygolvillage.neocities.org](https://wygolvillage.neocities.org/) - Neko heading linking to the webneko cat.

## Anatomy
- `.ik-cursor-pet-follower` - root (the yard), tokens, `data-ik-speed` (px per second) and `data-ik-sleep` (ms until nap)
- `__sign`, `__text`, `__score` - the yard's copy and cookie count
- `__pet` > `__sprite` (SVG built from the ASCII art in `script.js`) and `__zzz`
- `__px--o/b/p/e/m` - the sprite's pixel colours
- `__cookie`, `__heart` - created on demand

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-pixel` | size of one art pixel (pet width is 12 of them) |
| `--ik-grass-a`, `--ik-grass-b` | lawn checks |
| `--ik-fence`, `--ik-fence-dark` | fence and sign wood |
| `--ik-ink` | text and outlines |
| `--ik-outline`, `--ik-body`, `--ik-cheek`, `--ik-eye` | the pet's colours |

Slots: sign, caption and score text; the `HEAD`, `HEAD_SLEEP` and `FEET` arrays in `script.js` redraw the creature.

## Behaviour
The pet only runs an animation frame loop while it is walking; it stops at a small distance from the pointer and a nap timer starts. Moving the pointer anywhere in the yard calls it. A cookie takes priority over the pointer until eaten. Nothing is stored. With reduced motion the pet steps straight to its spot with no walk cycle, hop or floating animations.

## Accessibility
The yard is focusable: arrow keys walk the pet, Enter or Space drops a cookie. The cookie count is a polite live region. The pet itself is decoration (`aria-hidden`). Nothing flashes.

## Remix ideas
- A pixel fish that swims after the pointer in an aquarium.
- A floating ghost that hides behind your cursor when you stop moving.
- A paper-craft bird that perches on links as you hover them.
