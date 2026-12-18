# Click-to-feed banner pet
A kawaii dumpling you feed by clicking, beneath a scrolling banner.

## What it is
One round creature in a tiny room. Click it to give it a snack: a crumb falls, it squishes, its tummy meter rises and the banner above switches between hungry, happy and full messages. Keep feeding and it grows through four sizes and finally earns a crown. Left alone, its tummy empties and its face turns sad.

## Seen on
- [alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org/main/main.html): a virtual-pet element that you click to feed, shown under a scrolling banner.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-click-to-feed-banner-pet` - root; `data-ik-mood` is `hungry`, `happy`, `full` or `eating`
- `__banner`, `__track`, `__msg` - the marquee (two copies of the line so it loops)
- `__sr` - hidden live region
- `__room`, `__pet`, `__svg`, `__crumbs`, `__crumb` - the scene, the pet button and falling snacks
- `__bunting`, `__plaque`, `__window`, `__bowl` - decorative room props (CSS only, hidden from screen readers); delete any you do not want
- `__status`, `__meter`, `__count`, `__reset` - tummy meter, snack counter, start-over button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-box`, `--ik-ink` | box and line colours |
| `--ik-banner-bg`, `--ik-banner-ink` | banner colours |
| `--ik-pet`, `--ik-cheek`, `--ik-room` | pet body, blush, wall |
| `--ik-scroll` | how long one banner loop takes |
| `--ik-size` | pet size (set by the script) |

Slots: the `LINES` object in script.js holds the banner text for each mood.

## Behaviour
Each click adds 14 tummy points and one snack; tummy drops 2 every 1.5 seconds (the timer stops when the tab is hidden). Snacks eaten are kept in `localStorage` under `ik:click-to-feed-banner-pet`, so the pet keeps its size between visits. Reduced motion stops the banner (one centred line), crumbs and squish.

## Accessibility
The pet is a native button with a label; the moving banner is `aria-hidden` and a hidden polite line announces the mood after each feed. The tummy is a labelled `meter`.

## Remix ideas
- A haunted-bakery version: ghost dumpling, purple banner and a coffin-shaped room.
- A pixel arcade version with a chunky 8-bit sprite and a ticker-tape banner.
- A fish that you feed flakes, in a bowl with bubbles instead of a room.
