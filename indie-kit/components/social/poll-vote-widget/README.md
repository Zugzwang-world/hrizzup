# Poll with result bars
A one-question poll in a green terminal window that reveals chunky result bars after you vote.

## What it is
The "vote in my poll" box. Choose an answer, press vote, and the blocky bars grow to show each option's share, with yours highlighted in yellow. The demo seeds some pretend earlier votes.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fauux.neocities.org](https://fauux.neocities.org/) - Strawpoll embeds in posts.
- [howsoonisnow.org](https://howsoonisnow.org/) - Which operating system do you use? with Vote and Results buttons.
- [isntreal.neocities.org](https://isntreal.neocities.org/) - Embedded poll.
- [itinerae.shop](https://itinerae.shop/) - Poll at the bottom.
- [jeith.com](https://jeith.com/) - Poll with four options.
- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - Which-OC-is-your-favourite poll.

## Anatomy
- `.ik-poll-vote-widget` - root; `data-ik-base` holds starting counts per option, comma separated
- `__bar-title` - the window title bar
- `__form` containing `__set`, `__q` (the question) and `__opt` radio rows with `__text`
- `__actions` - `__btn` vote and reset, `__hint` status line
- `__results` / `__row` - `__name`, `__track`, `__fill`, `__pct` per option
- `__total` - total votes line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-screen`, `--ik-ink`, `--ik-dim` | screen, text and muted text colours |
| `--ik-chrome`, `--ik-chrome-ink` | title bar |
| `--ik-bar` | result bar colour |
| `--ik-bar-mine` | your own bar |
| `--ik-bar-time` | bar growth time |

Slots: the question, the options (keep the number of rows in sync with `data-ik-base`), the window title.

## Behaviour
Voting adds one to your option on top of the seeded counts, stores your choice in `localStorage` under `ik:poll-vote-widget`, disables the form and animates the bars in steps. Reset clears your vote and brings the form back. A real site would post the vote to a server. Reduced motion shows the bars at once.

## Accessibility
Native radio inputs in a fieldset with a legend; the status line is a live region; percentages are text, so the result never depends on colour alone. Visible dashed focus rings.

## Remix ideas
- Paper-ballot look with a rubber stamp tick.
- Pastel kawaii bars with little hearts at the tips.
- Vertical bars on a chalkboard for a classroom page.
