# Webring nav bar
A webring bar with the ring's name, your position in it, and previous, random and next buttons.

## What it is
The strip every webring member pastes into their footer so visitors can wander to the neighbouring site. This demo is a sunset-grid vaporwave version that hops between seven invented sites.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [qtbeans.neocities.org](https://qtbeans.neocities.org/) - Windows-style dialog titled as a webring with Previous, Random, Next buttons, plus a bar with arrows.
- [3599.neocities.org](https://3599.neocities.org/) - Japanese webring prev/random/next block.
- [artivadar.neocities.org](https://artivadar.neocities.org/) - Prev/next arrows and a NO AI ring widget.
- [avenue.neocities.org](https://avenue.neocities.org/) - Previous/random/next link sets for several rings and arrow-style prev/next for another.
- [caitsith.neocities.org](https://caitsith.neocities.org/) - Ghostring bar with previous, home and next links plus a second prev, rand, next text row.
- [devhank.neocities.org](https://devhank.neocities.org/) - Webring prev/random/next controls plus a CSS webring.

## Anatomy
- `.ik-webring-nav-bar` - root `<nav>` holding the ring settings
- `__name` - the ring's title
- `__here` with `__site` and `__pos` - where you are now
- `__track` - an `<ol>` the script fills with one `__stop` per member; the current one gets `__stop--here` and `aria-current`
- `__links` and `__link` - prev, random and next (`data-ik-go`)
- `__status` - polite message under the buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-bg`, `--ik-text` | bar colours |
| `--ik-pink`, `--ik-cyan`, `--ik-yellow` | accent colours |
| `--ik-btn-text` | button label colour |
| `--ik-hop-time` | hop animation length |

Slots: ring name, `data-ik-sites` (site names split by `|`), `data-ik-start`. On a real site, replace each `href="#"` with the ring host's prev, random and next addresses and drop the script.

## Behaviour
Each button cycles the demo's site list (prev and next wrap around, random never repeats the current one) and updates the position, the lit stop on the member track and the status text. Nothing is stored. Reduced motion removes the hop.

## Accessibility
Native links in a labelled `<nav>`, visible dashed focus outline, status announced politely. Button text is dark on bright fills above 4.5:1.

## Remix ideas
- A pixel-art train with prev/next carriages for a transit-themed ring.
- Plain underlined text links in a tiny font, 1997 style.
- A starfield bar with a spinning planet for a space ring.
