# Footer credits with fansite disclaimer
A three-column credits footer with a portfolio link and an "unofficial fan site" disclaimer.

## What it is
The honest bottom of a fan site: who runs it, who drew the graphics, where to see more of their art, and a clear note that nothing here is official. A stamp makes the disclaimer unmissable; the legal fine print folds away in a native `details`.

## Seen on
- [clubnintendoarchives.neocities.org](https://clubnintendoarchives.neocities.org/) - a footer crediting the creator and graphics, linking an art portfolio, with a fansite disclaimer. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-footer-credits-disclaimer` - root footer
- `__cols`, `__col`, `__head`, `__big` - credit columns
- `__links`, `__link` - link list and links
- `__legal`, `__stamp`, `__fine`, `__short`, `__more` - disclaimer band

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | footer background |
| `--ik-ink`, `--ik-muted` | main and secondary text |
| `--ik-gold`, `--ik-gold-dark` | headings, links, top rule |
| `--ik-line` | dividers and dot texture |
| `--ik-stamp` | stamp colour |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the three columns, the portfolio link, the disclaimer sentence and fine print.

## Behaviour
No script. The fine print is a native `details` element.

## Accessibility
Columns are sections with headings; the stamp is decorative and hidden from screen readers, the real disclaimer is plain text next to it.

## Remix ideas
- A cosy handwritten-label footer on kraft paper.
- A terminal `man page` footer with a CREDITS section.
- A film-style "no animals were harmed" closing card.
