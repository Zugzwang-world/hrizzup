# On this day (word or fact of the day)
A pocket-lexicon page that shows a made-up word of the day or a small "on this day" fact, with yesterday and tomorrow buttons.

## What it is
A bound little dictionary with ruled paper, a double-ruled date line and a turned page corner. A Word/Fact switch changes what the page shows. The entry is chosen from today's date, so it changes at midnight with no server.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [thegardenofmadeline.neocities.org](https://thegardenofmadeline.neocities.org/) - Wiki of the Day link.

## Anatomy
- `.ik-on-this-day` - root, holds tokens and `data-ik-mode` (`word` or `fact`)
- `__top`, `__brand`, `__tabs`, `__tab` - the cover strip and the Word/Fact switch
- `__page` - the ruled paper, with `__date` (`__dow`, `__dom`) and `__curl`
- `__body` - live region: `__kicker`, `__head`, `__meta` (`__phon`, `__pos`), `__text`, `__extra`
- `__nav`, `__btn` - yesterday, today, tomorrow
- `--fact` modifier is set by the script when the Fact tab is open

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-paper-edge` | page colour and its edge |
| `--ik-ink`, `--ik-muted` | main and secondary text |
| `--ik-accent` | kicker, part of speech, rule lines |
| `--ik-cover`, `--ik-cover-text` | the book cover and its lettering |
| `--ik-head-font`, `--ik-body-font` | font stacks |
| `--ik-head-size` | size of the headword |

Slots: the `WORDS` and `FACTS` lists at the top of `script.js` (word, pronunciation, part of speech, meaning, example / year, fact), the brand line, and `data-ik-mode`.

## Behaviour
The script turns today's date into a day number and picks the entry at that number modulo the list length, so the same day always shows the same entry. Yesterday and tomorrow move the day by one; today resets. Nothing is stored. Reduced motion removes the small page-in slide.

## Accessibility
The entry sits in an `aria-live="polite"` region, so changes are announced. The tabs are real buttons using `aria-pressed`. Text is dark ink on cream with high contrast.

## Remix ideas
- A neon terminal "fortune" of the day in green on black.
- A tear-off wall calendar page with a big day number.
- A kawaii sticker-book version with a doodle next to each word.
