# Room object sounds
A dusk bedroom where the door, calendar, vent, piano, drawer and computer each react and make their own synthesized sound, over a soft room tone.

## What it is
A scene made of poke-able objects. Hover, focus or tap one and it moves (the door creaks open, the drawer slides out, the calendar flips a day) and plays its own sound built live with WebAudio: a creaking sawtooth, a plucked piano note, a computer start-up chime, a drawer scrape and thunk, paper clicks, a vent whoosh. A low brown-noise room tone sits underneath. No audio files.

## Seen on
[bridget.party](https://bridget.party/roomfall) gives each object in its room a sound tied to hover or click, over an ambient room tone. Ours is an original rebuild of the idea, with our own objects and synthesized sounds.

## Anatomy
- `.ik-room-object-sounds` - root, a 3:2 room
- `__lamp`, `__floor`, `__rug` - set dressing
- `__window` with `__bulbs` - a decorative dusk window with a sleeping bird and string lights that glow softly (still with reduced motion; hidden below 560px, where the computer moves up)
- `__obj` - one poke-able object (a button with `data-sound`); modifiers `--door`, `--calendar`, `--vent`, `--piano`, `--drawer`, `--pc`; `--live` is added while it reacts
- `__word` - the onomatopoeia that pops above it
- `__panel` with `__power`, `__vol` and `__tally` - the sound switch, volume and found-count

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-dot` | wallpaper |
| `--ik-floor`, `--ik-floor-line` | floor |
| `--ik-glow` | lamp glow, highlights, word bubbles |
| `--ik-ink`, `--ik-paper` | outlines and light text |
| `--ik-accent` | rug |
| `--ik-font` | UI font |

Slots: add an object by adding a button with a new `data-sound` and a function of that name in the `SOUNDS` table in `script.js`; change the word bubble text in the HTML.

## Behaviour
Nothing makes a sound until the visitor presses Sound; that creates the audio context and starts the room tone. Mouse hover, keyboard focus and click or tap all trigger an object, with a half-second cooldown so sweeping the mouse is not a racket. The tally counts the sounds heard. Nothing is stored. With reduced motion the objects stay still and only the word bubble shows.

## Accessibility
Objects are real buttons with names. Sound is opt-in, adjustable, and the tally is a polite status line. Reactions are short and nothing flashes more than a few times a second.

## Remix ideas
- A kitchen with a kettle whistle, a toaster pop and a fridge hum.
- A forest clearing where each mushroom or bird makes a note.
- Make the ambient tone follow the time of day.
