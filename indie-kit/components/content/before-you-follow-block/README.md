# Before you follow block
An admit-one ticket stating who is welcome, who should skip, and a few personal boundaries before someone follows or messages you.

## What it is
A friendly gate for a profile or about page: what you post, who will enjoy it, who should skip it and how you like to be contacted.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bondiaries.neocities.org](https://bondiaries.neocities.org/) - Bold request not to repost the site, with a ? link to FAQ text.
- [exo.pet](https://exo.pet/) - Section headed 'before you follow'.
- [lupinus.neocities.org](https://lupinus.neocities.org/) - Site manifesto section titled why it's political.

## Anatomy
- `.ik-before-you-follow-block` - the ticket and token holder
- `__top` with `__admit`, `__title`, `__intro`
- `__cols` holding two `__col` panels (`--yes`, `--no`), each with `__head` and `__list`
- `__boundaries` with `__sub` and `__tags`/`__tag` pills
- `__foot` - calls to action

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and title fonts |
| `--ik-ticket`, `--ik-ticket-dark` | ticket paper and edge |
| `--ik-text`, `--ik-ink` | text, title and pills |
| `--ik-yes`, `--ik-yes-bg` | welcome panel |
| `--ik-no`, `--ik-no-bg` | skip panel |

Slots: all lists, tags and the intro.

## Behaviour
Static, no script, no motion.

## Accessibility
Real headings and lists, high-contrast text on each panel, meaning carried by the headings as well as the colours.

## Remix ideas
- A "terms of service" scroll in Gothic blackletter.
- A club membership card with a hole-punch.
- A pastel sticker-sheet version with a mascot holding each rule.
