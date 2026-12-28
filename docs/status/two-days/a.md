# The builder's two days, lane A: database, publish, links, messages

28 to 30 December 2026. Serves the product's rules 9 to 13 (PLAN.md, section 2) and the founder's decision that configurable links are the heart of sharing.

## Done

- **Database 1:** drafts, their steps, files, stills and trash ([studio-database.md](../../design/studio-database.md)), and four more words the site keeps for itself (gift, market, meet, messages).
- **Its review found four races** (the daily tidy, and making room for a file, could each take something somebody was just using). All four are closed, each with a test that holds one side open until the other waits.
- **The store on the database:** starting a page, opening it, changing it, taking back and the list of one's pages work on staging and on every preview; signing in keeps what a browser began. Published versions, addresses and links answer "not here yet" until Database 2, files until their place is joined.
- **Database 2:** published versions, what stands at each address, the main link and private ones (same design note, and [studio-links.md](../../design/studio-links.md)).

- **Publishing, the public page and configurable links:** a page is published under its name, stands there within seconds, and has as many private links as its owner wants, each showing what they switched on. An older version comes back in one step. The rules are in [studio-links.md](../../design/studio-links.md).
- **Nobody is handed an old copy, however long after** (`lib/studio/redraw.ts`): after a clearing the site itself asks for every address of the page first. Seen on two previews: a cleared copy was given out once more to whoever came together with the first visitor.
- **The test over every byte** (`e2e/support/every-byte.ts`): a page with a hundred things, its main link and six private ones with random switches, and every address and call that shows them, about 450 answers for each page. It runs on every preview (`e2e/journeys/studio-links.spec.ts`) and by hand with any number of random pages (`scripts/studio-bytes.ts`).
- **Three reviews of it** found eleven things to stop for, all mended: a hidden phone number typed into a sentence, prices and phone numbers inside elements of the shelf, fields left over from another kind of thing, pictures missing from an older version, bringing a version back in many steps instead of one, a clearing that could run out of time, a capital in `/Link/<code>` that broke the code, a byte test that trusted the function it tests, and then a hidden number that still got out in some spellings or in a further page's address, and a text that could keep the server busy for seconds.

- **An old copy that stayed too long:** the first check on a preview found a page, asked for with a query, that still held what its owner had just hidden, for five seconds. A change is now cleared a second time after 1.5 seconds, and the test asks for three on every address.
- **Database 3:** messages, gifts and people met (same design note, section 3), with 473 tests of its own and 28 with many people at the same moment. A page that is taken off lets go of its address, an account's owner can empty their address whoever's page stands there, and all versions come in one trip.
- **Its six reviews found nineteen things to stop for, all mended.** Five of them came back to how somebody is blocked, so its cause is gone now: a talk stays with whoever began it, a page or a guest, and nothing of that depends on a block. Whom somebody blocks is a list of its own, which every message is held against. Then each of its rules was broken on purpose, one at a time, 75 in all, and so was each lock, to see that a test notices.

## Doing

- The calls for messages, gifts and people met, on both stores.

## Next

1. The marketplace's and the wall's data; the brain's part at publish.
2. My pages, taking a page offline, deletion.

## Decisions

- A draft kept by a sign-in is never refused for its size: what was made without an account always comes along.
- Whoever opens a page, or the list of theirs, signed in keeps what this browser began before: no question, no button.

- What a page's name says is put on one line before it goes to the account it makes: the database refuses line breaks, spaces at the ends and letters nobody sees.
- Somebody who is signed in and knows a page's ID can tell that it is somebody else's. IDs can't be guessed, so that stays.

- The brain's longest test and the one that loads the whole site's code do that work before the test itself: on GitHub's machines they stood within a second of a test's time limit. What they check is unchanged.
- **Messages:** whoever threw a talk away or blocked somebody is the only one who knows. A line from somebody who is blocked goes nowhere, and nobody is told.
- **People met:** a line stands on the other one's page only after both said yes, and either of the two takes it off both pages at once.
- **Gifts:** what opens is the page as it is now, since its maker may change it until it is kept. A wrapped page stands at no address until then, so nobody sits on somebody's name.

## Open

- **For the lane with the files:** pictures are not in the byte test until they have their place on staging.
- **The API and MCP** answer "not found" for a page made in the studio, until the studio's calls are described there.
- **The firewall** needs its rule for `/link`, `/gift` and `/meet`: 1,200 a minute from one address. It is a setting of the whole project, so it goes with the next change to `infra/vercel/`.
- **Links sent in a chat** stand bare on staging: its bot check turns away the readers of WhatsApp and iMessage (studio-links.md, section 6, has the recommendation).

- The builder's tests also run on a real database (`lib/studio/testing.ts` has the command), but only by hand: the website has no database tests in GitHub, as `docs/reset/database.md` says. The journey `e2e/journeys/studio-store.spec.ts` covers the way there on every preview. Recommendation: a small checks pull request after the two days.
