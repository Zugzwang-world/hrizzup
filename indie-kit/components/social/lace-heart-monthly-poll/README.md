# Lace heart monthly poll
A lace-edged "poll of the month" with pill options, a heart vote button and striped result bars that remember your vote.
## What it is
A self-hosted stand-in for the free embedded poll many personal sites put on the home page:
one question, a few options, results after you vote.
## Seen on
- [nyaa.neocities.org](https://nyaa.neocities.org/): a monthly poll embedded on the home page. Ours is an original rebuild of the idea, with our own code, art and text.
## Anatomy
- `.ik-lace-heart-monthly-poll`: the form (root), carries `data-ik-votes`
- `__month`: small month line
- `__set`, `__q`, `__opt`: fieldset, question and options
- `__actions`, `__btn`, `__btn--ghost`: vote and reset
- `__results`, `__track`, `__fill`: result bars
## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | card background |
| `--ik-ink` | text |
| `--ik-accent` | buttons, highlights |
| `--ik-soft` | options and scallops |
| `--ik-lace` | lace border |
| `--ik-bar` | bar stripe |
| `--ik-font-head` | question font |
| `--ik-font-body` | body font |
| `--ik-speed` | bar fill time |

Slots: month line, question, options, starting vote counts.
## Behaviour
Voting adds your vote to the starting counts and shows percentages with filling bars; your
choice is kept in `localStorage` under `ik:lace-heart-monthly-poll`. Reset clears it. Reduced
motion fills the bars at once.
## Accessibility
Radio buttons in a fieldset with a legend; real buttons; results in an `aria-live` list.
## Remix ideas
- A gothic version on black velvet with silver lace and candle bullets.
- A notebook-paper poll with crayon tick boxes.
- A pixel-art arcade poll with block-character bars.

At rest the card also shows last month's closed results (static markup under the form), so the preview is never just an empty form.
