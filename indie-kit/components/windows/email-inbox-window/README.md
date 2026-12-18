# Email inbox window
A three-pane mail window with folders, an unread-aware message list, a reading pane and a write-to-me form for guest messages.

## What it is
An airmail-striped, cream-and-blue mail client. Use it for site updates, a "letters from the owner" page or guest messages: folders on the left, messages in the middle, the open message on the right. Visitors can write a message; it lands in Sent. Unread dots, counts, mark read and delete/restore all work.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-email-inbox-window` - root and tokens
- `__titlebar`, `__toolbar`, `__btn` - title and actions (`data-ik-act`)
- `__folders`, `__folder`, `__badge` - folder column
- `__list`, `__row`, `__pip`, `__from`, `__date`, `__subject` - message list
- `__reader`, `__message`, `__meta`, `__text` - reading pane
- `__compose`, `__field`, `__actions` - the write form
- `__status`, `__count` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-pane`, `--ik-select` | surfaces |
| `--ik-edge` | outlines and hard shadows |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-accent`, `--ik-unread`, `--ik-muted` | unread marks and text |

Slots: the `SEED` array in `script.js` (id, folder, from, subject, date, unread, body lines) and `data-ik-owner` for the owner's name.

## Behaviour
The script draws all panes from an array of messages. Opening a message marks it read; Delete moves it to Trash and Restore brings it back; the form adds a message to Sent. State is kept in `localStorage` under `ik:email-inbox-window`. Nothing is sent anywhere: connect the form to a real mailer or guestbook if you want to receive messages. Nothing animates.

## Accessibility
Buttons everywhere, a labelled listbox, labelled form fields, visible focus outlines, a polite live region for the reader, and Escape to leave the form.

## Remix ideas
- A pastel "letters to a pen pal" folder with envelope icons and wax-seal unread marks.
- A terminal mailbox with a plain list and keyboard shortcuts.
- A news-update inbox where each message is a changelog entry and Reply is hidden.
