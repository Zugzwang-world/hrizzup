# Lane D: remix, and what a person's own AI is told

The builder's two-day run, 28 to 30 December 2026. This lane makes anything on a page into material for anything else, with plain code: nothing here calls a model.

## Done

- **D1, looks as layers** (`product/packages/letters`, `product/packages/remix`, `product/web/components/remix`; shown on `/sandbox/remix`): titles in eight ways (printed, painted, chrome, glitter, light bulbs, cut out, sticker, pixels) from twelve letterings; nineteen real papers, cloths, woods and walls that take any colour; eight typefaces and six handwritings; a page painted out of any five colours, always readable; one layer of a look lifted off a page and laid on another; the colour side of the four dials.
- **D2, one vocabulary for changing a page** (`product/packages/remix`: `moves`, `several`, and `@hrizzup/remix/vocabulary` for whoever reads what an AI sends): fifteen words, `put, own, words, swap, pour, list, band, place, light, look, piece, draw, away, room, fact`, the same for a finger, our code and a person's AI. Each becomes small steps with a way back and one line in the past tense, and says what found no place. A thousand random chains of ten moves, and 53,000 odder moves in a trial run, leave no page that can't be shown.
- **D3, the dials and what holds things** (`dials`, `dialsOf`, `coloursIn` and `PAINTS` in `product/packages/remix`; `<Dials />`, `<LookPicks />`, `hold.ts` and `hold.css` in `product/web/components/remix`; tried on `/sandbox/remix`): light, order, voice and age, for the page or for one thing, the middle where the maker left it; tape, pins, clips, thread, a white frame and torn edges, drawn by our own code; and the Look drawer's pickers, each choice shown as it would be on this very page: mood, colours (also taken from one of the page's pictures, or from twelve given sets), ground, titles, words.
- **D4 and D5, four varied concepts, pouring, one thing only: the package** (`four`, `wants`, `mix`, `takers`, `parts`, `SITES`, `difference` in `product/packages/remix`): for a thing, a part or the whole page four other ways to be, unlike each other in what they are, how they lie and how they feel, never only in colour; a list, a photo, a name or a fact laid on anything that can take it; one layer or one habit of somebody else's page, without their words and pictures. Nothing is offered that would lose something of theirs, can't be shown, or changes nothing anybody would see (`holds.ts`), and that is tried for everything laid on everything.
- **D6, what a person's own AI is told** (`@hrizzup/remix/told`, plain strings): who it works for, how to begin, what makes a page good and what gives a generated one away, the moves in three lengths, three worked answers, how to answer when it goes by clipboard or to a free model, and seventeen chapters (words, asking, composition, colours, letters, light, lists, pictures, things from the shelf, loose things, and seven kinds of page). A test does every move that stands in it, as an AI's move, on a page. On 28 December a stand-in model was given only these words and a small page: all its moves could be used, and what it stumbled over was mended.

## Doing

- The screens for D4 and D5, tried in the browser, then into the studio once lane B's is on `main`. D8, the deck.

## Next

- D7, the words of `/connect` (written, checked on each maker's own page; they go into lane B's file). D9, backs and powers.

## Decisions

- **A title is a drawing (SVG), made on the server as plain data:** it is in the first HTML, needs no code in the browser, stays sharp in print and when text is enlarged, and its words stand beside it for screen readers and search. Words a lettering can't write stand in the page's ordinary type.
- **A ground holds only the relief of a real paper or wall,** its middle exactly half grey, laid over the page's colour. So any colour works, and the average stays the colour the words were checked against.
- **Colours are moved in OKLCH, and only in lightness, until words reach 4.5 to 1.** Tested over 400 random fives and every position of the dials.
- **The dials stay numbers on the page;** `dress()` works out how the page looks with them whenever it is drawn. The middle is where the maker left it, so turning a dial back brings back the same page.
- **Typefaces are never preloaded:** a browser fetches one only when a page is set in it.
- **A move is worked out on a copy of the page, and only the difference is sent.** Nothing that a move tried on the way ends up in the history.
- **What a person said about themselves is never made up:** names, prices, hours and entries from an AI need the person's own words with them (`said`), and hours that could mean two things are asked again instead of guessed.
- **A core element's working part is closed to an AI:** it may dress it and move it, not rebuild it, fill it or put it out of sight.
- **What fills something from a list or a fact stays joined to it.** If the fact goes, nothing is left behind that leads nowhere, and the person is told.
- **Dials never touch an element that runs:** what a dial does to pictures is a style on pictures only, and an element is dressed from inside or stands on its still.
- **Turning a dial shows the page as it would be and keeps nothing;** letting go is one step.
- **What a visitor would miss is counted the same way for every idea,** by reading the page before and after, as it is really drawn: every entry of a list with its price and whether it is sold out, words, numbers, photos, links with their names, hours, where a tap leads. A thing that would wait for more counts as gone. So a new idea needs no rule of its own to be safe.
- **What only the person can know needs their words:** a fact, a price, hours, an entry, a phone number, the line under their name are refused from an AI without `said`. A sentence of its own that names a day or a number nobody told it goes in, with the question "Is that right?", since the person reads it first.
- **A photo's description may stay behind** when an element has no place for it; that is the one loss an idea may have, and it says so (`unread`).
- **In a loose part, what is moved or made larger pushes down what it would cover,** on the phone's sheet and the laptop's.
- **What an AI is told is tried like code:** every example in it runs, and its ids end in `_example`, so an example that is pasted back changes nothing.

## Open

- Lane B's sheet takes the dials, ties, grounds and drawn titles in once its page is on `main`; the change is written and tried on its branch.
