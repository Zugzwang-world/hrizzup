# The studio's database

How the page builder keeps drafts, their steps, files, published versions and links. 28 December 2026. Design first, tried on a real Postgres 17; the migrations are `*_studio_drafts.sql` (drafts, steps, files, stills, trash) and `*_studio_live.sql` (versions, live pages, links). What a link shows, from end to end: [studio-links.md](studio-links.md).

- **The studio's error codes are `HZB…`;** `HZS…` are the social schema's.
- **Rights go to `hrizzup_app` only,** never to `anon` or `authenticated`, as `identity` does it.
- **A kept draft belongs to a sign-in (`auth.users`), not to an account:** who hasn't published has no account yet. The address lives in `studio.live`.
- **One function runs the daily tidy,** `private.tidy()`: whoever redefines it starts from the newest migration that does.
- **Two limits of `identity` still hold:** one personal account for a sign-in, three new accounts a day.

## 1. The decision, and what was turned down

| Question | Settled | Turned down |
|---|---|---|
| Whose is a draft | `pages` has exactly one owner: `user_id`, or `owner_hash` (SHA-256 of the cookie's secret). One helper, `studio._page`, decides for every call. Keeping or publishing gives it to the person and forgets the hash | Both at once: an old browser would still open a kept page |
| Order of changes | Hold, work out, write, in one transaction. `was_rev` is still compared | Retrying: starves. A lock in Redis: Redis may drop it. Working ops out in SQL: a second `apply` |
| Sent twice | `ref` is unique on a page: the same numbers come back. Pages, files and links carry IDs the caller made. Publishing carries a request ID | A table of requests for steps: `ref` is one already |
| Old steps | Over 2,000, or 4 MB together, the oldest go | Copies every 200 steps: ten more pages to keep right |
| Floods | 20 drafts a browser, 50 pages a person, 2,000 unsigned drafts an hour in all; 20 MB a file, 100 MB a person, 40 files waiting for a page. Counted under a lock, so 20 at once don't slip through | Addresses in the database: personal. "50 a day from one address" stays in Redis, hashed |
| Room | At 100 MB, files only the history still names make way, oldest first. Never one a kept version shows, or one from the last hour | Refusing: 2,000 undo steps would hold old pictures for ever |
| What goes by itself | Unsigned drafts after 30 quiet days; files that never came or are on no page, after a day. Nothing else | |
| Publishing | One transaction: keeps the draft, makes the account if the name is free, adds the version, sets `live`, keeps 20 versions. The same page again makes no version | Several calls: a name without a page, or a page without a name |
| Public page | `public_page(name, word)`: the studio's page, or else exactly what `identity.public_page` says. One trip | Asking twice; moving format 1 over |
| Private link | `link_page(code)`: one statement with every condition. Found, or `{found: false}` and nothing else | Saying why: tells that a link existed |
| The brain | The studio's SQL knows nothing of it. The site calls `brain.offer` last in the publish transaction, once the brain's migration is in; the brain itself waits a day and swallows its own errors | Keeping a digest here and handing it over in the nightly tidy: a second waiting room, and a race with taking the page down |

## 2. Rules for the builder

1. **One file, `lib/studio/store-database.ts`,** answers the `Store` interface. Every function is one `transaction(pool, …, { account: me.account })`. `owner` is the hash as bytes, or null. The secret itself never leaves the request.
2. **Steps are worked out in `pages.hold(me, id, work)`.** In one transaction: `page_get(id, owner, true)`, then `work`, which writes with `steps_write`, at most 200 steps at a time. `work` gets the page and its files, and asks for the rest through what it is handed: for an undo the history (`steps_list`, lines, 2,000) and the whole steps it takes back (`steps_pick`). If steps were there already, `write` answers which: leave them out and write once more, in the same transaction. `work` never calls the store itself (an instance has two connections) and may run again from the start. Publishing is held the same way: `page_get`, `fit`, `page_publish`.
3. **Nothing slow while a page is held:** no Redis, no `fetch`, no picture work. Only `apply`, `fit`, `resolve`.
4. **The version is the draft as it stood.** `withoutEmpty` runs when a page is shown, not before it is stored, so bringing a version back loses nothing.

| `Store` | Database |
|---|---|
| `pages.start / get / open / list / keep / owns` | `page_start`, `page_get` (files, stills and address come with it), `page_get` with `steps_list`, `page_list` (lines: use `kind` and `name`), `page_keep`; `owns` is `steps_list` of nothing. Opening a page or the list of them signed in keeps what this browser began |
| new: `pages.delete`, `pages.beside` | `page_delete`; `page_beside(id, owner, changes)`: up to 16 KB of private notes beside a page, for the brain's `{ no: […] }`. `page_get` answers it as `beside` |
| `steps.since / list` | `steps_since`; `steps_list(…, whole)`. `first` goes: the browser walks back from the page now |
| `files.add / known / here` | `file_add`, `files_known`, `file_here`. The page may be null in the first and the last. A file still `coming` may stand on a page; publishing asks for `here` |
| `docs` | `file_add` with sort `doc`, the object, `file_here`. Reading is `/files/<id>/doc` |
| `links.*` | `links_list`, `link_make`, `link_set` (what was just switched), `link_drop`, `link_page` |
| `versions.*` | `page_publish`, `page_versions` (lines), `page_version` (one whole) |
| `live.byName / of / isFree` | `public_page`; `live` in `page_get` and `page_list`; `identity.username_available`, or a name in `identity.my_accounts` |
| `stills` | `still_want`, `still_done`. The name is an HMAC (studio-links.md, section 3, rule 9) |
| `presence` | Redis, with an expiry |

| Code | `why` | When |
|---|---|---|
| `P0002`, `42501`, `22023` | `gone`, `not-yours`, `shape` | |
| `HZB01`, `HZB02` | `full`, `slow-down` | `detail` names the limit, `hint` the number |
| `HZB03`, `HZB04` | `locked` | Another page of yours stands there (`detail`: its ID): ask, then `replace`. This page stands at another address |
| `HZI01`, `HZI03`, `HZI04` | `full`, `slow-down`, `sign-in` | The name; too many accounts; confirm your mail |
| `DatabaseBusyError` | `busy` | |

5. **After the commit:** hand `purge` to `purgePublicPages`. After `page_delete`, also delete the edge's copies of the `files` and `stills` it names.
6. **The trash:** `files.done` calls `trash_take(20)`, removes, then `trash_done` with those that went. `removeMedia` hides a failure today: it must say whether it worked.
7. **The document's limit is 256 KB as JSON,** checked by the server. The database allows 400 KB, because it writes spaces between the parts.
8. **The AI's door acts as the page's owner:** its invite in Redis holds the page and `me`, never the secret, and it passes no other page on.
9. **`page_back` puts an older version live at once,** the draft untouched: for "Undo" beside "Published", and to bring back a page another one replaced. The call `page.back` as built (older version into the draft) is right too, and stays. If neither tap is built, leave the function out.
10. **The brain, after `page_publish`, in the same transaction:** `links_list` (what the main link shows), `steps_list(…, 2000, true)` (0.2 s for the longest history), `digest(shown(…), { steps, mine: 0, shelf })` inside a `try`, then `brain.offer('page', …)`, or `brain.forget(page)` if `digest` threw. The same after `page_back` and a change to the main link; `forget` after `page_hide`, while the main link is off, and when the owner switches learning off. That switch is `beside.learn`, on unless it is `false`. **No new columns:** `mine` isn't needed, since a page that changes hands loses its steps. The call joins `page.publish` in the pull request after the brain's migration.

## 3. Order, and what each pull request carries

**Database 1 → database 2 → the brain's `brain` → database 3.** Each merges alone and only adds.

- **With database 1:** its tests; `newest-migration.txt`; `reserved-names.ts` (gift, market, meet, messages: 169 words); 165 becomes 169 in `identity_tidy.test.sql` and `identity_usernames.test.sql`; `studio` in the schema list of `function_references.test.sql`; `"studio": {"drafts": 0, "files": 0}` in the tidy's pinned answers (`daily_jobs.test.sql` twice, `social_media.test.sql` once, the key in `identity_tidy.test.sql`).
- **With database 2:** its tests; `newest-migration.txt`. Drafts made in between get their main link.

### Database 3: messages, gifts, people met (`20261228190000_studio_people.sql`)

| Table | Holds |
|---|---|
| `talks`, `messages` | One talk between one address of an account (the page's own or one private link) and one person, by their sign-in or their browser's hash: whose turn it is, how far each side has read and thrown away, and from which message on it hears nothing. Messages are numbered within a talk, 500 letters |
| `blocks` | Whom somebody blocks, and by what they know them: as a page, as somebody without one (`guest`), or as a private link |
| `meets`, `meetings` | One code (12) for an account. A line, a name, a day, a place, and what each of the two does with it: `waits`, `shown`, `kept`, `away` |
| `gifts` | `page_id` key, `code` (22), wrapped or `plain`, `ends_at`, opened, kept, and whose name was on it |

1. **One message, then an answer.** `talk_send` and `talk_answer` write only for the side whose turn it is (`HZB05` turn). The same words sent again within ten minutes are one message. A talk's row stays when it is thrown away, so nobody gains a turn that way, and what is sent again then gets the same answer as before.
2. **Neither side learns what the other did with it.** Each side has its own numbers for read, thrown away and blocked. Unblocked, what was written meanwhile arrives, unless it was thrown away before that. A block is a row in `blocks`, never worked out from talks: **every message is held against that list when it is written,** whichever talk it goes into. However a block ends (taken back, or gone with a page or a sign-in), a trigger lets through what it held back, and only that.
   - **Who blocks:** a person for themselves, whichever page they go by, and also at a page they make later; a business for its own page, whoever of those who run it did it. Neither touches the other.
   - **Whom: what they showed themselves to be, never what we know besides.** Whoever writes is one thing for as long as the talk is there: the page they began it as, whoever writes for it, or a guest, known by their browser's hash or a digest of their sign-in, also after they sign in. So neither a mark, nor a refusal, nor a message that arrives tells who signed in at a browser, who made a page since, or who writes for a shop.
   - **A talk stays with whoever began it.** Whoever makes a page, or goes by another one, begins another talk with it; the older one goes on in their pile, as who they were. Because that never depends on a block, nobody finds out by it that they are blocked. When a page is deleted, whoever wrote as it is known in that talk alone (`_left_alone`).
   - **Nothing of what is held back shows:** no newer time, no way to be reached, no talk begun meanwhile, not whose turn it is, and no other refusal (`blocked` comes before `turn`). Whom somebody blocked stays in their pile, thrown away or not and however many others wrote, so that it can be taken back. When the last talk that shows a block goes with a deleted sign-in, the block goes too: whoever writes for that shop from then on is somebody new.
   - Someone blocked as a page can still write as a guest, as from any other browser, and someone blocked as a guest can write as a page they make, with their name on it. Someone blocked in a browser doesn't get by with signing in there. Someone blocked by their sign-in can write signed out, as from any other browser: we don't keep which browser was theirs.
   - **What went by a private link counts for that link alone,** in every talk that went by it, or a block would tell whose link it is.
   - A line left by somebody who is blocked goes nowhere, silently. A block is about what is written, not about who met whom: a line both showed is taken off with "Throw away", by either. Whoever writes to somebody they blocked themselves is told so (`HZB05` blocked).
   - What somebody wrote for a business is theirs to read and go on with as long as they run it. After that they begin anew, as themselves, and may still take back whom they blocked there. Whoever blocked a shop and runs it now reads what it writes; the block waits until they leave.
   - **The list, `talk_pile`,** gives a hundred talks at a time (`older` asks for the next ones) and with the first hundred everybody they block, up to 500. It takes the same time with forty thousand talks as with two hundred: 30 ms.
3. **`talk_send(owner, to_whom, …)` takes a name or a private link's code** and finds the account itself. Each private link has a talk and an hourly limit of its own, so nobody can tell from an answer that two links are one person's. Whoever came by one reads the name as that link showed it, never the address.
4. **A meeting needs two yeses.** It stands on the owner's page after theirs, and on the other one's page after theirs too; "away" by either side takes it off both and empties the row; a no to the first offer only keeps it off their own page. **Whoever left a line can always take it off again,** by their sign-in or the same browser, with a page of their own or without. The first yes, and no later one, makes a talk with their line as its first message. One line in 20 hours from one person to one page; the limits are higher than for messages, since people meet many at a gathering.
5. **A gift is the draft as it is now**, so its giver can change it until it is kept. While its code is open the page can't be published (`HZB06`). A gift whose time has run out stands in nobody's way. The giver's own tap isn't "opened". Reading a gift's address isn't opening it: messengers load it first.
6. **`gift_keep` is one transaction:** the page moves to its new owner and is published at their name if they say one. The call brings the page as the new owner may have it, without what the main link switched off; the database takes it only if it names no file the draft didn't have. These go: every private link (the giver knows the codes), all steps, versions, stills (they show things as the giver had them), `started`, `beside`, what the main link hid. Nobody keeps what they gave themselves (22023 `own`). `files` and `stills` in the answer are the ones that went, as with `page_delete`. `giver_yes` and `keeper_yes` are for the front page's part "for others": it shows a gift only with both. What the giver wrote and took out stays the giver's.
7. **Whoever is signed in and comes with a browser's secret: the server calls `page_keep` before anything they write, leave or keep,** so that what the browser did is theirs already. `page_keep` and `page_publish` take this browser's messages, blocks, meetings and gifts along, and answer in `purge` whose pages now show a line of theirs with their page's address. `page_list` also answers `given`: what somebody made and another one kept. A page that was given is never tidied away.
8. `public_page` and `link_page` add `met`: the shown meetings, each with its ID, so that a link's switches hold for each. Every call that changes them answers `purges`.
9. **What people type is cleaned where it is kept:** names, places and lines are one line without invisible letters, and a message with letters that turn the reading direction is refused.
10. `address_clear(username)` empties an address its owner runs, whoever's page stands there. `versions_whole` answers all versions with their pages in one trip. `still_here(names)` says which stills are there, by names nobody can guess, and marks them as seen, once a day: what visitors saw in the last two days is the last to go when `still_want` tidies a page, however often its draft changes its colours.

**The one order in which these calls lock,** so that no two ever wait for each other: whoever publishes or keeps, by their sign-in; the page and its gift; whoever writes; the people a talk or meeting is between (all their sign-ins, then their accounts, by ID); the accounts that hold an address (by ID); whom somebody blocks (an advisory lock: shared to write to them, alone to change it); a page's guests, while a new one is counted (an advisory lock); the talks (by ID) or the meeting. Four tests hold the first of two things and look whether the second is still free.

### Database 4, to be written in the same style

| Table | Holds |
|---|---|
| `remixes`, `features` | What people made from something and offered to others, with what it was made from; and what stands in the three parts of the landing page |

## 4. Edge cases

| Case | What happens |
|---|---|
| Signed in, in a browser with old drafts | Both lists show. `page_keep` takes the browser's |
| Somebody else signs in there later | They never see a kept page. Drafts not kept are still the browser's |
| The page is deleted while something writes to it | `P0002`, nothing left behind. A file finished then: the caller removes its objects |
| Two people, one free name | One has it, the other hears "taken" |
| Publish pressed ten times | One version, the same answer |
| The draft moved on during the check | It can't: the page is held. If it did, `ok: false` and nothing published |
| Another page takes the address | The old one stays whole; its private links are closed until it stands again |
| A picture was let go, then its step is taken back | The picture is left out, the rest comes back |
| The sign-in is deleted | Pages, versions, links go; objects land in the trash |
| Two write to each other at once | Each has a talk with the other's page only if both wrote first; an answer has one writer |
| Two keep one gift | One has it, for the other there is none |
| The giver changes it while it is being kept | `ok: false` with the new `rev`: the keeper sees the page again first |
| Met, and writing at the same moment | One talk, whoever comes first |
| Redis or the brain is down | Drafts and publishing go on. Only presence and per-address limits rest |

## 5. Tests that must exist

**In the SQL files (all pass):** rights as properties (each call for the app's role alone, no helper, no table, every function `search_path = ''`, every table locked, every foreign key indexed); each call against five strangers, for a missing page, and for a key; replay, half-known writes, folding by number and weight; every limit; files on several pages, taken only by who may; room made in the right order; stills given to one maker; trash once; the tidy keeps what it must; a live version can't be removed; a version can't be changed; wrong, ended, closed, renewed and dropped codes answer the same to the letter; whoever listens to `studio.live` hears of each page that stops standing.

**In the races (all pass):** no change lost or doubled, numbers without gaps, no limit passed by 20 at once, one press twice, two for one name, publishing beside writing, deleting beside everything.

**Still to write with the adapter:** the calls' tests (`calls.test.ts`, `draft.test.ts`) run on both stores; every code above becomes its line; the "two browsers, one offline" walk against the real database.

**What I ran:** each change alone, then both, on a fresh database: the repository's 34 files (1,231 tests) and 40 Vitest tests pass with the edits above. A sign-in deleted as Supabase's own auth role leaves nothing. With 20,000 pages, 400,000 steps and 10,000 published pages a call takes 0.2 to 3 ms, 5 ms with a page of 220 KB (the middle of 60 tries); the tidy removes 3,000 drafts in 2.3 s. Not tried: staging itself.

