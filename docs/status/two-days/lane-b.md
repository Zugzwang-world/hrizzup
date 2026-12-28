# Lane B: the building screens and the links

The builder's two-day run, 28 to 30 December 2026. This lane is what a person builds with: the page itself, the studio around it, publishing, and links that each show something else.

## Done

- **The page, drawn once for everywhere** (`product/web/components/sheet`, shown on `/studio/try/sheet` with an invented page): seven ways a part can lie, the page's fourteen own things, lane D's looks under them, a box to write to the owner. The same code draws it for visitors, in the studio and for the photographer.

- **The studio** (`product/web/components/studio`): tap a thing and change it where it stands, move it, take it back; Add, Look, Ideas, Your AI, Share; photos that travel by themselves and go on after a lost connection; publishing; messages, gifts, people met. It opens at `/studio` with lane A's drafts, and at `/studio/try` with pages to try things on, which stay in the browser and need no account and no store.
- **The links screen** (`/studio/links`): one page, as many links as somebody likes, each with a switch on every part, on the page itself or as a list. It can be tried on the pages under `/studio/try` too.

- **Publishing and links on the finished calls:** what still stands empty or is only an example is said before a page goes live, with one tap that takes the examples out; older versions can be looked at and taken back. A journey (`e2e/journeys/studio-share.spec.ts`) publishes a page, makes a second link that shows one thing, closes the main link, and reads both as a visitor.
- **Changing words shows what stands there now,** in a list's lines as well, quieter until it is changed. "Try it" is said once.
- **The whole studio by keyboard,** a list of the keys behind `?`, focus that comes back to where it was, and on a laptop the right edge of a thing to pull.
- **What still shows only its example** has three ways before the page goes live: write in it, show it as it is (the example becomes the owner's own words, one step to undo), take it off.
- **The page as on a laptop** on the links screen and under "It's live", with the phone beside it to choose; a link says how many things and lines it hides.
- **A person's own AI** comes in through lane G's door: the code, the knock, what it is doing, its question, pause and end.
- **Without a connection** the studio says so once, keeps what is written, and goes on when it is back.
- **Elements in "Add":** the library stands in the Add drawer, and what is picked arrives filled with what the page already says. Ideas know the library and the day, and nothing covers the little bar.
- **A flyer and business cards of each link** (`/studio/print`), made by the browser's own print window, on lane E's sheets.

## Next

- Paper to page, scissors, colours out of a photograph, a song, a sound. Messages, gifts and people met with lane A's calls. The codes for a gift and for people met can be printed once those calls are in (`PRINTS_CODES` in `components/studio/addresses.ts`).

## Decisions

- **What a link shows is asked in one place** (`isOn`, `showsOf` and `switched` in the page package's `src/place/on.ts`): a thing that needs another comes with it when it is switched on, and a thing whose last line is switched off goes too. The studio's switches and the server's cut read the same rule.
- **A page works with no code in the browser.** Players, pictures opened large and the writing box are added on top; an outside player is asked nothing before it is touched.
- **A strip lies in rows of equal height, and is swiped only once a picture is opened large.** Everything on it is seen without knowing that it can be swiped.
- **On a photograph, a brick wall or floorboards small words bring their own paper;** a title in made letters is fixed straight to the wall.
- **A loose part scales like a poster:** its words keep their size beside the things they lie among. With text enlarged to twice its size on a phone, its things stand one under another.
- **On a phone the page's name has a line of its own above its menu,** so nothing moves when the page's typeface arrives.
- **A player is a real link that plays in place,** so it still leads somewhere with no code.
- **Nothing but words side by side:** the title has the first column, the rest is shared out over the others.

- **On a laptop every drawer is a panel beside the page,** always at the same place next to the tools, and the page takes the rest: nothing on it is ever covered while it is changed.
- **A screen of the studio names its page in its address,** so two pages can be open beside each other; with none named, the one touched last opens.
- **A photograph is drawn at 2,000 pixels in the browser before it travels,** and kept there until it has arrived.
- **The pages to try things on run the server's own rules in the browser** and never ask the server. Publishing, sending and an AI need a page of one's own, and say so.
- **With a keyboard the first field is ready to type in; on a phone it isn't,** since the phone's keyboard would cover what is being changed.
- **Publishing waits until every change has been sent.**
- **Making a page begins with a choice of good starts,** each a whole page to change, and an empty one beside them.
- **The studio stands in the server's first answer, bars and all,** and rests until the page is open in the browser. What a hand needs is fetched with the first touch, a drawer when it opens, and an element's frame only with a page that has an element. A piece that doesn't arrive says so and never takes the page with it.
- **Made letters are fetched as data, not as code** (lane D's package; the outlines were the largest piece of every page).
- **A title is fitted by the width of its letters,** worked out where the page is drawn, with no code in the visitor's browser: no word of it breaks, and one that is as big as it goes stands whole on the first screen, on as many lines as let it be largest.
- **Look begins with the part one is looking at** when that part stands on a colour of its own, and says which of the five that is.
- **Words being written when a window closes are kept** in the browser at the last instant, and sent when the page is opened again.
- **An idea that has nothing to show yet has a lamp** in place of an empty picture.
- **A photograph that had arrived when the page was left is asked for before it is sent again,** so nothing waits for a file that is there.
- **A photograph waits in the browser as bytes:** Safari keeps no file in a private window, and what hadn't arrived was gone with the screen. One that never came is named before publishing, and the page can go live without it, in one step to undo.
- **An element's own example words are never mistaken for the person's:** they stand quieter in the fields, and publishing names them.
- **The checks walk through it once on a phone and once on a laptop** (`e2e/journeys/studio.spec.ts`): choose a start, change words, add a list, undo, reload, open it again.

## Open

- A page with an element loads about 35 KB more, most of it the frame's rules for messages. They could wait until the element wakes (lane C's).
