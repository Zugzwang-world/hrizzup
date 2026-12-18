# LCD-green handheld review home page
A one-console game review archive in four LCD greens: drawn handheld banner, text nav, button wall, highlights, update log and FAQ with counter.

## What it is
A complete home page for a single-subject review site: one person working through every game for an invented pocket console, the Brickette. Everything sits in one centred column on a dark dot-matrix backdrop, coloured like an old unlit handheld screen. Swap the console for anything you collect (tapes, board games, cereal boxes) and it still works.

## Seen on
- [thegameboyabyss.neocities.org](https://thegameboyabyss.neocities.org): borrowed the single-column order (banner, text nav, badge strip, heading and intro, three highlights, feed link, dated updates, divider, question-led about sections) and the cosy, self-mocking review-archive mood. All names, text and art here are invented.

## Anatomy
Root `.ik-lcd-green-review-column` is the page shell. Sections in order, with the kit pattern each one matches:

1. `__banner` (`__shell`, `__screen`, `__blob`, `__pad`, `__ab`, `__masthead`, `__logo`, `__tagline`): drawn handheld and site name. Pattern: `header-image-banner`.
2. `__nav`: bracketed text link row. Pattern: `navbar-button-row`.
3. `__welcome`: one-line greeting. Pattern: `welcome-strapline`.
4. `__buttons` with `__badge` and `__badge--moss|berry|sky|ink|sun`: 88x31 friend badges in CSS. Pattern: `button-wall-88x31`.
5. `__hero` (`__title`, `__saving`, `__cart`, `__bar`): big heading, intro and a little saving loop. Pattern: `about-me-card`.
6. `__highlights` with `__pick`: three featured posts. Pattern: `featured-post-links`.
7. `__feed` with `__feed-icon`: feed link. Pattern: `follow-feed-buttons`.
8. `__updates` (`__older`, `__more`): dated log with an older-updates toggle. Pattern: `changelog-update-log`.
9. `__divider`: pixel diamonds on a rule. Pattern: `divider-pixel-set`.
10. `__faq` (`__counter`, `__digits`): question headings, answers and a view counter. Pattern: `faq-block`.
11. `__footer`: repeat link row and small print. Pattern: `footer-link-bar`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-screen` | main page green |
| `--ik-screen-2` | banner, highlight and button green |
| `--ik-ink` | darkest green for text and outlines |
| `--ik-shade` | mid green for links and dashes |
| `--ik-shell` | drawn console shell grey |
| `--ik-berry` | accent for buttons, dates and focus |
| `--ik-paper` | pale panel background |
| `--ik-font-body` | body text font |
| `--ik-font-head` | headings, nav and digits font |
| `--ik-col` | maximum column width |
| `--ik-speed` | speed of the hop and saving loops |

Slots: site name and tagline, nav links, welcome line, friend badges, heading and intro, three highlights, feed link, update entries (visible and older), FAQ questions and answers, counter start (`data-ik-count` on the root), footer links and small print.

## Behaviour
- The "older updates" button shows or hides the older list and updates its label.
- The counter shows `data-ik-count` plus this browser's own page loads, stored in `localStorage` under `ik:lcd-green-review-column:views` (inside try/catch; it falls back to +1).
- CSS loops: the little screen creature hops, the divider diamonds hop and the saving bar fills in steps. Reduced motion stops all three and leaves the bar part-filled.

## Accessibility
Real links and buttons with a dashed berry focus ring; the toggle uses `aria-expanded` and `aria-controls`; the drawn console and divider are `aria-hidden`; the saving art has an `aria-label`; the counter is in an `aria-live` region. Text contrast stays above 4.5:1 on every panel.

## Remix ideas
- "Make it a cassette-tape review archive: brown and cream tokens, a drawn tape deck in the banner, and the badges as tape labels."
- "Turn it into a night-mode version: swap the greens for amber-on-black like an old terminal and make the counter glow."
- "Use it for a board-game collection: replace the handheld with a drawn dice cup and the saving bar with a rolling die."
