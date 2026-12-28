# Lane B: the building screens and the links

The builder's two-day run, 28 to 30 December 2026. This lane is what a person builds with: the page itself, the studio around it, publishing, and links that each show something else.

## Done

- **The page, drawn once for everywhere** (`product/web/components/sheet`, shown on `/studio/try/sheet` with an invented page): seven ways a part can lie, the page's fourteen own things, lane D's looks under them, a box to write to the owner. The same code draws it for visitors, in the studio and for the photographer.

## Doing

- The studio: tap a thing and change it where it stands, move it, undo; Add, Look, Ideas, Your AI, Share; publishing; the links screen. Built and walked through on two phones; it comes in the next pull request.

## Next

- The studio on the shared draft with real saving, then the links screen on lane A's calls. The marketplace, flyer and card from lane E inside the studio. Paper to page, scissors, colours out of a photograph, a song, a sound. Keyboard, screen reader, every state.

## Decisions

- **What a link shows is asked in one place** (`isOn`, `showsOf` and `switched` in the page package's `src/place/on.ts`): a thing that needs another comes with it when it is switched on, and a thing whose last line is switched off goes too. The studio's switches and the server's cut read the same rule.
- **A page works with no code in the browser.** Players, pictures opened large and the writing box are added on top; an outside player is asked nothing before it is touched.
- **A strip lies in rows of equal height, and is swiped only once a picture is opened large.** Everything on it is seen without knowing that it can be swiped.
- **On a photograph, a brick wall or floorboards small words bring their own paper;** a title in made letters is fixed straight to the wall.
- **A loose part scales like a poster:** its words keep their size beside the things they lie among. With text enlarged to twice its size on a phone, its things stand one under another.
- **On a phone the page's name has a line of its own above its menu,** so nothing moves when the page's typeface arrives.
- **A player is a real link that plays in place,** so it still leads somewhere with no code.
- **Nothing but words side by side:** the title has the first column, the rest is shared out over the others.

## Open

- The invented page `/sandbox/remix` (lane D's) is close to its load budget; it warned twice today.
