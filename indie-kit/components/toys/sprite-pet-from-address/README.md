# Sprite pet from its address
A pixel pet whose whole look arrives through the page address.

## What it is
An embeddable pet: it wanders a small themed map (meadow, shore, cave or rooftop), gets hungry and bored, and answers to Feed, Pet and Nap. Name, gender, element, type, map and three colours are all read from the address query (`?name=Ember&element=fire&type=cat&map=roof`), so one page can show any pet. A small address bar in the demo lets you edit the query and press Go.

## Seen on
- [gify.pet](https://gify.pet/): embeddable pets configured through name, element, sprite type, map and colour options in the address.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-sprite-pet-from-address` - root, tokens
- `__bar`, `__addr`, `__go` - the editable address query
- `__presets`, `__preset` - example pets
- `__frame`, `__plaque`, `__name`, `__kind` - panel and title
- `__scene` (with `data-map`), `__pet`, `__sprite`, `__bubble` - the map and the wandering pet
- `__panel`, `__meters`, `__actions`, `__status` - needs, buttons and feedback

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | interface and address fonts |
| `--ik-page`, `--ik-table`, `--ik-text` | colours (also set from `bg`, `table`, `text`) |
| `--ik-accent` | button colour |
| `--ik-step` | length of one hop |

Query keys: `name`, `gender` (girl, boy, mystery), `element` (fire, water, leaf, spark), `type` (blob, cat, bird), `map` (meadow, shore, cave, roof), `bg`, `table`, `text` (hex, `#` optional). Add pets in the `SPRITES` and `ELEMENTS` objects in script.js.

## Behaviour
On load the query is read from `location.search` (or the hash) and otherwise from the address field. The pet walks along the ground; belly and joy fall every few seconds, and a pet with an empty belly turns grey. The timer stops when the tab is hidden. Applying a query writes it to the hash. Nothing is stored. With reduced motion the pet stays still and the hop is removed.

## Accessibility
Native buttons and inputs, labelled `meter` elements, a polite status line, visible focus. The scene has a text label; the sprite is decorative.

## Remix ideas
- A Game-Boy-green monochrome skin with a dithered ground.
- A haunted-house map with ghost types that float instead of walk.
- A seasonal pet that changes hats by month and shows up in a sidebar.
