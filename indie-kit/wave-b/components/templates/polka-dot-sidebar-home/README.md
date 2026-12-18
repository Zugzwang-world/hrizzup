# Polka-dot sidebar home page
A cheerful spotty home page: dotted banner, left button nav and colour picker, welcome, status, click-to-fill dot jar, update log and button wall.

## What it is
A complete starter home page for a personal site, dressed in polka dots: thick ink outlines, hard
"sticker" shadows in the dot colour and a comic-hand display font. The demo belongs to Pip, an
invented hobby painter who puts dots on mugs and keeps a census of their sock drawer. A newcomer can
swap the words, pick new dot colours with three tokens and keep every section, or delete the ones
they don't need.

## Seen on
- [spotties.neocities.org](https://spotties.neocities.org): our single fetch of the page failed, so
  nothing of its layout, colours or text was seen. Only the site's name suggested the polka-dot
  theme; the classic sidebar structure and everything on the page are our own invention.

## Anatomy
The root `.ik-polka-dot-sidebar-home` is the page shell, a grid with a banner across the top, a
sidebar on the left, a main column and a footer. Sections in order:

1. `__banner` (pattern `sidebar-left-classic`, its header banner): dotted strip with a wobbling
   ladybird drawn in SVG (`__bug`) and a dashed label holding `__kicker`, `__title`, `__tagline`.
2. `__nav` inside `__side` (pattern `icon-button-nav`): pill links (`__nav-link`), each with a
   coloured dot; the current page carries `aria-current="page"`.
3. `__scheme` (our own idea, closest to a theme switcher): `__swatch` buttons that set
   `data-ik-scheme` on the root; each swatch previews its own colours.
4. `__welcome` (pattern `about-me-card`): round `__portrait` holding an SVG spotty mug, greeting,
   intro and a `__note`.
5. `__status` (pattern `status-mood-widget`): `__status-list` of `__status-item` label and value pairs.
6. `__jar` (pattern `clap-highfive-counter`): `__jar-lid`, `__jar-glass` with `__jar-dots`,
   `__jar-count` (live region) and the `__jar-drop` button.
7. `__updates` (pattern `changelog-update-log`): `__update` rows with a `time` and text, plus the
   `__more` toggle.
8. `__buttons` (pattern `button-wall-88x31`): `__badge` links in six variants (`__badge--a` to
   `__badge--f`), each with `__badge-art` and `__badge-text`.
9. `__footer` (pattern `footer-link-bar`): small print, `__counter` and `__footer-links`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | box background |
| `--ik-ink` | text, outlines and hard shadows |
| `--ik-head` | headings, current link, buttons and the jar lid |
| `--ik-soft` | soft panel fill behind banner, nav pills and footer |
| `--ik-dot` | main dot colour and box shadows |
| `--ik-dot-2` | second dot colour |
| `--ik-dot-3` | third dot colour and title shadow |
| `--ik-font-head` | display font for titles, nav and buttons |
| `--ik-font-body` | body text font |
| `--ik-font-mono` | dates, status labels, counter and badge text |
| `--ik-radius` | box corner rounding |
| `--ik-dot-gap` | spacing of the banner's dot pattern |
| `--ik-speed` | hover and press transition speed |

The three spot schemes (`berry`, `mint`, `ink`) are blocks in style.css that re-declare
`--ik-head`, `--ik-soft` and the dot tokens; add a fourth by copying a block and a swatch button.

Content slots: banner name and tagline; nav links; scheme names; welcome greeting, intro and note;
status pairs; jar start count (`data-ik-start`) and button text; update entries and how many show
before the toggle (`data-ik-visible`); friend buttons and link-me note; footer small print, visitor
number and links.

## Behaviour
- The swatches switch the page's spot scheme and remember the choice in `localStorage` under
  `ik:polka-dot-sidebar-home:scheme`.
- "drop a dot" adds a dot to the jar (up to 42 drawn; the count keeps going) and stores the total
  under `ik:polka-dot-sidebar-home:dots`. It counts this browser only; there is no server.
- The update log shows the first `data-ik-visible` entries and folds the rest behind a toggle.
  Without JavaScript every entry shows.
- Reduced motion stops the ladybird's wobble, the falling dot and the hover nudges.

## Accessibility
Everything is a real link or button with a dashed focus ring. Swatches report `aria-pressed`, the
update toggle reports `aria-expanded`, and the jar's count is a polite live region so each new dot is
announced. Decorative art is `aria-hidden`. Text colours keep at least 4.5:1 in all three schemes.

## Remix ideas
- "Turn it into a strawberry patch: red dots become seeds, the jar becomes a punnet, and the nav pills
  become little leaves."
- "Make a night version: navy paper, cream ink, and glow-in-the-dark dots that look like stars."
- "Swap the dot jar for a sticker sheet where each click peels off a new round sticker."
