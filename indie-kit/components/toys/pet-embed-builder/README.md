# Pet embed builder
A retro dialog form that builds a pixel pet and hands you the embed code.

## What it is
Pick a name, gender, element, type, map and three colours; the preview card updates at once with a bobbing sprite drawn from a pixel grid, and the box underneath always holds an `<iframe>` line carrying the choices in its address. "Surprise me" rolls a random pet.

## Seen on
- [gify.pet](https://gify.pet/): a form for choosing a pet's name, gender, element, type, map, background, table and text colours, which generates embed code.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-pet-embed-builder` - root dialog, tokens, `data-ik-page` (the page the embed points to)
- `__titlebar`, `__title`, `__winbtns` - window chrome
- `__form`, `__field` - the controls (colour pickers use `__field--colour`)
- `__stage`, `__card`, `__name`, `__scene`, `__sprite`, `__tag` - the live preview
- `__code`, `__code-label` - the generated embed code
- `__copy`, `__random`, `__reset`, `__status` - actions and feedback

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-code-font` | interface and code fonts |
| `--ik-win`, `--ik-light`, `--ik-dark` | the bevelled dialog |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-ink`, `--ik-accent` | text and status colour |
| `--ik-bob` | bounce speed |

Slots: dialog title, the select options, the default values (`DEFAULTS` in script.js), the embed page in `data-ik-page`. Add a new pet type by adding a sprite grid to `SPRITES`; add an element by adding a palette to `ELEMENTS`.

## Behaviour
Every change redraws the preview and rewrites the code box (values are URI-encoded). Your last pet is kept in `localStorage` under `ik:pet-embed-builder`. Copy uses the clipboard where allowed and otherwise selects the text. Reduced motion stops the bounce. A matching pet page can read the same query string (see the sprite-pet-from-address component).

## Accessibility
Every control is a native, labelled form element with a visible focus outline; copy status is announced politely; the sprite is hidden from assistive tech.

## Remix ideas
- A kawaii pink "egg shop" order form with heart buttons.
- A terminal installer: `adopt --name ... --element ...` with a progress bar.
- A trading-card maker that prints the pet as a holo card.
