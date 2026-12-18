# Guestbook (classic)
A parchment guestbook with a sign-in form and a scrolling list of entries that really saves in your browser.

## What it is
The staple of every early personal site: a form, a "sign the book" button and a list of well-wishers, newest first. This one is dressed as a lighthouse keeper's ledger.

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - Guestbook entry in the nav, hosted on an outside guestbook service.
- [bmh.neocities.org](https://bmh.neocities.org/) - Guestbook link to an external guestbook service.
- [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home) - Link to an external guestbook.
- [displayman.neocities.org](https://displayman.neocities.org/) - Guestbook with sign and view buttons and a comment box.
- [freckleskies.neocities.org](https://freckleskies.neocities.org/home) - 'sign my' guestbook link to an outside service.
- [incessantpain.neocities.org](https://incessantpain.neocities.org/) - Text link to an external guestbook.

## Anatomy
- `.ik-guestbook-classic` - root section and token holder
- `__title`, `__intro` - heading and welcome line
- `__form` with `__label`, `__input`, `__textarea` and `__btn` - the sign-in form
- `__count` - polite live count of signatures
- `__list` and `__entry` (`__meta`, `__who`, `__when`, `__text`) - the entries

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-accent` | title and name colour |
| `--ik-border`, `--ik-rule` | frame and divider colours |
| `--ik-field-bg` | input background |
| `--ik-btn-face`, `--ik-btn-light`, `--ik-btn-dark` | bevelled buttons |

Slots: title, intro, the seed entries, and `data-ik-max` (entries kept).

## Behaviour
Submitting adds an entry at the top (text is inserted as plain text, never HTML), updates the count and saves the new entries in `localStorage` under `ik:guestbook-classic`. A real site would post to a server instead. Reduced motion removes the fresh-ink highlight.

## Accessibility
Every field has a label, buttons are real buttons with a visible focus outline, the count is `aria-live="polite"`. Text contrast is well above 4.5:1.

## Remix ideas
- A graveyard ledger in black and bone for a spooky fan page.
- Pastel notebook-paper version with heart bullets for a kawaii site.
- Retro Win95 grey dialog with a title bar and a "Close" button.
