# Bilingual notebook with milestone log
A Japanese-first, ruled-paper home page full of small sections.

## What it is
A long, information-dense fan-guide page: today's word, an update log, a view-milestone log with a ranking table, a small quiz, a webring block, a contact table and a link list styled as a menu. English glosses sit beside the Japanese headings.

## Seen on
[3599.neocities.org](https://3599.neocities.org): borrows the structure and mood only (many text-driven sections in a column). All copy and design here are invented.

## Anatomy
1. `__header` - title block
2. `__word` - daily one-word message from an editable list (daily-message-textfile)
3. `__updates` - dated update list (changelog-update-log)
4. `__milestones` - counter, milestone dates, ranking table (view-milestone-log)
5. `__quiz` - two-question personality quiz (quiz-personality): the two questions sit side by side on wide screens, and the result line shows a short bilingual hint until you answer (reset brings the hint back)
6. `__menu` - link list as a restaurant menu (link-directory-categorized)
7. `__ring` - previous, random, next (webring-nav-bar)
8. `__contact` - two-column table (contact-links-card)
9. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-text` | paper, boxes, text |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | pen colours and outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-line`, `--ik-marker` | ruled lines, highlighter |

Slots: the words list (`data-ik-words`, separated by `|`), log entries, quiz answers in `script.js`.

## Behaviour
The word changes by day. The count button adds a view and, at every 500, adds a dated row to the milestone table. Count is kept in `localStorage` under `ik:bilingual-notebook-milestone-log-column`. Quiz and ring work offline. No animation.

## Accessibility
Captioned tables, labelled radios, polite result text, visible focus.

## Remix ideas
- Dark blackboard version with chalk colours.
- Swap Japanese copy for your own language and keep the glosses.
- Make the menu a train timetable.
