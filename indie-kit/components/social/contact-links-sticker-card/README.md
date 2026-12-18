# Contact links sticker card
A taped-on zine card with a big name, a short intro, sticker-style links to video, chat, support and socials, and a sign-my-guestbook line.

## What it is
The "where to find me" block at the top of a personal site, built as a cut-paper collage. Each link is a tilted sticker pill that straightens and lifts on hover.

## Seen on
Observed on [midifreak.online](https://midifreak.online/): an intro block of links to video, chat, support and social profiles plus a sign-my-guestbook link. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-contact-links-sticker-card` - root and tokens
- `__tape` - the strip of tape holding the card
- `__intro`, `__hello`, `__name`, `__bio` - the greeting block
- `__list` and `__link` (`--video`, `--chat`, `--support`, `--social`, `--photos`) - the sticker links
- `__guest`, `__sign`, `__copy`, `__status` - guestbook link and copy-email button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display`, `--ik-hand` | body, name and handwriting fonts |
| `--ik-paper`, `--ik-ink` | card colour and outlines |
| `--ik-pop-1` ... `--ik-pop-5` | sticker colours |
| `--ik-tape` | tape colour |

Slots: greeting, name, bio, each link's label and target, the guestbook link, the `data-ik-copy` text.

## Behaviour
Links are plain anchors (`href="#"` in the demo). The copy button uses the clipboard and falls back to a text selection. It stores nothing. Reduced motion removes the hover transition.

## Accessibility
All controls are real links and buttons with visible focus; icons are `aria-hidden`; the copy result is announced via `role="status"`; the current link uses `aria-current`.

## Remix ideas
- A glossy Y2K dock with chrome pills.
- A muted cottagecore calling card with pressed-flower stickers.
- A terminal "contact.txt" listing with a blinking cursor.
