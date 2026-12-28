# The studio's database

How the page builder keeps drafts, their steps, files, published versions and links. 28 December 2026. Design first, tried on a real Postgres 17; the migrations are `*_studio_drafts.sql` (drafts, steps, files, stills, trash) and `*_studio_links.sql` (versions, live pages, links). What a link shows, from end to end: [studio-links.md](studio-links.md).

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

### Database 3, to be written in the same style

| Table | Holds |
|---|---|
| `gifts` | `page_id` key, `v` (the version given), `code` (22), names, words, day, `plain` (a hand-over without wrapping), `ends_at` for a plain one, opened, kept, who kept it, two yeses for the landing page |
| `talks`, `messages` | To an account, from a sign-in or a browser's hash (one of them); through which link; whose turn; blocked. Messages numbered within a talk, 500 letters |
| `meets`, `meetings` | One code (12) for an account. A line, a name, a day, a place; by a sign-in, an account or a browser's hash; `waits`, `shown`, `away`; one a day from one person to one page |
| `remixes`, `features` | What people made from something and offered to others, with what it was made from; and what stands in the three parts of the landing page |

1. **`gift_keep(request, code, username)` is one transaction:** the page moves to the new owner, `page_publish` runs inside it, and **these go: every private link (the giver knows the codes), all steps, `started`, `beside`, an open AI invite.** What the giver wrote and took out stays the giver's. `page.take` does the same without publishing.
2. A page with a gift is never tidied away, signed or not. "Opened" is set by the tap (a POST), never by loading the address: messengers load it first.
3. `talk_send(id, to, …)` takes a name or a link's code and finds the owner itself; its answer never names the account. Only the one whose turn it is may write (`HZB05`). A blocked writer's message is stored for the writer alone, so nothing tells them.
4. `page_keep` and `page_publish` take this browser's meetings and talks along.
5. `public_page` and `link_page` add `met`: the shown meetings, each with its ID. `meet_yes` and `meet_away` answer a purge for each page that shows it.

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
| Redis or the brain is down | Drafts and publishing go on. Only presence and per-address limits rest |

## 5. Tests that must exist

**In the SQL files (all pass):** rights as properties (each call for the app's role alone, no helper, no table, every function `search_path = ''`, every table locked, every foreign key indexed); each call against five strangers, for a missing page, and for a key; replay, half-known writes, folding by number and weight; every limit; files on several pages, taken only by who may; room made in the right order; stills given to one maker; trash once; the tidy keeps what it must; a live version can't be removed; a version can't be changed; wrong, ended, closed, renewed and dropped codes answer the same to the letter; whoever listens to `studio.live` hears of each page that stops standing.

**In the races (all pass):** no change lost or doubled, numbers without gaps, no limit passed by 20 at once, one press twice, two for one name, publishing beside writing, deleting beside everything.

**Still to write with the adapter:** the calls' tests (`calls.test.ts`, `draft.test.ts`) run on both stores; every code above becomes its line; the "two browsers, one offline" walk against the real database.

**What I ran:** each change alone, then both, on a fresh database: the repository's 34 files (1,231 tests) and 40 Vitest tests pass with the edits above. A sign-in deleted as Supabase's own auth role leaves nothing. With 20,000 pages, 400,000 steps and 10,000 published pages a call takes 0.2 to 3 ms, 5 ms with a page of 220 KB (the middle of 60 tries); the tidy removes 3,000 drafts in 2.3 s. Not tried: staging itself.

