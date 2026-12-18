# Newsletter signup
A postcard with a stamp and postmark: enter an address, choose how often, and a rubber stamp confirms.

## What it is
The "get my letter in your inbox" form of a personal newsletter, dressed as an airmail postcard with a striped border. Address and frequency are checked, then a SIGNED UP stamp thumps onto the card.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org/main/main.html) - An 'add my site' button for link exchange.
- [emreed.net](https://emreed.net/) - Newsletter link.
- [erikhoudini.com](https://erikhoudini.com/) - Mailing-list form.
- [nomnomnami.com](https://nomnomnami.com/) - Newsletter teaser box near the top with a letters archive.
- [tofokyo.com](https://tofokyo.com/) - Newsletter sign-up for site updates.
- [vinizinho.net](https://vinizinho.net/) - Mail icon with inline signup link.

## Anatomy
- `.ik-mailing-list-signup` - root postcard with tokens
- `__stamp`, `__postmark` - decorative
- `__left` with `__title`, `__pitch`, `__count`
- `__form` with `__label`, `__input`, `__set` (`__legend`, `__choice` radios), `__send`, `__msg`
- `__done` with `__seal`, `__thanks`, `__undo` - shown after signing up (`is-done` on the root)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and title fonts |
| `--ik-card`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-stamp` | blue stamp and accents |
| `--ik-stamp-red` | red stamp, button and errors |
| `--ik-edge`, `--ik-edge-alt` | airmail border stripes |
| `--ik-thump-time` | stamp animation length |

Slots: the title, pitch, subscriber count, frequency options and the thank-you wording.

## Behaviour
On submit the address is checked with a simple pattern; errors show beside the field and focus returns to it. A valid sign-up stores `{email, freq}` in `localStorage` as `ik:mailing-list-signup` and shows the confirmation. Nothing is sent: replace the submit handler with a call to your mailing list service. "Oops, wrong address" clears it. Reduced motion shows the stamp without the thump.

## Accessibility
A visible label, native radios in a fieldset, an error that is text (not just colour) in a status region, and focus moves sensibly after submitting or undoing.

## Remix ideas
- A dark terminal prompt: `$ subscribe --email`.
- A glossy 2000s "join the list" box with a floppy-disk icon.
- A cottagecore seed-packet design with "plant your address".
