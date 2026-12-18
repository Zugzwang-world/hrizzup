# Webmaster says box
A pinned-up avatar photo beside a speech-bubble note that types out rotating tips.

## What it is
The classic "a word from your webmaster" corner: a mascot (here Pip the owl, drawn in SVG) and a note in their voice. Click for another tip and the beak chatters while the words appear.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - OC dialogue box with avatar speech lines and a Refresh button.
- [clubnintendoarchives.neocities.org](https://clubnintendoarchives.neocities.org/) - Character-attributed greeting at the top, quote-style, as if a mascot speaks.
- [detondev.neocities.org](https://detondev.neocities.org/) - Announcement saying new experimental shards will be shown for feedback, with a 'browse on desktop' request.
- [faoggot.neocities.org](https://faoggot.neocities.org/) - Invitation to see what a character has to say.
- [webforests.neocities.org](https://webforests.neocities.org/home) - Mascot image beside a mossy computer screen near the welcome.

## Anatomy
- `.ik-webmaster-says-box` - root, tokens, `data-ik-speed` (ms per character)
- `__who`, `__frame`, `__avatar`, `__name` - the pinned photo (`__beak-top`, `__beak-bottom`, `__eye` are parts of the SVG)
- `__bubble` with `__kicker`, `__speech`, `__controls` (`__btn`, `__count`)
- `__tips` - a hidden list holding every tip as plain `<li>` text

## Customise
| Token | Controls |
|---|---|
| `--ik-photo` | photo border colour |
| `--ik-ink` | text and outlines |
| `--ik-note`, `--ik-note-line` | note paper and rule lines |
| `--ik-accent` | kicker colour |
| `--ik-pin` | the drawing pin |
| `--ik-btn-bg`, `--ik-btn-ink` | button |
| `--ik-avatar-size` | photo width |
| `--ik-talk` | beak chatter speed |
| `--ik-font` | font |

Slots: the avatar SVG, name and role, the tips in `__tips`.

## Behaviour
On load the first tip is typed out; "Another tip" moves to the next and wraps. While typing, the root gets a `--talking` class that makes the beak chatter. Nothing is stored. With reduced motion the text appears at once and the beak stays still.

## Accessibility
The speech is plain text (not a live region, so typing is not read letter by letter); the avatar has a text description; the button is a real button. The full tip list is kept in the markup so it is available without scripting.

## Remix ideas
- A grumpy robot sysop on a green-screen monitor with beep-style typing.
- A cottagecore garden gnome with a mossy wooden speech sign.
- A glossy 2000s cartoon mascot in an orange chat bubble with a gradient button.
