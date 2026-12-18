# Mailbox (leave a letter)
A roadside mailbox widget: write a letter, post it, watch the flag go up, then open the box to read what visitors left.

## What it is
A friendly contact form dressed as a mailbox. The letter is written on ruled paper; when posted, the slot gulps and the flag swings up. The site owner can open the box to see the letters.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [itinerae.shop](https://itinerae.shop/) - Contact form with name, email, url and message.

## Anatomy
- `.ik-mailbox-leave-letter` - root and tokens
- `__scene` with `__box` (`__flag`, `__body`, `__slot`, `__name`, `__post`) and `__count`
- `__desk` with `__title`, `__sub`, `__form`, `__row`, `__btn`, `__status`
- `__letters` - the list of read letters, hidden until the box is opened
- modifiers on root: `--full` (flag up) and `--sending`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | serif text and handwriting |
| `--ik-paper`, `--ik-text` | page colours |
| `--ik-box`, `--ik-box-dark` | mailbox colours |
| `--ik-flag` | flag and buttons |
| `--ik-wood` | post |
| `--ik-line` | ruled lines |
| `--ik-slide-time` | animation length |

Slots: the name on the box, intro text and the letter prompt.

## Behaviour
Posting stores the letter (up to 12) in `localStorage` under `ik:mailbox-leave-letter` after a short animation, raises the flag and updates the count. "Open the box" lists the letters. Real sites should send the letter to a server instead. Text is shown with `textContent`. Reduced motion posts instantly.

## Accessibility
All fields are labelled. The open button has `aria-expanded`. The count and status are live regions. The ruled-line background stays behind high-contrast dark blue text.

## Remix ideas
- A glowing cyber post-pod with a green LED instead of a flag.
- A hand-drawn village postbox with snail mail stamps.
- A haunted mailbox where letters arrive in dripping handwriting.
