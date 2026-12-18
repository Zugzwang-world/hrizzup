# Photo frames set
Three CSS photo frames to wrap any picture: a gilded ornate frame, a tilted instant-photo print and a pixel-art window.

## What it is
A family of frames for a gallery or a diary. Each frame is a `<figure>`; the modifier class picks the look. The demo pictures are tiny scenes drawn with gradients, but anything fits inside `__photo`, including a real `<img>`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-photo-frames-set` - one frame (root); add `--ornate`, `--polaroid` or `--pixel`
- `__frame` - the border and mat
- `__photo` - the picture area (`--hills`, `--sea`, `--city` are the demo scenes)
- `__caption` - the label under or on the frame

## Customise
| Token | Controls |
|---|---|
| `--ik-frame-w` | width of a frame |
| `--ik-gold-light`, `--ik-gold`, `--ik-gold-dark` | the gilding |
| `--ik-mat` | mat board colour |
| `--ik-polaroid` | instant-print paper |
| `--ik-pixel-dark`, `--ik-pixel-light` | pixel frame body and trim |
| `--ik-ink`, `--ik-font` | caption colour and font |
| `--ik-sway-time` | hover straighten speed |

Slots: the picture and the caption. Replace the scene class with your own `<img>` and keep `aspect-ratio`.

## Behaviour
No script. The tilted print straightens on hover or keyboard focus. With reduced motion it changes without a transition.

## Accessibility
Figures are focusable so keyboard users get the straighten and a visible outline. Demo pictures carry `role="img"` and a label; give real photos real `alt` text.

## Remix ideas
- A carved dark-wood frame with a brass nameplate.
- A kawaii frame with a scalloped pink border and heart corners.
- A film-strip frame with sprocket holes down both sides.
