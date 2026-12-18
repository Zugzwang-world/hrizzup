# Home and arrow sub-nav
A black top bar with a "← home" link and a "you are in" trail, above a single line of arrow-led sub-pages.

## What it is
The quietest way to navigate a section of a personal site: one small bar that always offers the way back home, a huge italic section title, and underneath it a plain line of arrow-prefixed links. The current one is bold with an orange underline and arrow; the others nudge their arrow forward when you hover. In the demo the three links switch between sections of the same page, so it is a complete little section on its own.

## Seen on
[14-4ml.net](https://14-4ml.net/music) uses a top bar with a back-to-home arrow link over a single line of arrow-led sub-pages (overview, editorial, mixes). This is an original rebuild of the idea, with our own design, text and content.

## Anatomy
- `.ik-home-arrow-subnav` - root and tokens
- `__top`, `__home`, `__here` - the dark bar, the home link and the "you are in" line
- `__head`, `__title`, `__lede` - section heading
- `__sub` - the arrow-led nav line (links carry `data-ik-tab`, each with an arrow in a `span`)
- `__panel` (`data-ik-panel`) - one content section per link; `__records`, `__tapes` are examples

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-muted` | paper, ink and secondary text |
| `--ik-accent` | current link and hover arrows |
| `--ik-line` | rules between bands |
| `--ik-font`, `--ik-serif` | interface and heading fonts |
| `--ik-arrow-move` | arrow slide distance (0 to 12px) |

Slots: the section name, intro, the three links and their panels (match `data-ik-tab` to `data-ik-panel`).

## Behaviour
Clicking a link marks it `aria-current`, shows its panel and updates the trail; Left and Right arrow keys move along the line. On a real site each link would go to its own page and the trail would be rendered by the server. Nothing is stored.

## Accessibility
The sub-nav is a labelled `nav` of ordinary links; the active one is exposed with `aria-current="page"`; arrows are decorative. Focus rings are thick orange. Hover motion is removed under reduced motion.

## Remix ideas
- A sticker-covered notebook version with tabs as index dividers.
- A terminal prompt look: `~/music $ ls` with items as directory names.
- A two-level version where the arrow line has a second line of sub-sub-pages.
