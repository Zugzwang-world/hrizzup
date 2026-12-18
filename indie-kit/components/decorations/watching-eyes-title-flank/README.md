# Watching eyes title flank
Two cartoon eyes on either side of a site title that follow you around the page.

## What it is
A header decoration: one eye left, one right, the title and navigation between. They blink every few seconds, look toward the pointer, glance at whatever has keyboard focus, and squint when you click the title.

## Seen on
- [bluef00t.neocities.org](https://bluef00t.neocities.org/): two small animated eye decorations flank the title. Ours is an original rebuild of the idea, in CSS, with pointer tracking added.

## Anatomy
- `.ik-watching-eyes-title-flank` - root header
- `__eye` - an eyeball; the script sets `--ik-x` and `--ik-y` on it
- `__pupil`, `__lid` - the moving parts inside an eye
- `__mid`, `__title`, `__sub`, `__nav` - title block
- `--squint` - class toggled by clicking the title

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | title font |
| `--ik-bg`, `--ik-ink`, `--ik-accent` | header colours |
| `--ik-eye-white`, `--ik-iris`, `--ik-lid` | eye colours |
| `--ik-eye-size` | eye width |
| `--ik-blink` | blink cycle length |

Slots: title, subtitle, links.

## Behaviour
Pointer, touch and focus events move the pupils (cheaply, one frame at a time). Blinking is CSS only. Reduced motion stops the blink; the gaze still follows because that is a response to the visitor. Nothing is stored.

## Accessibility
Eyes are `aria-hidden`. No flashing: one slow blink per cycle. The current page is marked with `aria-current`.

## Remix ideas
- Three-eyed alien version with a green sky.
- Cat eyes with slit pupils that narrow near the pointer.
- Eyes peeking from behind the title box edges.
