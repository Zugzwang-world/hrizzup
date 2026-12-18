# Pastel portal with shrine buttons
Centred pastel portal home page: sparkly title, pixel heart, big enter button, guestbook badge and a stacked column of shrine buttons.

## What it is
A complete home-page template for a small collector's or fan site that works like a front door: one narrow column down the middle of a polka-dot page, a big ENTER button, a couple of side doors (a garden page and a guestbook), then a stack of pastel buttons that each open a themed shrine. The demo belongs to "pip", who runs MOTHBERRY, a site of frog figurines, gel pens, plushie repairs and other soft, shiny things. No script: everything is links and CSS.

## Seen on
- [fairytrash.neocities.org](https://fairytrash.neocities.org): borrowed the centred, stacked portal structure (heart, enter button, divider, garden link, small guestbook badge, a column of pastel shrine buttons, a home button and a viewing note) and its playful pastel-scene mood. All names, text and art here are new.

## Anatomy
Root: `.ik-pastel-portal-shrine-stack` (the page shell, a flex column with a polka-dot background). Sections in order:

1. `__title` (`__name`, `__trim`, `__tagline`): sparkly decorated site name. Pattern: `decorated-unicode-headings`.
2. `__heart` (`__heart-px`): a bobbing box-shadow pixel heart. Pattern: `pixel-icons-set`.
3. `__enter` (`__enter-btn`, `__enter-word`, `__enter-sub`, `__spark--a`, `__spark--b`): the big striped ENTER button with twinkling stars. Pattern: `splash-enter-page`.
4. `__divider` (`__divider-gem`): a pastel stripe that slides slowly, with a heart gem in the middle. Pattern: `divider-animated`.
5. `__garden` (`__garden-link`): a plain text link to a web-garden page, wavy underline. Pattern: `link-hover-effects`.
6. `__guestbook` (`__badge`, `__badge-top`, `__badge-main`): a small bevelled guestbook badge. Pattern: `buttons-88x31-set`.
7. `__intro`: the "or visit a shrine" line. Pattern: `decorated-unicode-headings`.
8. `__shrines` (`__shrine-list`, `__shrine`, `__shrine--mint|lilac|pink|butter|sky`, `__shrine-icon`, `__shrine-text`): stacked pastel shrine buttons with a stitched inner edge and a shine on hover. Pattern: `shrine-button-stack` (new).
9. `__home` (`__home-btn`, `__home-mark`, `__home-label`): an 88x31-style home button with a slow shine. Pattern: `buttons-88x31-set`.
10. `__footer` (`__footnote`, `__twinkle`): the best-viewed note between two spinning stars. Pattern: `badge-best-viewed`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg-a` | page base colour and light fills |
| `--ik-bg-b` | polka dot colour on the page background |
| `--ik-ink` | text colour |
| `--ik-edge` | borders, hard shadows and trim |
| `--ik-pink` | pink tile colour (enter button, shrine variant) |
| `--ik-mint` | mint tile colour |
| `--ik-sky` | sky-blue tile colour |
| `--ik-butter` | butter-yellow tile colour |
| `--ik-lilac` | lilac tile colour |
| `--ik-glow` | pixel heart and link underline colour |
| `--ik-font` | body font |
| `--ik-title-font` | title, enter word and button label font |
| `--ik-speed` | base animation speed |
| `--ik-gap` | space between stacked sections |

Slots: site name, trim glyphs and tagline; the enter word and its subline; the garden link text; the guestbook badge lines; the shrines intro line; each shrine's name, caption, icon glyph and colour modifier (add or remove `<li>` rows freely); the home button's mark and label; the footer note. Every link is `href="#"` in the demo: point them at your own pages.

## Behaviour
No script and nothing stored. CSS only: the heart bobs, the two stars by the enter button twinkle (slower than once a second), the divider stripe slides, the home button gets a slow shine and the footer stars spin. Shrine buttons lift and catch a shine on hover or keyboard focus. With reduced motion all of these loops stop and the hover lifts happen without transitions.

## Accessibility
Everything is a real link in reading order, grouped in labelled sections, with a dashed focus ring on every link. Decorative glyphs (trim, sparks, icons, twinkles, the heart) are `aria-hidden`. Dark plum text sits on pale pastel fills, well above 4.5:1. The column collapses cleanly to 320px with long words allowed to wrap.

## Remix ideas
- "Make it a midnight version: navy polka dots, neon-pastel shrine buttons with a glow, and a crescent moon instead of the pixel heart."
- "Turn the shrine stack into a two-column grid of square 'room doors' on wide screens, keeping one column on phones."
- "Restyle it as a scene-kid portal: black and hot-pink zebra background, chunky outlined title text and star-shaped shrine icons."
