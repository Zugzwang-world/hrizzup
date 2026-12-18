# Contact and elsewhere card
A business-card-style panel with a copy-able email address, a local-time clock, an availability light and links to other places online.

## What it is
The "find me" box of a personal site. A loud sunset-gradient sidebar holds an avatar, an "open for small projects" pill with a pulsing light and the owner's local time; the main side lists the email with a Copy button and a grid of "elsewhere" links.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [3599.neocities.org](https://3599.neocities.org/) - Two-column table of social links.
- [bisha.neocities.org](https://bisha.neocities.org/) - Small text link to the profile page marked with an angle bracket.
- [corru.works](https://corru.works/) - Row of about eleven outside profiles.
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/) - Contact block with handles and key fingerprints in plain text.
- [emreed.net](https://emreed.net/) - Bold link row: blog/RSS, itch.io, fediverse, newsletter, email, bluesky.
- [ghostingpen.net](https://ghostingpen.net/) - Three by two grid of small icon buttons under a WHERE AM I heading.

## Anatomy
- `.ik-contact-links-card` - root with tokens
- `__side` with `__avatar`, `__open` (`__light`) and `__time` (`__clock`)
- `__main` with `__name`, `__role`, `__head` section labels
- `__mail` with `__addr` and `__copy`
- `__links` / `__link` - each has an `__ico` and a `__hint`
- `__status` - polite feedback line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | text fonts |
| `--ik-card`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-pink`, `--ik-cyan`, `--ik-yellow` | accent colours |
| `--ik-open` | availability light |
| `--ik-pulse-time` | light pulse cycle |

Slots: name, role, email address, each link's label, hint and one-letter icon, and `data-ik-zone` on `__clock` (a time zone name; "local" uses the visitor's clock).

## Behaviour
The clock refreshes every 20 seconds. Copy uses the clipboard and falls back to selecting the address. In this demo the elsewhere links are `#` and only report what they would open. Nothing is stored. The light pulse stops under reduced motion.

## Accessibility
Real links and a real button; the status line is a live region; the icon letters are hidden from screen readers and every link has a text label; the light is decorative and the availability is written out.

## Remix ideas
- A terminal `whoami` card with green text and a blinking cursor.
- A rubber-stamped index card with paper clips.
- A pixel-art RPG character sheet where links are inventory slots.
