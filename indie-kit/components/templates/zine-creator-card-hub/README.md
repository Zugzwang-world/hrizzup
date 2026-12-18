# Zine creator card hub (home page)
A busy but organised creator home page in photocopied newsprint: portrait hero, fundraiser, support tiers, newsletter, image cards and a working badge maker.

## What it is
A starter hub for someone who makes zines, comics or small tools and wants one page that points to everything and asks politely for support. Everything is invented sample content.

## Seen on
[erikhoudini.com](https://erikhoudini.com): borrows its structure and mood only (text nav, portrait hero with a fundraiser banner, tiered support, a mailing list, linked image cards, home-made button tools, a network section). Our words and art are original.

## Anatomy
1. `__nav` - text link bar (`navbar-button-row`)
2. `__hero` - portrait, intro, signature and `__fund` fundraiser meter
3. `__support` - three tiers and three buttons (`tip-jar-support`)
4. `__signup` - newsletter form (`mailing-list-signup`)
5. `__cards` - four linked image cards (`index-card-grid`)
6. `__tools` - the 88x31 button builder (`button-builder-tools`)
7. `__network` - sibling sites and friends (`link-directory-categorized`)
8. `__footer` - sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | paper and card backgrounds |
| `--ik-text`, `--ik-border` | ink, outlines and hard shadows |
| `--ik-accent`, `--ik-accent-2`, `--ik-accent-3` | red, yellow and link blue |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-halftone` | dot texture colour |

Slots: the portrait SVG, fundraiser numbers, tier names, card pictures and blurbs, tool links and network links.

## Behaviour
"Chip in" nudges the demo meter (nothing is sent). The newsletter form checks the address shape and shows a status message. The builder updates a live 88x31 badge and a code box; Copy code uses the clipboard. Nothing is stored. Reduced motion removes the meter easing and card tilt.

## Accessibility
Labelled controls, a `role="progressbar"` meter, a status message for the form, visible focus rings, decorative pictures hidden from screen readers.

## Remix ideas
- A pastel risograph version with pink and teal inks.
- Swap the badge builder for a sticker-sheet maker.
- Make the hero a tour poster for a touring band instead of a zine.
