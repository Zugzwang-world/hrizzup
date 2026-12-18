# Anime fan page with stamps, quiz and poll (home page)
A pastel single-column fan page starter with stamps, a quiz, a poll and a webring footer.

## What it is
Everything a cartoon fan page needs: intro, buttons, currently lists, 99x56 stamps, a two-question quiz, a poll, a parrot protection widget, a change log and webring badges.

## Seen on
[isntreal.neocities.org](https://isntreal.neocities.org): borrows the single-column order and personal fan mood. Names, art and words here are invented.

## Anatomy
- `__intro` - hello text
- `__buttons` - site buttons (nav)
- `__currently` - watching and working-on lists (currently-widget)
- `__stamps` - six 99x56 stamps (stamps-99x56-set)
- `__quiz` - which-stamp-are-you (quiz-personality)
- `__poll` - vote and results (poll-vote-widget)
- `__parrot` - protection badge with rotating fact (new:parrot-protection-badge)
- `__log` - dated changes (changelog-update-log)
- `__rings` - fanlistings and webring (cliques-fanlistings)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings, links |
| `--ik-border` | dotted frames |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Stamps take `--c`, `--h`, `--k` (backdrop, hair, outfit) per item.

## Behaviour
Poll votes are saved in `localStorage` (`ik:anime-stamp-quiz-poll-column:poll`); the quiz picks a result from the two answers; the parrot button cycles facts. Reduced motion removes the bar growth.

## Accessibility
Real radio groups, buttons and links with visible focus; results are announced.

## Remix ideas
- Recolour to night-sky blues with star stamps.
- Turn the stamps into a row of pixel pets.
- Swap the quiz for a "which season are you" with four results.
