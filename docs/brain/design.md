# The brain: the gate, the store and the learning

For the builder and the reviewer. The promises are in [CHARTER.md](../../product/packages/brain/CHARTER.md), by number; where the two disagree, the charter is right. "Tried" marks what ran in scratch scripts and a scratch database (Postgres 16; ours is 17).

## 1. The decision

- **Publishing makes a digest,** fixed words and small numbers, and hands it to `brain.offer` in its own transaction.
- **The store keeps one record a page or remix,** under salted hashes, read once it has stood a day.
- **Learning is pure TypeScript,** each time from all records. It answers `{ ways, dose, reach }`: no sentences, no counts.
- **A version goes live after its exam,** and lapses within a day when somebody it read has left.

| First idea | Instead, and why |
|---|---|
| `{ by, before, ms, gift }` | The page's steps, which hold all four |
| The element's key | Its kind: a remix's name could carry a message, and keys teach what is popular |
| Offer after the publish | In its transaction: no race with taking the page down |
| The gate refuses copies and second accounts | The learner counts them as one: a refusal can't be undone when the other one leaves |
| `stayed`: still up after some days | Still there after its owner's next change |
| `tried`, and counts in `Pattern` | Gone: drafts are never read, and counts must not reach a browser |
| Learning in SQL, or at each publish | The first can't sit the exam, the second can't forget exactly |
| A schedule | Vercel's runs on production only, the database's can't run TypeScript, GitHub's logs are public |

## 2. The digest

```ts
// @hrizzup/brain/learn. Pure, on the server.
export function digest(page: PageLike, how: { whole: PageLike; off: string[]; steps: StepLike[]; mine: number; shelf: ShelfLike; only?: string[] }): Digest;
type StepLike = { n: number; by: { who: 'hand' | 'code' | 'ai'; name?: string }; ops: Op[]; undoes?: number; at: string };   // the page package's Step
type By = 'hand' | 'idea' | 'other';
type Digest = {
  v: 1; life: Goes[];                                       // up to three, the main one first
  loud: number; full: number; dark: number; warm: number; straight: number;   // in tens, 0 to 100
  own: number; minutes: number;                             // for the gate, which throws them away. At most 999
  bands: Way[]; opens: By;                                  // at most 40, top to bottom
  things: { is: Kind; band: number; far: 0 | 1; in: By; next?: By;            // at most 120, in reading order
            list?: Listed; pour?: By; was?: Kind; swap?: By }[];
};
type Listed = 'dated' | 'priced' | 'counted' | 'sounding' | 'pictured' | 'linked' | 'noted' | 'plain';
```

1. `page` is `shown(version, mainLink, shelf)`; every text is read from it and from nothing else. `whole` is that version itself, asked for one thing: which list a thing is filled from, since `shown` writes every list into its things (without it no digest would hold `list` or `pour`). `off` is `showsOf(mainLink, version)`: a line, or the prices, somebody keeps back tells nothing here either. `steps`, oldest first; `mine`, its present owner's first step (0, or the one after it changed hands); `only`, a remix's things.
2. **Whose step:** before `mine`, `other`; else `hand` is `hand`, `code` named `idea` is `idea`, the rest is `other`. A step taken back never happened, nor did its undo (read from the newest). What no step tells is `other`, and so is what a step changes that sets a whole list at once: a page chosen, or an earlier version brought back, puts nothing beside anything by hand.

   **The steps are replayed, one by one,** and after each the neighbours, the openings and the parts are compared with what they were before it (`learn/story.ts`). Only what is new after a step gets that step's mark: what merely moved along, or was renumbered, keeps its story. So one drag that splits a part marks the thing dragged, the pair it now makes and the way it gave its part, and not the five that were pushed down; an AI's column of six things is the AI's whole, whichever way it lies. What the owner did and what another did at once can't be mixed up.
3. **`in`:** the later of who put the thing in this band and who gave the band its way; a thing whose band the steps don't know, because the page and its history disagree, is `other`. **`next`:** who last made the thing before it a different one, by placing either of them, or by taking away what stood between: a pair made by taking something away is the taker's, the owner's only when the owner took it away, and `other` where a link hides what stood between. **No `next`** in a `free` part, whose things are placed, not lined up, or where something between two things stayed behind in a remix. **`opens`:** the later of who placed the first thing and who placed its band. In a remix nobody opened anything. **A remix put down** in one step (things that come `from` another page) is the arrangement of whoever put it down: the pairs among the arriving things are `other`, since the placer didn't make them.
4. **`list`:** what at least half of the lines it shows have, the first that holds in the order above. **`pour`:** the later of who poured it in and who made the thing this kind; a list is poured only when it is another list than the one the thing showed before, so writing the whole fill again with the same list in it pours nothing. **`was`, `swap`:** the last change to another kind. Parts with nothing in them are left out; the front page comes first.
5. **`life`** comes from what a visitor reads: the page's line, its short texts (up to 80 letters) and its elements, never from what somebody told us they love, which stands on no page (2.7). It never holds "love" or "luck and belief", and they leave no trace in it: the four are chosen from what remains, not cut from the four first named. **`far`:** the thing's parts of life, without those two, are two steps or more from `life`; 0 when either is empty.
6. **`own`:** things, list items and facts on the page that a `hand` step really changed: a thing dragged counts, the things renumbered by the drag don't. **`minutes`:** from the owner's first step to their last.

## 3. The store

```sql
create schema brain;  -- Row-level security on every table, no policy, everything revoked from everybody.
create table brain.settings (one boolean primary key default true check (one), salt bytea not null, is_on boolean not null default true,
  held integer, run uuid, begun_at timestamptz, left_at timestamptz);          -- one row; salt: sha256 of two gen_random_uuid()
create table brain.records (id bigint generated always as identity primary key, thing bytea not null unique, voice bytea not null,
  kind text not null check (kind in ('page', 'remix')), came date not null, digest jsonb not null check (brain._plain(digest)),
  at timestamptz not null, before jsonb check (brain._plain(before)), crowd uuid not null, place bytea, read_at timestamptz);
create index on brain.records (voice);
create index on brain.records (place) where place is not null;
create table brain.refusals (day date, why text, times integer not null, primary key (day, why));
create table brain.versions (number integer primary key, made_at timestamptz not null, passed boolean not null,
  stale boolean not null default false, knowledge jsonb, report jsonb);        -- at most 64 KB and 256 KB
create table brain.struck (way text primary key check (way ~ '^[a-z0-9-]{2,48}$'), at timestamptz not null);
create table brain.leaving (thing bytea not null, at timestamptz not null);  -- records still to take out: the store was busy

-- Granted to hrizzup_app, the site's role inside a transaction that carries the person's claims:
brain.offer(kind text, who uuid, thing text, digest jsonb, place text) returns jsonb    -- {in: true} or {in: false, why}
brain.forget(thing text) returns jsonb                                                  -- {gone: true}, or {gone: false}: ask again
brain.live() returns jsonb                                                              -- {version, knowledge, struck, due, keep}
brain.learn_begin(at_once boolean) returns jsonb                                        -- {run, records, struck} or {run: null, why}
brain.learn_end(run uuid, knowledge jsonb, report jsonb, passed boolean) returns jsonb  -- {version} or {version: null, why}
-- The same role, but private.signed_in_admin() refuses everybody else (42501); so does learn_begin(true):
brain.console() returns jsonb
brain.strike(way text, is_struck boolean) returns jsonb
brain.go_back(version integer) returns jsonb                                            -- null: go on
brain.switch_on(is_on boolean) returns jsonb
-- Granted to nobody:
brain._words() returns text[]   brain._keys() returns text[]   brain._plain(j jsonb) returns boolean   -- immutable
brain._salted(what text) returns bytea   brain._forget(who uuid, thing text) returns integer   brain._tidy() returns jsonb
brain._let_go(who uuid, thing text) returns boolean   brain._waiting(out first_read, out first_left)
brain._words_for(key text) returns text[]   brain._shaped(j jsonb) returns boolean       -- section 2's shape: each key with its own words
studio._tell_brain()    -- trigger on studio.live, after delete, a new page_id or off: _let_go(null, old.page_id)
identity._tell_brain()  -- trigger on identity.account_members, after delete, when the person has no row left: _let_go(old.user_id, null)
```

All are `security definer` with `search_path = ''` and a comment. Bodies in `brain` name nothing outside it but `auth.uid` and `private.signed_in_admin`. No trigger on `auth.users`: a test forbids it.

1. **`_plain`:** at most 24 KB, every key in `_keys()`, every text in `_words()`, every number whole and 0 to 999, no true, false or null. `_words()` is the kinds, the parts of life without the two, the bands' ways, `Listed` and `By`. Words are only added, database first.
2. **`_salted`** is sha256 of the salt and `voice:<sign-in id>`, `thing:<page or remix id>` or `place:<UTC day>:<place>`.
3. **`offer`** judges the digest before it touches a row. `who`: a page by anybody but `auth.uid()`, a remix without an admin signed in; nothing else happens. `off`. `shape`: `_plain` (asked first: a failed check prints the row into a log) and every key there. For pages `few` (`own` under 3), `quick` (`minutes` under 2). A new thing: `flood` when its place holds 20 records of that day (advisory lock), else a row with the place's crowd of that day, or a new one.
4. **A known thing:** the same digest changes nothing. Otherwise the old one becomes `before` if it has stood a day, and the new one gets `at` now. `voice` is the last publisher.
5. **Every other refusal, and every error once it is clear whose page it is (caught: `error`), takes the record out** and adds one to `refusals`, so an old digest never outlives what the page shows.
6. **`_forget`** locks `settings` if there is something to delete. If a deleted row had been read: versions made since are `stale`, `left_at` is set if empty, a run under way is cancelled (`run`, `begun_at` null). It may wait and raise, so a publish, a takedown and a deletion reach it through **`_let_go`** alone: 200 ms at most, once a transaction, and what can't be done then is written into `leaving`, which waits for nobody. Whoever has the settings next (`learn_begin`, `learn_end`, `go_back`, `_tidy`) empties `leaving` first; `live` and `console` count it as gone already (`_waiting`).
7. **`live`:** the newest version that passed, has knowledge, isn't above `held`, and isn't stale (or `left_at` is younger than a day). None, or off: null, the written book. `struck` always. `due`: on, and `begun_at` empty or over a day old. `keep`: at most 600 seconds, never past the lapse.
8. **`learn_begin`** locks `settings`: `off`, `running` (a run under five minutes old), `not yet` (begun within a day, unless at once). It hands out `digest` if that stood a day, with `before`, else `before` alone: the newest 5,000, by day, kind and digest, voices and crowds numbered by first appearance. Sets `read_at` where it is empty: the first read counts, or an older version could outlive somebody it had read.
9. **`learn_end`:** `late` unless `run` is the current one. Empties stale versions, adds the next, with knowledge only if it passed, clears `run` and `left_at`.
10. **`_tidy`** is a job of its own, every hour (`brain-tidy`), so that what a stale version held is gone within the day: places of earlier days, refusals over 90 days, lapsed versions' contents, all but the last 90 versions, the one that is live and the one `held` names.
11. **`console`:** on, held, running; 30 versions with their reports; 30 days of arrivals and refusals; strikes. Counts in fives, nothing under five different voices.

Tried: all of it, exact forgetting included.

## 4. The learning

```ts
// @hrizzup/brain/learn. Same input, same bytes: no clock, fixed seeds, sums in sorted order, two decimals.
export function learn(records: Read[], struck: string[]): { knowledge: Knowledge; report: Report; passed: boolean };
type Read = { voice: number; crowd: number; kind: 'page' | 'remix'; came: string; digest: Digest; before: Digest | null };  // without own, minutes
type Word = Kind | Listed;                                  // a thing's word: its list's, else its kind
type LearntWay = [verb: 'beside' | 'first' | 'band' | 'pour' | 'swap', a: Word, b: Word | Way | '', far: 0 | 1, home: Goes[]];
type Knowledge = { ways: LearntWay[]; dose: Record<string, number>; reach: 1 | 2 };   // loading skips what it doesn't know
type Report = { records: number; ones: number; ways: { id: string; ones: number; lives: number; days: number; dose: number }[];
                apart: number[]; reach: 1 | 2; why: string[] };                       // counts in fives (3 lives as 3), nothing under five ones
export function toPattern(way: LearntWay): Pattern | null;  // null: never an idea. id: `<verb>-<hash of verb|a|b|far in 8 hex>`, so a strike holds
// @hrizzup/brain. Pattern loses kept, tried, people, kinds, state, since; it gains far, and or: the same idea in other forms. Need gains a: 'thing' with word.
type Learnt = { version: number; ways: LearntWay[]; dose: Record<string, number>; reach: 1 | 2; struck: string[] };
export function open(page: PageLike, asked?: { shelf?; today? }, taste?: Taste): Open;  // suggest() is choose(open(page)): about 1 ms
export function choose(from: Open, taste?: Taste, n?: number, asked?: Asked): Idea[];  // asked.learnt, asked.seed
```

**4.1 Counting.** O people did a way, E is what chance alone would bring.

| Verb | a, b | By hand if | Chance on one page |
|---|---|---|---|
| `beside` | Two different neighbours, sorted | `next` | Pairs like this among the pairs the others' hands left, as many as the hand made, drawn one after another |
| `first` | What opens the page | `opens` | Its share of the things |
| `band` | A thing, its band's way | `in` | Its share of the places the others' things leave, as many draws as things put by hand into such bands |
| `pour` | A list word, the kind holding it | `pour` | The kind's share in everybody's pours, thrown once for each pour on the page |
| `swap` | The kind before, the kind after | `swap` | The kind's share in everybody's swaps, taken from the kinds that weren't that kind already |

`far` when one of its things is far, never for `band` and `swap`; far and near count apart. Other verbs come from our study only.

1. A page where the way also stands by `idea` or `other` is left out of both sides. **Chance is counted without putting back** (`takenOf`): of `c` places among `n`, `d` draws miss all of them with Π(1 − c ÷ (n − i)), so the chance is 1 minus that, never above 1. What the others' hands took is off the places first. Two pairs that share a thing have only two sides, so they lie beside each other together less often than drawing knows: three quarters of what that misses is added back (`SIDES`). Tried on seven kinds of random page (tiny, large, little and much by hand, much alike, a few big parts, kinds swapped): found ÷ said stays between 0.92 and 1.08 wherever 150 stood or were said. A swap's share is the odds underneath it: swaps that did not happen because a kind was already that kind are not counted as swaps that could have, which twelve rounds of one sum settle (`sharesOf`).
2. **Ones:** records with the same voice or crowd, or copies, are one. **A voice and a crowd** are matched one to one (the largest matching, found the same in any order of the records): two people who happen to share an address are two. **A copy** is a page of eight ways by hand or more that keeps nine in ten of the pieces of another (a piece: two neighbouring things with their kinds, how their part lies, and who put and joined them): a copy with a line added still counts, and two beginners who put alike things down don't, however alike their small pages are. A page joins **the first page of a lump** and never one that only copies another, so copies don't chain (tried: 3,000 people stayed 2,990 and more). It did a way if any record did; its chance is 1 − Π(1 − p). In a share it counts each pair once. The very same page twice within one is one throw.
3. **Weight** is 1. When a page's mean distance to its five nearest is in the top quarter (from 40 pages on), its one weighs `clamp((B + m) ÷ (10 − k), 1, 2)`, 2 from k = 10: m others and k such ones did the way; B is 20 for a written way, else 0. So nobody is above a tenth. Each one's newest page speaks for them here and in 4.4 (records of one day in the order of a hash).
4. **Distance:** half the share of kinds, list words and band ways two pages don't have in common, half the mean difference of their five measures.

**4.2 A new way goes on** with 10 ones, 3 main parts of life and 5 days; `O ≥ 1.5 E` and `O ln(O ÷ E) − (O − E) ≥ ln 1000`, without weights; not struck; made by no written pattern. At most 100, the least likely first. `home`: up to three parts of life with five ones or more each; none when these are fewer than half of all, since it is at home everywhere then. Tried: chance is one in a thousand for each way, and there are many ways, so about one version in a hundred holds a false one (3 of 354 crowds of 100 to 1,000 random people, beginners and swaps among them). That is one possibility in our own words, one strike takes it, and later versions usually drop it; a habit of four in ten shows at 100 to 200 people (common things, 6 of 6 at 200) to 800 (rare).

**4.3 Dose,** with weights: `clamp((O + 5) ÷ (E + 5) × kept × min(1, keptIdeas), 0.25, 3)`, each kept `(stayed + 17) ÷ (again + 20) ÷ 0.85`.

- `again`: there in `before`; `stayed`: still in `digest`. `kept` counts ways done by hand, `keptIdeas` those taken from us, so our echo can only lower.
- 5 is twenty people at a way's usual chance, one in four or five. (Tried, 300 people: ideas gain 33 per cent; with 20 in its place, 19.)
- A written pattern takes the geometric mean over `waysOf(pattern)`: carried out on the panel, read by `digest`. None: 1. Trust 5: never below 1 before the brake.

**4.4 Reach:** the newest 200 pages in four windows of 50. If the mean distance falls by 1 per cent or more three times running, 2, else 1. `why` says so.

**4.5 From a way to an idea,** with one table of nouns ("a map", "something on paper"). Stage 3 with `far`, else 2. The idea is a far one with `far`, or when every `home` is two steps or more from the page.

| Way | When | Does | Says; why |
|---|---|---|---|
| `beside` | One alone, the other elsewhere | `next` | "Put {b} next to {a}."; "Nothing else is in the same part of the page as {a}." |
| `beside` | One alone, the other a list in the drawer | Shows it there | "Put “{list}” next to {a}."; "Nobody can see “{list}” yet, and nothing else is in the same part of the page as {a}." |
| `beside` | One alone, the other missing | Asks for words, a picture, a list, a link or people; else `piece` | "Give {a} company: a map, {piece}."; the same |
| `first` | On the front page, not first, and something else opens the page now (`starts`) | `up` | "Let {a} open the page."; "Now the page opens with {now}." |
| `band` | In a band of another way, never for `free`; the way that lays things out names two things in the same part | `way`; `own` for one thing alone | "Lay {a} and {b} out as a row."; "That part of the page is a grid now." For a list alone, nothing is laid out: only a plain column, or the whole screen |
| `pour` | A list like this, in no piece yet | `piece`, `pour` | "Show “{list}” on a clock: {piece}."; "The lines of “{list}” have days on them." (a plain list has "one short line for each thing") |
| `swap` | Never an idea | Lifts that kind in `concepts()` | |

A whole page and a background are never an idea either.

**4.6 Choosing:** the weight is dose × fit × rarity, where rarity comes from how many of the panel's pages a move fits (`knowledge/book/common.ts`), so a move that fits everybody comes last. What somebody told us and nobody can see yet comes first, eight to one. Of every four, where the page has them: two ask, one is far (two at reach 2), at most one is learnt, since its line is plainer. A weight alone doesn't keep that (tried: 31 of the panel's 192 fours missed one), so each choice looks ahead: it is drawn again when the places left couldn't hold what is still missing.

**4.7 The brake:** the panel is 24 invented pages (eight parts of life, three sizes, a bakery open on three days of seven) × 8 seeds × 4 ideas. A pattern above 8 per cent has its dose multiplied by (0.08 ÷ share)³, up to 12 rounds (tried: five for 40 patterns, none for 120). Without records no written pattern passes 5.3 per cent, so `NOTHING_LEARNT` holds no doses.

**4.8 The exam,** on the panel, fails when an idea can't be carried out or breaks a page, a line has a gap or a forbidden word, something struck comes up, two of a kind follow each other, a pattern passes 8 per cent, less than half ask, or no far one comes where there is one. It fails too below 95 per cent of what the written book alone reaches at the same reach (never the last version, or it could slide) in different patterns shown, or in the mean distance of the pages after their ideas, and **below 90 per cent in needs met**. A need is a check on the page itself, not on the name of a pattern (`panel/needs.ts`: the list is shown, the hours, the song, the links, what somebody loves; a gift looked at first, a gift told with a picture; what we need as a new list): it is met when the page after the idea shows what the check asks for and did not before. Needs are counted over 64 draws of each panel page that has needs (ideas drawn again with other seeds), not eight, since a count on few draws moves by 4 to 5 per cent by luck alone; on 64 it stays within 2.3 per cent, so 90 per cent is the floor the count can keep: the written book meets 776 of 1,088 there. An idea that leaves a part of the page empty, with no thing and no title, fails too (a thing moved out of its part takes the part with it if it was untitled). The console draws its examples on these pages. The old version stays, and the next day's sits the exam again. Tried, on versions made of 1, 10, 25 and 100 true habits: all 10 of 10 pass; a version whose ways are spoilt (dose 40 on every pattern that is no need) gets 0.7 of the written book's needs and fails, saying "fewer needs".

## 5. Running it

1. **When:** the request that finds `live()` uncached and `due` starts one run after its answer (`after`). "Learn now" uses `learn_begin(true)`. A run takes about a second, in stretches of a quarter (`learning`), so whoever else asks that server waits no longer than that.
2. **Only on staging and production.** A preview and this Mac share staging's database and run code nobody has merged: no offers and no runs there, and a page published there is forgotten, since the old record may hold what was just hidden. No offers from test accounts or for a `sort` other than `mine`.
3. **Cache:** Redis, `redisKey(prefix, 'cache', 'brain', 'live', 'v1')`, for `keep` seconds. After `learn_end`, `strike`, `go_back` and `switch_on` a mark stands in its place for ten seconds, and the copy is written only where nothing stands, so whoever read the old answer just before comes too late with it.
4. **Locks:** settings, records, place, refusals. Calls to `brain` come last in a transaction.
5. **Budgets:** `digest` 5 ms, `offer` 10 ms, knowledge 16 KB, `learn` 10 s for 3,000 pages (tried: counting and distances, 0.3 s).

## 6. What other lanes do

- **Lane A,** last in the transaction of a publish, of bringing a version back, of every change to the main link, of taking a page off or putting it back, and of the switch "Don't learn from my page": `await tellBrain(tx, { id, owner, who, place, shelf })` of the site's `lib/brain/gate.ts`. It reads the live version, the main link, the steps up to that version and `beside.learn` by itself, then offers the page or forgets it; it answers nothing. A page that changes hands loses its steps, so all of them are its owner's. A remix: `remixDigest` at `market.offer`, kept beside it with the maker's sign-in id; `offerRemix` at `market.yes`, once the maker's sign-in is locked (`for key share`) and still there, `forgetRemix` when it goes.
- **Lanes B and D:** steps from our ideas and concepts are `{ who: 'code', name: 'idea' }`. **B:** the line and the switch on the publish screen.
- **This lane's migration** comes after `studio.live` and updates two tests that list things: `daily_jobs`, `function_references`.

## 7. Attacks and edges

| What happens | What must happen |
|---|---|
| Twenty accounts, or a group of friends | One voice from one place in a day. Over many places and days they pass as many: one idea in our words, below 8 in 100, gone with one strike |
| A flood; many phones behind one address | Twenty a day, one voice: slower, never wrong |
| A digest sent twice; for somebody else | No change; `who` |
| A message in a key or a name | Never in a digest; unknown words are refused |
| Orders on a page or in stored knowledge | Never read; every sentence is ours |
| Publishing and taking down in a loop | The day starts again; nothing piles up |
| Two publishes at once | The page's row lock orders them |
| Somebody leaves while it learns | `late`; the next request starts again |
| Nobody asks for days after that | The first request gets the written book and starts a run |
| A run dies | Tried again after a day; the console shows it |
| Somebody gets hold of the store | They could match a record to its public page by its shape: so only the functions read it |
| Somebody who published for an organisation deletes their account | The record goes; the page comes in when next published |
| A backup is put back | Taking the pages down again clears the records |
| Testers | Teach staging's brain only |

## 8. Tests

`charter.test.ts` fails when a numbered line has no test whose name starts with its number, or a test names a missing line. D: the database (`infra/supabase/tests/brain.test.sql`). W: the site's `lib/brain`, with stand-ins. The rest: the package.

| Line | Proof |
|---|---|
| 1.1 | No sentence of ours says "best", "top", "perfect" |
| 1.2 | A frozen page survives every call; every step has its way back |
| 1.3 | Half the panel's ideas ask, learnt or not |
| 1.4 | No dependency, no `fetch`. D: off, nothing is offered, learnt or live |
| 2.1 | A digest has exactly section 2's fields |
| 2.2 | `_words()`, `_keys()` match the lists. D: `_plain` refuses a sentence, a key, a fraction, a long number, at any depth |
| 2.3 | 20 pages full of names, links, faith, illness, love: none of it in a digest |
| 2.4 | D: no id or address in any row or answer; the site's role reads no table |
| 2.5 | W: only publishing and a remix's yes call `offer` |
| 2.6 | D: no body names another schema; the site's role runs exactly nine functions |
| 2.7 | Each line of `tasteOf` names its source; crossed out, ideas change; what somebody loves changes no digest |
| 3.1 | No field called score, rank, top or best |
| 3.2 | `fits` answers `fits` and four codes only |
| 3.3 | Forbidden phrases; no `why` shows where it is false |
| 3.4 | The sentence goes with the first learnt way |
| 3.5 | Four people are missing in the report; examples come from the panel. D: null in the console |
| 4.1 | An AI's steps are never `hand`; neither is what an AI, our idea or a hidden thing takes away from between two things; what the main link hides is in no digest. W: drafts, unkept gifts, examples, test accounts, previews are never offered |
| 4.2 | A gift has nothing by `hand`; after one change, exactly that: three `next` when something between was taken away, one drag that splits a part marks the thing dragged and its pair, one thing `own` |
| 4.3 | D: 23 hours old isn't read; taken down before, no row, no stale version |
| 4.4 | 500 bad pages change no idea. D: a refusal keeps nothing else. W: publishing ignores the answer |
| 4.5 | Five pages of one person, a crowd, a copy: one; a voice and a crowd are matched one to one: somebody whose second page comes from another place is one more person than the crowd, and one voice from the places of five finders can't make five of them one. D: a place's crowd; the tidy clears places |
| 4.6 | A page full of orders gets its plain twin's ideas |
| 5.1 | 9 people, 2 parts of life or 4 days wait; 10, 3 and 5 go on; 3,000 by chance bring none; 9 of 10 on a page of three things aren't a habit, on four things they are (one and a half times chance) |
| 5.2 | Three strangers keep a dose between 0.6 and 1.6, two hundred pass 2 and 0.5; no weight above a tenth |
| 5.3 | A hundred taken ideas change no dose; a hundred taken off lower it |
| 5.4 | One spoilt book for each fault fails, and says why ("fewer needs" from blanked visits). D: `not yet` within a day; a failed version never lives |
| 5.5 | The report says what each way stands on. D: after somebody leaves, `learn_begin` answers the bytes of a store they never entered |
| 5.6 | D: held until go on; a stale version is refused |
| 6.1 | Four different ideas, one far, and a far way is marked far; none once everything left was shown or refused (no page we could build empties the book by itself: at least three questions stay) |
| 6.2 | At most 8 per cent, also after 3,000 who all do the same; never two verbs in a row |
| 6.3 | Nine people, one unlike, aren't ten; weights follow 4.1, and an unlike page's weight goes on what it did and on its chance |
| 6.4 | Three falls reach further; two, or a wobble, don't |
| 7.1 | Trust 5 holds; a struck way isn't learnt though everybody does it. D: only an admin strikes; it outlives `learn_end` |
| 7.2 | `learn` answers three things. D: words, settings, versions change only through the nine |
| 7.3 | "This is something else" takes only list words. W: the switch forgets at once; line and switch are on the publish screen |
| 7.4 | Lists and verbs are pinned; unknown words in knowledge are skipped |

**Beyond the numbered lines** (the package's own files): `learn/story.test.ts` replays steps (a drag, an AI's column, what is taken away, a remix, a loose sheet, love and luck, who poured a list, a page and steps that disagree); `learn/people.test.ts` beginners, copies, chains, order; `learn/chance.test.ts` the odds on seven kinds of random page, and that others' places are taken off first; `learn/nothing.test.ts` 50 to 3,000 random people teach nothing; `learn/habits.test.ts` a habit of four in ten shows at 100 to 400 people; `learn/exam.test.ts` the needs, their floor, the 8 per cent limit and the empty part, each just above and just below; `learn/versions.test.ts` versions of 1, 10, 25 and 100 true habits pass, a spoilt one fails.

The lane's proofs 2 and 3 use invented people whose likings spread by 0.8 (in log). The dose alone just reached a third: if the whole misses it, say so, and never tune the learner to the test.
