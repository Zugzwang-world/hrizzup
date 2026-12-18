# Shouting heading and ring nav chaos page
A loud, honest, joke-first homepage: a huge shouting title, a picture, warning boxes, a link row, a webring bar, a button to link to, a guestbook and a footer that invites you to steal the code.

## What it is
A starter home page for a chaotic personal site that doesn't care about taste. Acid yellow, hot pink, black checks, Impact headlines, tilted boxes. The humour is silly rather than cruel: the site is about a slice of toast and its war on sandwiches. Everything is invented.

## Seen on
[goooby.neocities.org](https://goooby.neocities.org) - borrows the repeated shouting heading, a picture near the top, a content warning with a work-in-progress note, a long row of text links, a webring page, a button for linking, a guestbook and a footer that welcomes code reuse. Original text and art.

## Anatomy
1. `__title` - kicker, giant title and two shouting banners (pattern `decorated-unicode-headings`)
2. `__picture` - tilted picture with caption (pattern `hero-image`)
3. `__notices` with `__warning` and `__wip` - warning boxes (pattern `notice-warning-boxes`)
4. `__nav` - eight text links (pattern `navbar-button-row`)
5. `__ring` - prev, random, next and ring index (pattern `webring-nav-bar`)
6. `__button` - 88x31 button and code box (pattern `button-wall-88x31`)
7. `__guestbook` - signing form and entries (pattern `guestbook-classic`)
8. `__footer` - reuse invitation (pattern `free-code-snippets-note`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | main background (yellow) |
| `--ik-surface` | white boxes |
| `--ik-text` | ink and outlines |
| `--ik-accent` | pink: title, buttons |
| `--ik-accent-2` | teal: banners, current link |
| `--ik-link` | link colour |
| `--ik-border` | box borders |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-scroll` | reserved for banner speed |

Slots: title words, picture, warnings, link names, ring members (the `sites` array in script.js), footer text.

## Behaviour
Ring buttons step through five invented sites (random never repeats the current one). The guestbook saves up to 30 entries in `localStorage` (`ik:shouting-heading-ring-nav-chaos-page`) on this device only; text is inserted as plain text. The code box selects itself on focus. Reduced motion stops the title shake.

## Accessibility
Real buttons, links and labelled inputs with a thick focus ring. The decorative shouting banners are `aria-hidden`. Text keeps at least 4.5:1 contrast on every colour block.

## Remix ideas
- Swap yellow and pink for a bruised-purple "haunted basement" version.
- Make the ring bar a real iframe page of webrings, as on the old web.
- Quieten it: keep the structure but use pastel colours and a normal-sized title.
