# Entry comment drawers
Diary entries that each hide a comment drawer, loaded on demand as if from an outside comment service.

## What it is
A cosy garden diary where every entry has its own "comments (n)" toggle. Opening one pretends to ask a remote comment post office, then shows sticky-note replies and a small form to add yours.

## Seen on
[humanfinny.neocities.org](https://humanfinny.neocities.org/): per-entry comments on a page of posts, provided by an outside comment service. Ours is an original rebuild of the idea; nothing is fetched and no service is used.

## Anatomy
- `.ik-entry-comment-drawers` - root and tokens
- `__entry` - one post, with `data-entry` naming its thread
- `__toggle` and `__count` - the drawer button and live count
- `__drawer` - status line (`__status`), notes (`__list`, `__item`) and form (`__form`)

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text colour |
| `--ik-accent`, `--ik-rule` | links, buttons, rules |
| `--ik-note` | sticky-note colour |
| `--ik-font`, `--ik-hand` | body and note fonts |
| `--ik-slide` | drawer animation time |

Slots: entries (copy an `<article>`, change `data-entry` and the drawer id), `data-ik-delay` (fake load time in ms), the seed comments in `script.js`.

## Behaviour
Toggling a drawer shows it; the first open waits `data-ik-delay` ms to mimic a remote service. New comments are stored in `localStorage` under `ik:entry-comment-drawers`. To use a real service, replace the delay with a call to it and render its reply. With reduced motion the delay and animations are skipped.

## Accessibility
Toggles are buttons with `aria-expanded` and `aria-controls`; status text is a polite live region; fields have labels. Comment text is inserted as text, never HTML.

## Remix ideas
- Dark terminal look with each comment as a `user@host:` log line.
- Marginalia style: notes pinned to the side of the post like pencil annotations.
- A kawaii version with a heart count and sticker avatars per commenter.
