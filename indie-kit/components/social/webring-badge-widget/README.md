# Webring badge widget
A compact square webring badge: a slowly turning ring of member dots, the current site, and three buttons.

## What it is
The small, sidebar-sized cousin of the webring bar. Every dot on the orbit is a member of the ring; the pink one is the site you are on. A little star counter-rotates in the middle so it stays upright.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [transring.neocities.org](https://transring.neocities.org/) - Ring widget introduced by an 'explore...' label.
- [altalenae.neocities.org](https://altalenae.neocities.org/) - One badge image linking to a clique ring.
- [gamera.neocities.org](https://gamera.neocities.org/) - Geekring banner.
- [humanfinny.neocities.org](https://humanfinny.neocities.org/) - A self-insert webring widget embedded on the page.
- [jeith.com](https://jeith.com/) - Wii-themed webring.
- [letslearntogether.neocities.org](https://letslearntogether.neocities.org/) - One mental-health webring badge image.

## Anatomy
- `.ik-webring-badge-widget` - root `<aside>` with the pixel-cut corners
- `__name` - ring name
- `__orbit` - turning container; the script adds one `__dot` per site (`__dot--here` marks the current one)
- `__star` - centre star
- `__site` - current site name
- `__buttons` and `__btn` - previous, random, next

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-size` | base size; the badge is 10 times this wide and every part scales with it (16px gives a classic 160px sidebar badge) |
| `--ik-bg`, `--ik-text`, `--ik-border` | base colours |
| `--ik-dot`, `--ik-dot-here` | member dots |
| `--ik-star` | centre star |
| `--ik-btn` | button face |
| `--ik-spin` | orbit turn time |

Slots: ring name, `data-ik-sites`, `data-ik-start`. On a live site point each button's `href` at the ring host and remove the script.

## Behaviour
Buttons move the highlighted dot and update the site name (prev/next wrap, random never repeats). Nothing is stored. Reduced motion stops the orbit and the star.

## Accessibility
Buttons are links with `aria-label`s, focus is a thick outline, the current site is read out politely. The orbit is `aria-hidden`.

## Remix ideas
- A square 88x31-friendly strip version with dots in a row.
- Gothic bat-and-moon badge in black and violet.
- A pixel planet system where each dot is a different coloured moon.
