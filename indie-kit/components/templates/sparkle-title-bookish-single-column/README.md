# Sparkle title, bookish single column
A hushed, tidy one-column home page: sparkle-framed title, a seven-link nav row, a tiny music strip, a slash breadcrumb, one big picture and a layout credit.

## What it is
A starter home page for a quiet, bookish personal site. Oatmeal paper, sage green, serif type, almost nothing on the page that doesn't need to be there. The reading-nook picture is drawn in inline SVG; the little tune is synthesised with WebAudio and only starts when you press play.

## Seen on
[fig-leaf.neocities.org](https://fig-leaf.neocities.org) - borrows the restrained single column, the sparkle-framed title with tagline, the long row of section links, the play button beside music, the slash breadcrumb and the credit line for the layout. All art, words and music here are original.

## Anatomy
1. `__title` - sparkle-framed name and tagline (pattern `decorated-unicode-headings`)
2. `__nav` - seven links (pattern `navbar-button-row`)
3. `__player` - play/pause, song name, volume (pattern `midi-control-strip`)
4. `__crumb` - slash breadcrumb (pattern `breadcrumb-trail`)
5. `__image` - large illustration with caption (pattern `hero-image`)
6. `__credits` - layout credit line (pattern `credits-list`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | column background |
| `--ik-surface` | player and picture mat |
| `--ik-text` | main text |
| `--ik-accent` | play button |
| `--ik-accent-2` | sparkles and current-page underline |
| `--ik-link` | links |
| `--ik-border` | hairlines |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-twinkle` | sparkle fade speed |

Slots: title, tagline, the seven links, the SVG picture and caption, credit line; `data-ik-tempo` sets the beats per minute.

## Behaviour
Nothing sounds until the play button is pressed; then a looping three-voice tune plays (triangle melody over a sine bass). The volume slider changes the master gain. Playback pauses when the tab is hidden. Reduced motion stops the sparkle fade. Nothing is stored.

## Accessibility
The play button toggles `aria-pressed` and its label; status text is a polite live region; the slider is labelled. Nav marks the current page. Sparkle glyphs are hidden from screen readers.

## Remix ideas
- Midnight library: deep blue paper, gold sparkles, same layout.
- Swap the picture for a pressed-flower collage and the tune for a music box.
- Add an eighth link and a sticky breadcrumb for a long recipe collection.

To use a real recording, replace the script with an `<audio src="song.mp3">` element and wire the button to its `play()` and `pause()`.
