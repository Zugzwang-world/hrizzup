# Notebook index with ideas map and forbidden archives
A notebook index of text links, with an Ideas Map and a joke sealed section.

## What it is
A table-of-contents style menu on ruled paper, links joined to page numbers by dotted leaders. One entry, "Forbidden Archives", is a button that politely refuses with a different excuse each time.

## Seen on
[bungles.net](https://bungles.net/): plain text links including an Ideas Map and a joke Forbidden Archives. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-ideas-map-forbidden-links` - root nav
- `__kicker` - the index title
- `__list`, `__link`, `__n`, `__dots`, `__pg` - rows
- `__link--map`, `__link--forbidden` - the two special entries
- `__denied` - the refusal message

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-ink` | page and text colour |
| `--ik-accent` | numbers, margin and hover colour |
| `--ik-rule` | inner border |
| `--ik-size` | link size |

Slots: kicker, link names, page numbers, refusal lines in `script.js`.

## Behaviour
Clicking Forbidden Archives shows the next refusal line with a short shake. Nothing is stored. Reduced motion removes the shake.

## Accessibility
Ordered list of real links and a real button; the message uses `role="status"`.

## Remix ideas
- A library card catalogue drawer.
- A treasure map with dotted trails instead of leaders.
- A dark terminal man-page index.
