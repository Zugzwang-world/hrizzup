# Oddities cabinet home page (centred column)
Cosy one-column home page like a curio cabinet: brass-plate headings, a badge to take, a pettable snail, a friend link and a sign-off.

## What it is
A complete, short personal home page set in one centred parchment column inside a dark wood frame, on a walnut wall.
Each section is a "drawer" with a brass label plate for a heading. It is written for an invented collector of
old-web curiosities (Wren, of "moth & marble") and is meant to be filled with your own things: swap the words,
redraw the 88x31 button, rename the pet.

## Seen on
- [spiritcellar.neocities.org](https://spiritcellar.neocities.org): borrowed the short, warm single-page order of a curiosities home page (greeting, about, badge to take, credit and update note, a pet to comfort, a friend link, thanks, disclaimer). Everything here is new: name, words, pet and art.

## Anatomy
Sections in order, each with the kit pattern it corresponds to:

| Section | Class | Kit pattern |
|---|---|---|
| Header: tagline, title, hello | `__header` (`__tagline`, `__title`, `__welcome`) | decorated-unicode-headings |
| About blurb | `__about` | about-me-card |
| Badge with copyable code | `__badge` (`__button88`, `__code`, `__copy`, `__copy-status`) | link-back-button-code |
| Signature line | `__signature` (inside `__badge`) | signature-squiggle |
| Last-updated note | `__updated`, `__stamp` (inside `__badge`) | last-updated-stamp |
| Pettable pet | `__pet` (`__terrarium`, `__snail`, `__hearts`, `__pat`, `__mood`, `__count`) | virtual-pet |
| Pet maker credit | `__credit` (inside `__pet`) | credits-list |
| Best-friend call-out | `__friends` (`__friend-button`) | neighbours-affiliates-list |
| Thank-you line | `__thanks` | webmaster-says-box |
| Small-print disclaimer | `__footer` | footer-link-bar |

Shared parts: `__plate` (brass label heading), `__pair` (puts badge and pet side by side when there is room),
`__small`, `__sr` (screen-reader-only text). The modifier `--wiggle` is added for a moment when the pet is cared for.

## Customise
| Token | What it sets |
|---|---|
| `--ik-wood` | cabinet wood: section borders and pet glass frame |
| `--ik-wood-dark` | dark wood: outer frame, shadow and footer |
| `--ik-paper` | parchment page colour |
| `--ik-ink` | main text colour |
| `--ik-accent` | links, stamp and signature colour |
| `--ik-brass` | brass plates and button faces |
| `--ik-brass-dark` | brass edges, screws and rules |
| `--ik-moss` | moss on the snail and terrarium ground |
| `--ik-moss-dark` | friend button and deep moss |
| `--ik-heart` | heart colour |
| `--ik-font-body` | body text font |
| `--ik-font-head` | title, plates and signature font |
| `--ik-gap` | space between drawers |
| `--ik-float-time` | how long a heart floats up |

Content slots: tagline, title and hello; the about paragraph; the button art, its code and the take-it note;
the signature; the update date; the pet's name (`data-ik-pet-name` on the root), intro, button labels and
maker credit; the friend's blurb and button; the thanks line; the footer disclaimer. Mood lines live at the top
of `script.js` and use `{name}` for the pet's name.

## Behaviour
- **copy code** selects the badge snippet and copies it with the clipboard API; the result ("copied!" or a
  copy-by-hand hint) appears next to the button.
- **pat the shell** and **offer a lettuce leaf** add one to a kindness count, wiggle the snail, float a heart or
  clover and move the mood line on through five moods. The count is kept in `localStorage` under
  `ik:oddities-cabinet-centered-column:kindness` (inside try/catch, so it simply resets when storage is blocked).
- The snail bobs gently in CSS. With reduced motion there is no bob, no wiggle and no floating symbols; the count
  and mood still update. No sound.

## Accessibility
All controls are real buttons, links and a labelled read-only textarea, with dashed focus outlines. The snail is
an SVG with a text label; the floating hearts are hidden from screen readers, while the mood line and copy
result are polite live regions. Text meets 4.5:1 on its background, and the page folds to one column at 320px.

## Remix ideas
- "Make it a haunted apothecary: black lacquer wood, green glass plates, and a pet ghost-in-a-jar you comfort with candles."
- "Turn it into a seaside shell cabinet: driftwood frame, sea-glass blue tokens, and a hermit crab that comes out when patted."
- "Give it a 1-bit Mac look: white paper, black dithered frame, pixel plates and a monochrome pet blob."
