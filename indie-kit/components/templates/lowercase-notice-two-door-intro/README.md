# Lowercase intro with notices and two doors
A warm, casual single-column welcome page that tells visitors what to expect, then offers two ways in.

## What it is
A whole home-page template for a small personal site: two cause buttons, a drawn banner, a lowercase hello, content and accessibility notes, a please-don't-repost note with a "?" explainer, a dotted rule and two doors (the full tour or the shortcut), plus a short updates list and footer.

## Seen on
- [bondiaries.neocities.org](https://bondiaries.neocities.org): borrowed the top-down order and the friendly, accessibility-minded mood with its two-door entry; ours is an original rebuild with invented text and art.

## Anatomy
1. `__buttons` – two 88x31 cause buttons (`badge-best-viewed`)
2. `__banner` – inline SVG hill banner (`badge-best-viewed` header art)
3. `__title` – lowercase h1
4. `__intro` – who and what
5. `__notice` – rating, no flashing, accessibility invite (`notice-warning-boxes`)
6. `__follow` – no-repost request with `__why` disclosure (`before-you-follow-block`)
7. `__rule` – dotted divider
8. `__doors` – big ENTER versus shortcut (`two-path-entry`)
9. `__inside` – shelf of four drawn zine covers, each a link (added by us; no pattern in the notes)
10. `__updates` – three dated lines
11. `__footer` – stamp and visitor count

## Customise
| Token | Use |
|---|---|
| `--ik-page` | page paper |
| `--ik-ink` | body text |
| `--ik-muted` | secondary text |
| `--ik-accent` | headline, big door |
| `--ik-accent-2` | notices, small door |
| `--ik-border` | frame and rules |
| `--ik-soft` | notice fill |
| `--ik-sun` | door knobs |
| `--ik-font` | body font |
| `--ik-font-hand` | headings |
| `--ik-size` | base size |

Slots: cause buttons, banner art and name, title, intro paragraphs, notice items, no-repost text and explanation, door labels, zine covers and titles, updates, footer.

## Behaviour
The "?" button toggles the explanation and updates `aria-expanded`. Nothing is stored. Doors and zine covers lift slightly on hover; reduced motion removes that.

## Accessibility
All controls are real links and buttons with visible focus; text meets 4.5:1 contrast; no flashing.

## Remix ideas
- "Make it a midnight-blue version with star dots instead of hills."
- "Turn the two doors into a pair of hand-drawn wooden signposts."
- "Give it a typewriter look: monospace, cream paper and red stamp-ink notices."
