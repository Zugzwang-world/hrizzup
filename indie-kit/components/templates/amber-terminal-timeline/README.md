# Amber terminal timeline (home page)
A web 1.0 "personal entertainment terminal" page in amber on black, with a dated timeline, a file index and a block-letter logo footer.

## What it is
A plain, text-forward home page for someone who writes long letters and keeps notes. A small working console lets visitors type commands like `history` or `guestbook` to jump around, and toggle scanlines or a 1024x768 view.

## Seen on
[exo.pet](https://exo.pet): borrows its structure and mood only (a single text column framed as a terminal: nav, warning box, "before you follow", dated long prose, guestbook links, ASCII footer, a 1024x768 note). All copy and art are original.

## Anatomy
1. `__header` - system line, title, nav, copyleft note (`navbar-button-row`)
2. `__warning` - boxed photosensitivity notice (`notice-warning-boxes`)
3. `__intro` - who I am
4. `__follow` - "before you follow" list (`before-you-follow-block`)
5. `__timeline` - three dated entries (`timeline-vertical`)
6. `__index` - file list with leaders (`link-directory-categorized`)
7. `__guestbook` - sign and read links (`guestbook-classic`)
8. `__console` - prompt, output and toggles
9. `__footer` - 1024x768 badge and ASCII logo (`badge-best-viewed`, `ascii-art-banner`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | screen and panel backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-dim` | amber, bright and dim text |
| `--ik-border` | rules and boxes |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-measure` | page width |
| `--ik-scan` | scanline colour |

Swap the three colour tokens for green or white-on-blue to change the whole phosphor.

## Behaviour
Commands: help, warning, history, index, guestbook, crt, 1024. Scanlines are remembered in `localStorage` (`ik:amber-terminal-timeline:crt`). Reduced motion stops the cursor blink and uses instant scrolling.

## Accessibility
Labelled prompt, status line for command output, real links, toggles with `aria-pressed`, visible focus; the ASCII logo is hidden from screen readers.

## Remix ideas
- Green phosphor with a vertical-hold wobble on page change.
- A paper-tape version on cream with typewriter fonts.
- Replace the console with a tiny text adventure about the owner's flat.
