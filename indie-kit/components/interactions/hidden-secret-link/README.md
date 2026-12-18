# Hidden secret link
A tiny spider hanging off the page header is secretly a link; finding it opens a hidden room with a reward.

## What it is
The "find the hidden link" game: one very small, faint thing on the page that is really a link. Here it is a spider on a swaying thread near the candle. It glows warmer as the pointer gets close, grows when hovered or focused, and when opened reveals a recipe card, then keeps count of the secrets found.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [corru.works](https://corru.works/) - Animated critta gif linking to CRITTAMODE page.
- [eggramen.neocities.org](https://eggramen.neocities.org/) - Important special bonus page link that goes to robots.txt.
- [kopawz.neocities.org](https://kopawz.neocities.org/) - Rotating Sans gif linking to a not-found page.
- [fauux.neocities.org](https://fauux.neocities.org/) - Bracketed 'go visible' link leading to a hidden page.
- [ourpleguy.neocities.org](https://ourpleguy.neocities.org/) - Clickable picture at the bottom links to a hidden lie page.
- [simpsonshomer.neocities.org](https://simpsonshomer.neocities.org/) - Only interactive element is a small memorial image link.

## Anatomy
- `.ik-hidden-secret-link` - root: the whole page; optional `data-ik-radius` sets how near the pointer must be for the glow (pixels)
- `__secret` - the hidden `<a>` (about 26 pixels wide, so it is still a reasonable touch target); `__thread` and `__spider` are its parts
- `__head`, `__title`, `__sub`, `__nav`, `__link`, `__candle`, `__flame`, `__wax` - demo header
- `__grid`, `__box`, `__tab` - demo content cards
- `__foot`, `__hint`, `__count`, `__tally`, `__reset` - hint line and secret counter with a reset link
- `__room`, `__note`, `__seal`, `__room-title`, `__room-text`, `__steps`, `__close` - the reward dialog

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-wall`, `--ik-paper`, `--ik-ink` | page, card and text colours |
| `--ik-gold`, `--ik-wine`, `--ik-glow` | accents and the spider's glow |
| `--ik-hide` | how faint the hidden link is at rest (0 to 1) |
| `--ik-sway` | length of one sway of the thread |

Slots: any page text, the hint line, the reward card's content and `data-ik-radius`. To hide a different thing (a button on a drawn lamp, a loose brick), keep an `<a>` or `<button>` with the `__secret` class and restyle it.

## Behaviour
Pointer movement on the root measures the distance to the link and sets `--ik-near`, which raises its opacity. Opening it (click, tap, Enter) shows the room dialog, focuses its close button and remembers the discovery in `localStorage` (`ik:hidden-secret-link`); Escape, the button or a click outside closes it and returns focus. "hide it again" clears the memory. Reduced motion stops the candle flicker, the sway and the unfolding.

## Accessibility
The secret is a real, labelled link, so keyboard and screen-reader users can find it by tabbing; it becomes fully visible and larger on focus. The hint line tells everyone a secret exists. The reward is a modal dialog with focus handling and Escape. Faintness is only decoration: it is never the only way to reach the content, and the reward text is plain, high-contrast copy.

## Remix ideas
- A single missing tile in a pixel-art floor that is secretly a link to a hidden gallery.
- A tiny paper boat floating at the bottom of an ocean-themed page that opens a message in a bottle.
- A faint star in a night-sky header that, once clicked, reveals the page author's wishlist.
