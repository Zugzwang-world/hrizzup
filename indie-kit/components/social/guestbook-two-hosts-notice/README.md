# Guestbook with two hosts and a notice
A leather-bound visitors' book that offers two guestbook hosts as inline links and pins a note about HTTPS and ad blockers.

## What it is
Instead of embedding one guestbook, the page offers a choice of two hosted ones inside a sentence. Picking one explains how it behaves and shows its open link. A yellow slip pinned to the page warns that both need HTTPS and that an ad blocker may hide the writing box.

## Seen on
Observed on [sneekrealm.neocities.org](https://sneekrealm.neocities.org/): two optional guestbook hosts offered as inline links, with a note about HTTPS and ad blockers. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-guestbook-two-hosts-notice` - root and tokens
- `__cover`, `__crest`, `__title`, `__sub` - the book cover
- `__page`, `__lead` - the paper page and its sentence
- `__host` - the two inline host buttons, styled as links (`data-ik-host`)
- `__detail`, `__last`, `__open` - description, latest entry and open link for the chosen host
- `__slip`, `__check`, `__tip` - the pinned notice with the ad-blocker checkbox

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | serif text and handwriting |
| `--ik-cover`, `--ik-gold` | cover cloth and gilt |
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-link`, `--ik-link-on` | host links and selected state |
| `--ik-slip`, `--ik-slip-ink` | the pinned note |

Slots: cover title, lead sentence, the two hosts (`HOSTS` in `script.js`), the notice text.

## Behaviour
On load it shows the remembered host, or the one named in `data-ik-default`. Clicking a host marks it pressed and writes its description, its latest entry and an open link (swap that `href` for your real guestbook address). The checkbox reveals a tip. Both choices are remembered in `localStorage` under `ik:guestbook-two-hosts-notice:*`. The slip drops in once; reduced motion removes that.

## Accessibility
Host buttons, open link and checkbox are keyboard operable with visible focus; the chosen host is exposed with `aria-pressed`; the description is a polite live region.

## Remix ideas
- A pastel diary with a lock and heart clasp.
- A spooky grimoire with candle-lit pages.
- A modern minimal "two inboxes" card with outline buttons.
