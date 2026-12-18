# Random page compass
A surprise-me compass: press spin and the needle whirls round a numbered dial, lands on one of your pages and offers a link to it.

## What it is
The "take me somewhere random" link, given a bit of theatre. Your pages are listed beside a little map compass; each gets a numbered tick on the dial. Press the button and the needle spins a few times, settles on a number, the matching page lights up and a link to it appears underneath.

## Seen on
- [kalechips.neocities.org](https://kalechips.neocities.org) - the home page's welcome has a link that sends you to a random page; this is our own take on that idea.

## Anatomy
- `.ik-random-page-compass` - root card, holds the tokens and `data-ik-turns`
- `__head` - the heading
- `__dial` - the compass face, with `__ticks` (SVG ticks and numbers drawn by the script, one per page), `__n`, `__needle` and `__pin`
- `__side` - holds `__pages` (the numbered list of destinations; the chosen one gets `.is-picked`), the `__spin` button and the `__result` line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | card background |
| `--ik-ink` | text, outlines and ticks |
| `--ik-face` | compass face |
| `--ik-rim` | rim, button and list numbers |
| `--ik-needle` | north half of the needle and the N |
| `--ik-accent` | inner ring, pin and the picked page |
| `--ik-font` | font |
| `--ik-size` | dial diameter |
| `--ik-spin-time` | spin length, in `s` or `ms` |

Slots: the heading, the page list (add or remove `<li>` items; the dial redraws to match), the button label, the resting message and `data-ik-turns` (whole turns before landing, default 3).

## Behaviour
On load the script draws one numbered tick per list item. Each press picks a page at random (never the same one twice running), spins the needle the extra turns plus the distance to that tick, then highlights the page and writes a link to it in the result line. The button is disabled while spinning. Nothing is stored. With reduced motion the needle moves instantly and the answer appears at once. For a real site, give each list link its real address; the result link copies it.

## Accessibility
The spin control is a real button with a dashed focus ring. The result line is a polite live region, so screen readers hear "Spinning…" and then the page name, and the link in it can be tabbed to. The decorative dial is hidden from assistive tech; the same pages are in the ordinary list, which stays usable without the script.

## Remix ideas
- "Make it a pirate treasure compass on parchment, with a skull at north and 'X marks the page' as the result."
- "Turn the dial into a ship's wheel or a game-show wheel with coloured wedges for each page."
- "Make it a space-age radar sweep in green on black, with blips for each page."
