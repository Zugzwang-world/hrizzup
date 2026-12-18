# Why-a-website FAQ (notebook page)
A taped-in ruled notebook page of pastel Q-and-A folds explaining why someone keeps their own website, with a tutorials link at the foot.

## What it is
A small manifesto dressed as an FAQ: a sheet of ruled paper with a red margin line and a strip of washi tape, holding question folds in four pastel colours. Each question opens to an answer with a round "A" badge, so a personal-site owner can explain why they bother with a site at all and point newcomers to a beginner tutorials page. No script: it runs on native `details` and `summary`.

## Seen on
- [slushiecafe.neocities.org](https://slushiecafe.neocities.org): a question-headed section in the middle of the home page made the case for keeping a personal site (an art hub, a backup for social media, a nudge to build your own). Ours is an original rebuild of that idea, with our own art, code and words.

## Anatomy
- `.ik-why-own-site-faq-notebook`: the ruled paper sheet (the margin line is its `::before`).
- `__tape`: the strip of tape across the top edge.
- `__head`, `__kicker`, `__title`: the small lead-in line and the big question.
- `__list`: the stack of folds; each `__item` is a `details` with a colour modifier (`--pink`, `--mint`, `--lemon`, `--lilac`).
- `__q`: the `summary` strip with a `__badge`, the `__q-text` and a `__toggle` (+ or minus).
- `__a`: the answer, with `__badge --a` and `__a-text`.
- `__foot`, `__link`, `__sign`: the tutorials link and the sign-off.

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | body and question font |
| `--ik-title-font` | heading, badge and sign-off font |
| `--ik-text-size` | base text size |
| `--ik-paper` | page and answer background |
| `--ik-rule` | ruled line colour |
| `--ik-margin-line` | margin line colour |
| `--ik-ink` | text, borders and hard shadows |
| `--ik-accent` | kicker, Q badge, link and focus colour |
| `--ik-q1` to `--ik-q4` | the four question strips (q3 also the A badge, q4 the tape) |

Slots: the kicker line, the title question, any number of question and answer pairs (add `open` to the ones that start unfolded), the tutorials link text and target, and the sign-off.

## Behaviour
No JavaScript and nothing stored. Clicking or pressing Enter or Space on a question unfolds its answer and turns the + into a minus. Nothing animates, so reduced motion changes nothing.

## Accessibility
Each question is a real `summary`, so it is reachable with Tab, toggles from the keyboard and is announced as expanded or collapsed. The Q and A badges and the toggle sign are hidden from screen readers. Focus shows a dashed outline. Text colours keep at least 4.5:1 contrast on the paper and on every strip.

## Remix ideas
- "Make it a cork board: each question a different index card pinned at a slight angle with a pushpin."
- "Turn it into a dark terminal page: green monospace questions with a blinking-free `>` prompt instead of the Q badge."
- "Swap the notebook for a vintage school report card with typewriter answers and a gold star on the last question."
