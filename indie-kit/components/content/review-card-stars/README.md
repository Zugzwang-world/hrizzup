# Review card with stars
A newspaper-style review card with a drawn poster, star score, verdict lines and a working star picker for visitors.

## What it is
A single review: the thing reviewed, your star score, a few honest paragraphs and a little "your turn" picker so visitors can score it too. The look is a newsprint clipping with a drop cap, a double rule under the headline and a poster drawn from CSS shapes.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [tatsumoto.neocities.org](https://tatsumoto.neocities.org/) - Feature sections: Free forever, Mass immersion, Anki decks, community.

## Anatomy
- `.ik-review-card-stars` - root, tokens, `data-ik-max` (informational)
- `__masthead` - black strip
- `__poster` - CSS art (`__moon`, `__bus`, `__road`, `__poster-text`)
- `__main` - `__kind`, `__title`, `__stars`, `__text`, `__verdict`
- `__vote` - fieldset with `__pick` (radio inputs plus star labels), `__readout` and `__clear`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and headline fonts |
| `--ik-paper`, `--ik-ink` | paper and ink |
| `--ik-accent` | stars, kicker, drop cap |
| `--ik-star-off` | empty stars |
| `--ik-poster-1`, `--ik-poster-2` | the poster's two main colours |
| `--ik-rule` | border colour |

Slots: the review copy, the filled and empty stars in `__stars` (the `i` marks empty ones) and the aria-label.

## Behaviour
Picking a star writes a sentence into the status line and stores the choice in `localStorage` under `ik:review-card-stars:<n>`. Clear removes it. The picker is only a toy; a real site would send the score to a server.

## Accessibility
Radio inputs give arrow-key support and a focus ring on the chosen star; the status line is a live region. The static score is spelled out in an `aria-label` and as "4 / 5" text.

## Remix ideas
- A glossy "game review" card with a numeric out-of-ten score on a badge.
- A pastel kawaii version with heart ratings and sticker poster.
- A terminal-style `rating: ****-` line in green on black.
