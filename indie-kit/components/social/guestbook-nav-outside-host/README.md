# Guestbook link to an outside host
A site nav whose Guestbook entry lives on a separate service, with a polite "stepping outside" prompt.

## What it is
Many personal sites keep their guestbook on a free outside service because static pages cannot store signatures. This component dresses that honestly: the Guestbook link carries a dashed outline and an arrow, and pressing it opens a small prompt before leaving. "Take me there" shows a mock of the outside page (plain grey, different fonts) with a back button; "Stay here" closes the prompt. On a real site the Go button would simply be your link.

## Seen on
- [14-4ml.net](https://14-4ml.net/home.html): the guestbook is an entry in the navigation but is hosted on an outside guestbook service. Ours is an original rebuild of the idea, with an invented host and entries.

## Anatomy
- `.ik-guestbook-nav-outside-host` - root site shell
- `__site`, `__logo`, `__nav` - header and navigation; `__guest` is the outside link with `__ext` arrow and `__sr` hidden text
- `__page` - the home content
- `__away` - the mock outside page: `__bar`, `__back`, `__addr`, `__other`, `__entry`, `__plug`
- `__dialog` and `__card` with `__go` and `__stay` - the prompt

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | page and interface fonts |
| `--ik-paper`, `--ik-ink` | page colours |
| `--ik-accent` | accent, current page, button |
| `--ik-nav-bg`, `--ik-nav-text` | navigation bar |
| `--ik-outside-bg` | the outside mock's background |

Slots: all nav links, the welcome text, the dialog text, and the mock host's name and entries.

## Behaviour
Normal nav links move the current-page mark and show the home view. The guestbook link opens the prompt; Go swaps in the mock outside page and Back returns. Escape closes the prompt and Tab stays within its two buttons. Nothing is stored. Reduced motion removes the prompt's slide-in.

## Accessibility
The link text includes "(opens on another site)" for screen readers. The prompt is an `aria-modal` dialog, focus moves into it and returns afterwards.

## Remix ideas
- A pixel-art "door" that opens in the nav instead of a prompt.
- A retro browser-window frame around the outside page mock.
- Skip the prompt and show a small "leaves the site" badge on hover only.
