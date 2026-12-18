# Comments thread
A nested comment thread with inline reply forms, dashed thread lines and a zine-photocopy look.

## What it is
Blog-style comments where each comment can be answered, and answers nest under it with a dashed guide line. The author gets a little red badge.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [humanfinny.neocities.org](https://humanfinny.neocities.org/) - Per-entry comments on the Cool Stuff pages through an outside comment service.

## Anatomy
- `.ik-comments-thread` - root and token holder
- `__title` - highlighted heading
- `__list` / `__item` - nested lists, one `<li>` per comment (`data-ik-id` names it)
- `__comment` with `__head` (`__name`, `__badge`, `__ago`), `__body`, `__reply`
- `__form` - the top-level comment form; `__form--reply` the inline reply form

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and label fonts |
| `--ik-paper`, `--ik-ink`, `--ik-muted` | colours |
| `--ik-line` | borders and the hard shadow |
| `--ik-hi` | highlighter on the heading |
| `--ik-accent` | reply links and author badge |
| `--ik-indent` | how far replies step in |

Slots: post title, the seed comments, `data-ik-depth` (deepest nesting that still offers "reply").

## Behaviour
"reply" opens (or closes) a small form under that comment; posting nests the new comment under it. New comments are plain text, stored in `localStorage` under `ik:comments-thread` and rebuilt on load. A real site would save them to a server. Reduced motion removes the form's drop-in.

## Accessibility
Buttons and inputs are native and labelled, focus moves into a new reply form, and the thread is plain nested lists a screen reader can walk.

## Remix ideas
- A forum look with avatars and timestamps in a bevelled grey table.
- Chat-bubble indentation in soft pastels for a cosy blog.
- Terminal-style `>>` quoting with green-on-black text.
