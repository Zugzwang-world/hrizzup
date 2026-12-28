# The builder's two days, lane A: database, publish, links, messages

28 to 30 December 2026. Serves the product's rules 9 to 13 (PLAN.md, section 2) and the founder's decision that configurable links are the heart of sharing.

## Done

- **Database 1:** drafts, their steps, files, stills and trash ([studio-database.md](../../design/studio-database.md)), and four more words the site keeps for itself (gift, market, meet, messages).
- **Its review found four races** (the daily tidy, and making room for a file, could each take something somebody was just using). All four are closed, each with a test that holds one side open until the other waits.
- **The store on the database:** starting a page, opening it, changing it, taking back and the list of one's pages work on staging and on every preview; signing in keeps what a browser began. Published versions, addresses and links answer "not here yet" until Database 2, files until their place is joined.
- **Database 2:** published versions, what stands at each address, the main link and private ones (same design note, and [studio-links.md](../../design/studio-links.md)).

## Doing

- Publishing, the public page and configurable links on that database, with a test over every byte.

## Next

1. Messages, gifts, people met.
2. The marketplace's and the wall's data; the brain's part at publish.
3. My pages, taking a page offline, deletion.

## Decisions

- A draft kept by a sign-in is never refused for its size: what was made without an account always comes along.
- Whoever opens a page, or the list of theirs, signed in keeps what this browser began before: no question, no button.

## Open

- The builder's tests also run on a real database (`lib/studio/testing.ts` has the command), but only by hand: the website has no database tests in GitHub, as `docs/reset/database.md` says. The journey `e2e/journeys/studio-store.spec.ts` covers the way there on every preview. Recommendation: a small checks pull request after the two days.
- A page that somebody published for a shop or an organisation stays theirs after they leave its team. Its owner can replace it at the address by publishing another page, but can't yet just take it down. Recommendation: one more call in Database 3.
