# Pixel box borders
Stepped, notched-corner boxes like old role-playing game dialogue windows, in three themes.

## What it is
A content box whose border is built from hard box-shadows, so the corners are cut in square steps instead of rounded. It has an optional name tag and a bobbing "next" arrow. Variants: blue dialogue (default), parchment item card and green terminal save-box.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-border-pixel-box` - the box; holds the tokens
- `--parchment`, `--terminal` - theme variants
- `__name` - the notched name tag on the top edge
- `__text` - the body copy
- `__next` - the bobbing arrow (decorative)
- `__scene` - wrapper that lays the boxes out: the first box spans the full width, the rest sit side by side when there is room

## Customise
| Token | Controls |
|---|---|
| `--ik-px` | size of one pixel step (border thickness) |
| `--ik-border` | the bright inner border ring |
| `--ik-border-out` | the dark outer ring |
| `--ik-bg`, `--ik-fg` | fill and text colour |
| `--ik-accent` | colour of the next-arrow |
| `--ik-pad` | inner padding |
| `--ik-font` | font stack |
| `--ik-drop` | hard drop-shadow colour |

Slots: the name tag, the text, and whether the arrow is there.

## Behaviour
CSS only. The arrow hops 3px once a second. Reduced motion keeps it still.

## Accessibility
Ordinary text in a `section`; the arrow is `aria-hidden`. Text contrast is high in all three themes.

## Remix ideas
- A two-tone handheld-LCD green box with a chunkier 6px border.
- A pink "magical girl" dialogue box with a star on the corner.
- A stone-grey dungeon sign with a rusty name plate.
