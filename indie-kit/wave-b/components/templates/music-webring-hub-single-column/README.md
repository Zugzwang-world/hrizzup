# Music webring hub home page
A music webring's home page in one centred column: spinning-disc logo, pipe menu, shouty join heading, buttons to grab, a definition and a ring widget.

## What it is
A starter home page for a small webring (here an invented one for anything to do with music). Everything sits in one bordered column, split up by chrome rules, the way hand-made ring hubs often look: logo on top, a text menu, a loud "join us" heading, a short friendly intro, the ring's 88x31 buttons with their code, a jokey definition of what a webring is, the founding date, credits, a working prev / random / next ring widget and a small free-host footer.

## Seen on
- [cdring.neocities.org](https://cdring.neocities.org): borrowed the single ruled column and its order of sections (logo, pipe menu, join heading, intro, button showcase, definition, founding note, credits, ring link, host footer) and its plain, sincere mood. All names, text and art here are new.

## Anatomy
Root: `.ik-music-webring-hub-single-column`, the whole page shell. Sections in order:

| Part | What it holds | Kit pattern |
|---|---|---|
| `__logo` (`__logo-link`, `__disc`, `__wordmark`, `__tagline`) | two CSS discs spinning round a chrome wordmark, and a tagline | logo-banner-graphic |
| `__rule` | chrome horizontal rule between groups | plain-rule-divider |
| `__nav` | pipe-separated text links, current page marked | pipe-text-nav |
| `__join` (`__shout`, `__note`) | all-caps join heading flanked by bobbing notes | flanked-shout-heading |
| `__intro` (`__heading`) | "what is it??" heading and paragraph | ring-intro-blurb |
| `__buttons` (`__button-table`, `__button-cell`, `__btn`, `__btn--scroll`, `__code-toggle`, `__code`, `__copy`) | two CSS 88x31 buttons in a two-cell table, artist credit, show and copy code | buttons-88x31-set |
| `__explainer` (`__definition`) | quoted dictionary-style definition | dictionary-definition |
| `__founded` | start date line | founded-date-note |
| `__credits` | manager and ring script | credits-list |
| `__widget` (`__ring`, `__ring-btn`, `__ring-readout`, `__ring-site`, `__ring-count`) | prev, random, next through the members | webring-nav-bar |
| `__footer` (`__host-btn`) | host button, free home page link, small print | footer-link-bar |

## Customise
| Token | What it changes |
|---|---|
| `--ik-bg` | page column background |
| `--ik-ink` | body text colour |
| `--ik-muted` | small print, captions and pipes |
| `--ik-link` | link colour and disc sheen |
| `--ik-head` | join heading, wordmark accent and focus ring |
| `--ik-accent` | section headings, rules and disc sheen |
| `--ik-silver` | borders, chrome wordmark and buttons |
| `--ik-font-body` | body text font |
| `--ik-font-head` | display font for the logo, heading and buttons |
| `--ik-font-mono` | typewriter font for the menu, headings and code |
| `--ik-col-w` | maximum width of the column |
| `--ik-btn-scale` | how big the 88x31 buttons are shown |
| `--ik-spin-time` | how long one turn of the logo discs takes |

Content slots: the wordmark and tagline; the menu links; the join heading; the intro paragraph; the two buttons, the artist credit and the code snippet; the definition and its source line; the founding date; the credits; the member list in `data-ik-members` (comma-separated); the footer.

## Behaviour
- **Show the code** toggles the snippet box; **copy it** uses the clipboard when allowed, otherwise selects the snippet and says how to copy it. The message clears after a moment.
- The ring widget steps through `data-ik-members`: prev and next wrap round, random never picks the current one. The position is remembered in `localStorage` under `ik:music-webring-hub-single-column:pos` (inside try/catch).
- The logo discs spin, the heading's notes bob and the second button's text scrolls, all in CSS. Reduced motion stops all three.

## Accessibility
Every control is a real link or button with a dashed focus ring. The code toggle sets `aria-expanded` and `aria-controls`; copy messages and the ring readout are in polite live regions. The discs, notes and button art are hidden from screen readers, and each button link has a plain label. Text is light on a dark navy column, well above 4.5:1.

## Remix ideas
- "Make it a cassette-tape ring: swap the discs for tiny spinning reels, a beige and brown palette and a typewriter wordmark."
- "Turn it into a goth music ring: black column, deep red accents, a gothic serif wordmark and bat-shaped notes."
- "Make it a cheerful pastel bubblegum-pop ring with pink rules, rounded bubble letters and a heart-shaped random button."
