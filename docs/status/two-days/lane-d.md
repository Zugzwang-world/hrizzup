# Lane D: remix, and what a person's own AI is told

The builder's two-day run, 28 to 30 December 2026. This lane makes anything on a page into material for anything else, with plain code: nothing here calls a model.

## Done

- **D1, looks as layers** (`product/packages/letters`, `product/packages/remix`, `product/web/components/remix`; shown on `/sandbox/remix`): titles in eight ways (printed, painted, chrome, glitter, light bulbs, cut out, sticker, pixels) from twelve letterings; nineteen real papers, cloths, woods and walls that take any colour; eight typefaces and six handwritings; a page painted out of any five colours, always readable; one layer of a look lifted off a page and laid on another; the colour side of the four dials.

## Doing

- D2, the moves: one vocabulary for hands, code and a person's AI.

## Next

- D3, the rest of the dials. D4, pouring and taking one thing. D5, four varied concepts. D6, what a person's AI is told. D7, the words of `/connect`.

## Decisions

- **A title is a drawing (SVG), made on the server as plain data:** it is in the first HTML, needs no code in the browser, stays sharp in print and when text is enlarged, and its words stand beside it for screen readers and search. Words a lettering can't write stand in the page's ordinary type.
- **A ground holds only the relief of a real paper or wall,** its middle exactly half grey, laid over the page's colour. So any colour works, and the average stays the colour the words were checked against.
- **Colours are moved in OKLCH, and only in lightness, until words reach 4.5 to 1.** Tested over 400 random fives and every position of the dials.
- **The dials stay numbers on the page;** `dress()` works out how the page looks with them whenever it is drawn. The middle is where the maker left it, so turning a dial back brings back the same page.
- **Typefaces are never preloaded:** a browser fetches one only when a page is set in it.

## Open

- Nothing.
