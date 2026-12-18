# Cosy tea-break accessible column
A warm, text-first personal home page with a visible skip link and display toggles in the footer.

## What it is
A starter page for a writer or hobbyist who wants a quiet front door that anyone can read comfortably. It has a centred column, a nav in four small clusters, short sections and three switches: dark mode, a vivid "radioactive" mode and an easy-read font.

## Seen on
- [skep.place](https://skep.place) - borrows its structure and mood: one centred column with a skip link, clustered nav, small-headed sections and footer display toggles. Ours is an original rebuild with an invented author.

## Anatomy
1. `__skip` - visible "jump to navigation" link (`skip-to-nav-link`, a new kit pattern)
2. `__header` - cup drawing, title and tagline on a little tea tray card with a scalloped gingham cloth edge
3. `__nav` - four link clusters (`navbar-button-row`)
4. `__updates` - recent updates with an RSS link (`changelog-update-log`)
5. `__listening` - album art and credits, no player (`now-playing-card`), then `__tracks`, three earlier plays with weekdays (`recent-tracks-list`)
6. `__cheers` - short positive notes, a plain list
7. `__contact` - email shown on request (`contact-links-card`)
8. `__footer` - display switches (`site-settings-panel`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card colours |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | links, focus |
| `--ik-border` | rules |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-spacing` | line height |

Slots: tagline, nav labels, updates, the album block, cheers, the address pieces in `script.js`, and the toggle labels. Each toggle is a `data-ik-*` value on the root, so adding a fourth mode means one new token block.

## Behaviour
Switches set `data-ik-scheme`, `data-ik-glow` and `data-ik-font` on the root and are remembered in `localStorage` (`ik:cosy-tea-break-accessible-column`); the first visit follows the system dark preference. The skip link moves focus to the first nav link. The email address is built when the button is pressed. Reduced motion stops the steam and colour fade.

## Accessibility
The skip link is always visible. Headings are in order, nav and sections are labelled, switches use `aria-pressed`, and focus rings are thick. The easy-read option widens letter and line spacing in a wide system font (swap in a dyslexia-friendly font file if you host one).

## Remix ideas
- Make it a bakery's weekly notes with a seasonal colour switch.
- Add a "reading time" tag on each writing and an archive year picker.
- Replace the cup with a hand-drawn houseplant that grows by month.
