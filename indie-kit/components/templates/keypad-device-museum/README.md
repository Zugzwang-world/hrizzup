# Keypad nav device museum
A gadget-collector home page: phone-keypad numbered navigation, live LCD clock, side arrows and a museum of devices that play sounds.

## What it is
A personal site for someone who collects old pocket gadgets. Navigation is a keypad: keys 0 to 9, star and hash, each with a label, like phone shortcuts. A live LCD shows the date and time. The main page is a museum of devices; tapping a picture plays a synthesized sound. Demo name: Plastic Pocket Museum.

## Seen on
- [tabf5.com](https://tabf5.com): borrows the numbered keypad menu, the header clock, the side arrow buttons and the museum-of-devices page with sound samples. This is an original rebuild; the devices, makers and copy are invented.

## Anatomy
Sections in page order, with the kit pattern each corresponds to:
- `.ik-keypad-device-museum__header` - logo, LCD and badge; `__lcd` is the clock (`clock-digital-lcd`); `__madewith` is the maker badge (`site-badges-made-with`)
- `.ik-keypad-device-museum__keypad` - twelve keys (`numeric-keypad-nav`)
- `.ik-keypad-device-museum__frame` - the arrows `__arrow--prev` and `__arrow--next` (`pagination-comic-style`) around `__pages`
- `.ik-keypad-device-museum__page` (several) - one per key; the museum page holds `__exhibit` entries (`museum-exhibit-page`) whose `__pic` buttons play sound (`soundboard-buttons`)
- `.ik-keypad-device-museum__footer` - section counter
- the page background tiles a field of small keys (`tile-patterns-set`)

## Customise
| Token | Controls |
|---|---|
| `--ik-plastic`, `--ik-plastic-dark` | key and panel plastic |
| `--ik-case` | the dark case and page border |
| `--ik-ink` | text colour |
| `--ik-lcd`, `--ik-lcd-ink` | LCD background and segments |
| `--ik-accent` | symbol keys and focus ring |
| `--ik-border` | outlines |
| `--ik-font`, `--ik-mono` | body and LCD font stacks |

Slots: add an exhibit by copying an `__exhibit`; add a section by adding a `data-ik-page` section and a key. `data-ik-start` sets the first page; `data-ik-keys="off"` turns off keyboard dialling. Sounds live in the `TUNES` list at the top of the script.

## Behaviour
The script shows one section at a time (the last one is remembered in `localStorage` under `ik:keypad-device-museum:at`), ticks the clock each second (paused when the tab is hidden), dials sections from the number keys, `*` and `#`, and synthesizes the device sounds with WebAudio, only after a click. A picture shakes while its sound plays unless reduced motion is on.

## Accessibility
Keys are buttons and the current one has `aria-current`; the sections are announced politely when they change; arrows have text labels; the burger menu reports `aria-expanded`. Sound is opt-in and never autoplays.

## Remix ideas
- A rotary-dial version where the nav is a ring of ten holes.
- A pastel calculator-watch skin with seven-segment digits.
- A radio-set museum with a tuning dial instead of a keypad.
