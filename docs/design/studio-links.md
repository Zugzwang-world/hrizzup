# Configurable links, end to end

One page, many links, each showing only what its owner chose. 28 December 2026. The database side is in [studio-database.md](studio-database.md) (`links`, `public_page`, `link_page`). "Tried" means: on a small Next.js 16.4.6 site built for production, or on a local database.

Four things that are easy to get wrong:

- **One switch hides a thing everywhere.** The keys are `facts/phone` and `l_x/i_3`: a number switched off also goes from a "Call me" link, a loaf switched off also goes from the price list.
- **Hidden items leave a list before it is poured into an element,** or an element that takes five shows two. A thing that lost what it needs goes, then its band, then its room.
- **A gift's card and `things[].from.page` never leave with a page** unless switched on: the giver's words are personal.
- **Private links are never kept at the edge,** and wrong codes aren't counted: 62^22 can't be guessed, and an office shares one address.

## 1. The decision

**A version holds the whole page, a link holds switches.** One function on the server reads both in one trip, works out what shows and answers a `Shown`, the only type that anything that draws, writes, prints or photographs accepts. The main link is kept at the edge under identity's two tags. A private link is read each time and kept nowhere.

Turned down:

- A copy of the page for each link: 51 copies to change at every publish, and one missed is a leak.
- Hiding in the browser or by CSS: it is all in the bytes.
- Hiding inside the database: a second `resolve` and `shown`, in SQL.
- Private links at the edge, cleared by tag: a cleared copy can come back for 1.6 seconds, a clearing that fails lasts up to an hour, an end date clears nothing. The read takes 0.6 ms in the database.
- The code behind a `#`: no words without scripts, no preview, two trips.

## 2. Rules for the builder

**1. A link** is `{ id, name, sort, code?, show: string[], hide: string[], news: 'show' | 'hide', ends?, off?, made }` (`news` is `new_things` in the database). `shows`, `rooms`, `known` and the stored `fresh` go. A key is:

| Key | What it switches |
|---|---|
| `r_…`, `b_…`, `t_…` | A room, a band, a thing |
| `facts/phone`, `links/u_1` | A fact, or one of the person's links, wherever it stands |
| `l_x/i_y` | An item of a list, in everything filled from that list |
| `t_x/<id>` | An item that is in that thing alone |
| `met/<id>`, `gift` | A person met; "a gift from …" |

**2. `isOn(link, page, key)`** in `@hrizzup/page`, pure, the same code for the server, the links screen and the preview:

| Key | In `hide` | In `show` | In neither |
|---|---|---|---|
| thing, fact, person met | off | on | what `news` says |
| item | off | on | on, unless `news` is `hide` and `hide` names another item of the same list |
| band, room | off | on | on if `news` is `show`, or if something in it is on |
| `gift` | off | on: only `from` leaves | off. At `/gift/<code>`, until it is kept, the whole card shows |

A key that stands in both lists is off. `showsOf(link, page)` gives every key that is off, and that goes into `shown`.

**What goes with a switch** (from the reviews of 28 December 2026):

- A phone number, a mail or a street that is off is also taken out of every text it was typed into, as people type it: with other spaces or dashes, with or without the country, in Thai digits, right behind a word, "at" for `@` (`place/reach.test.ts` has the list). A further page whose name held it gets another address too. Seven digits of a number are enough to find it; a number written in words is not found.
- `prices` and `reach` are two switches over the whole page. `prices` takes out each field an element's record says is a price (`keptBackIn` in `@hrizzup/shelf`). `reach` takes out the fields that are a way to reach somebody, the facts phone, mail and place, and numbers, mails and chat addresses in texts. What reads as a number to call: a country, a leading nought, the American way, ten digits in a row, or any number behind "call" and the like. Dates, hours and prices stay; so does an eight-digit number that says nothing of what it is.
- Whatever the switches say, these never leave: the owner's list names, hidden things, the back of a thing, a field its element's record doesn't name, the IDs a remix came from, a thing without a record, what the gift says (only `from` can), and the facts nothing on a page draws (what somebody loves, for whom, city, country, the song).

**3. The calls.** `links.make { name, show, hide, ends }`: both lists as they stood on the screen. `links.set { show, hide, … }`: only what was just switched. `links.list` adds `fresh`: what is on the page and in neither list ("3 new things are off here"). The screen lists the draft's things and those of the version people see now, and says "still on your live page until you publish" where they differ. It also says that name, line and background show on every link.

**4. One reader:** `lib/studio/public.ts`, with `import 'server-only'`. `pageFor({ name } | { code } | { gift }, word)` answers `{ page: Shown, room, files, stills, base, sort, tags }` or `{ gone, tags }`. In this order: the database, `withoutEmpty`, `showsOf`, `shown` with the shelf, the one room asked for, then files and stills of what is left. `base` is `/mali` or `/link/<code>`, and every address on the page is made from it. The version, the switches, the link's name, the IDs of link and page, and the dates never leave this file; the username neither, on a private link.

**5. `Shown` is a branded type made only there.** `<Sheet mode="show">`, `words`, the text form, JSON-LD, the share picture, print, the front page, the market, explore and the brain's digest take nothing else, so the compiler finds whoever forgets. `readPublicPage` in `lib/identity/page.ts` calls `studio.public_page` from now on. Its readers (the page, `/text`, `identity.pages.get`, MCP) use `pageFor` for format 2, or answer "not found": staying on identity's own function, they would go on telling the old page of somebody who has taken the new one off. With the messages' and meetings' change, `identity.directory` leaves out who has a studio page.

**6. Where hiding applies**

| | Main | Private |
|---|---|---|
| HTML, page data, title, description | `Shown` | `Shown` |
| Text form, JSON-LD, canonical address, API, MCP | `Shown` | They don't exist |
| Share picture, print | made from `Shown` | made from `Shown`, with this link's own code |
| Files, stills | only the IDs left in it | the same |
| Whatever a visitor sends (a message and its "about") | The call names the address; the server looks only in what `pageFor` gives for it, and takes the title from there. Unknown and hidden: one answer | The same. The answer names nobody |
| Remixing the page | from `Shown` | not offered |

**7. Headers and keeping**

| | Main `/mali` | Private `/link/…`, `/gift/…`, `/meet/…` |
|---|---|---|
| `Cache-Control` | as identity's pages: an hour, tags `identity:name:…` and `identity:acct:…` | `private, no-cache, no-store, max-age=0, must-revalidate`. Next sends it by itself once the page calls `connection()` |
| `Referrer-Policy` | as today | `no-referrer` |
| `X-Robots-Tag` | as today | `noindex, nofollow`, on every environment. Not in `robots.txt`: who may not read doesn't see it |
| `X-Frame-Options` | `DENY` | `DENY` |
| `Content-Security-Policy` | `frame-src 'self' https://challenges.cloudflare.com <the players' hosts>` | the same |

The exact rules for `next.config.ts` are in the note on sealed frames (it comes with the frames' files), rule 7 (tried). The players' hosts are one list, shared with `<Frame>`: `www.youtube-nocookie.com`, `player.vimeo.com`, `open.spotify.com`, `w.soundcloud.com`, `player-widget.mixcloud.com`; check each against its real player. No page reads a cookie: its owner sees the same bytes as anybody. No `unstable_cache`, `use cache` or Redis on the way to a private page.

**8. The share picture** is `/mali/share.jpg` and `/link/<code>/share.jpg`. The route asks `pageFor`, finds the still that belongs to what shows now, and turns it into JPEG. Main: kept at the edge for an hour under the page's two tags, so whatever clears the page clears the picture; the browser asks each time. Private: `no-store`, closed with the link. No picture yet: 404, and the page names none. When it is made, the page is cleared once more.

**9. A still's name** is the first 32 hex letters of an HMAC (its key derived from an existing server secret) over the page's ID, the thing **as `shown` left it**, and the look. A bare hash would let somebody check a guess. If there is none yet: the element's own still from the shelf, never the one made for another link.

**10. Clearing.** Publish, `links.set` on the main link, taking a page off, `meet.yes`, `meet.away` and a new share picture hand the database's `purge` to `purgePublicPages`. If it answers `within_an_hour`: again at once, and 30 seconds, 2 minutes and 3 minutes 40 seconds after, in `waitUntil` (the route's `maxDuration` is 300; one question to the edge waits 2 seconds at most, so the last one still fits), and the call answers a `note` for the person: it can take a few minutes until nobody sees it. A page that draws other people's pages (front, market) carries each one's account tag. A copy drawn just before the change can be put away just after the clearing, so a change that was cleared is cleared once more after 1.5 seconds (seen on a preview, 28 December: the page asked for with a query kept the old copy until the purge at 5 seconds). **After each clearing the site asks for the page itself** (`lib/studio/redraw.ts`): every address under the name, the ones it had before the change and the ones it has now, and the text beside each. A cleared copy lies at Vercel until somebody asks; that first visitor waits for the new page, and whoever comes in the same moment is handed the old copy once more (`STALE`), however long ago it was cleared (seen on two previews, 28 December: 5 and 6 seconds old, long after both clearings). So the first visitor is always the site. It passes Vercel's login with the cookie of whoever made the change, to the same address only; it holds no key of its own. If it doesn't get through, the copies are cleared all the same and only that moment stays.

**11. What a visitor of a private link gets**

| | Answer |
|---|---|
| Wrong, renewed, ended, closed, thrown away; page off, replaced or deleted; not a code's shape; nothing left on it | "This link isn't open." One page, 200, the same bytes apart from the code itself |
| Open link, room hidden or never there | "This page isn't here", with a way to the front. The same bytes for both |
| Database down | An error page, nothing kept |

200, because `notFound()` in such a page is empty until scripts run (tried); `noindex` and `no-store` do the rest. The shape is checked before the database is asked. A flood meets a new staging rule in the firewall: 1,200 a minute from one address to these three, whatever the codes (a whole room may scan one flyer on the same Wi-Fi).

**12. A main link with everything off** shows name and line on the background. Switched off, it is "not found", like a name where nothing was published. Private links go on working. Taking the page off closes them all.

## 3. Every way out, and what closes it

| Way | Closed by |
|---|---|
| Next's page data (in the HTML, at `?_rsc=`), prefetching | Only drawn HTML and the props of client components are in it (tried). They hold `Shown`. Rooms ask again, by the same rules |
| Gaps that tell: "2 of 6", a missing number, an empty band | Counting happens after `shown`; a band or room that lost everything goes |
| A button that leads to a hidden room | `shown` takes the target out; the button goes if that was all it did |
| An element | Gets its finished fill and its own files. No list, no handle, no ID of page or link |
| An older page kept by the browser | On `pageshow` with `persisted`, private pages load again. Chrome may keep `no-store` pages for three minutes |
| Service worker | There is none. If one comes, it leaves `/link`, `/gift`, `/meet`, `/studio`, `/files` and `/api` alone |
| `Referer`, links out | `no-referrer`; `rel="noopener noreferrer nofollow ugc"`. "Make your own page" carries neither code nor name |
| History, a shared screen | Can't be closed: who has the address can open it. Renew does |
| Error pages, logs | No address and no code in our own log lines. Vercel's access log holds paths; only the team sees it |
| Measuring visits | Nothing measures today. If something comes, the three private addresses are left out |
| File addresses | IDs can't be guessed. Whoever saved a picture's address keeps it until the picture leaves the page |
| Previews in chats | A chat keeps the picture it fetched |
| Steps, the making-of, notes, answers | Never leave the draft. A public making-of plays only what is on the page now |
| The person's own AI | Works on the draft; is never told a link's code |
| `/Link/<code>`, as a phone may type it | Sent on to `/link/<code>` with the code as it was typed: in a code a capital is a letter of its own |
| Timing | A closed code takes 0.1 ms longer than a wrong one. Who could measure that already holds the code |
| "Scratch it off", "opens on her birthday" | The words are in the page from the start. The element's own text says so to its owner |

## 4. Edge cases

| Case | What happens |
|---|---|
| A new thing, then Publish | Main shows it, private links don't, and the studio said so when it was added |
| A new item in a list shown whole | Shows. In a list with something off: stays off |
| A phone number added later | Off on private links, even where other facts show |
| Something taken off the draft, not published | Still on every link until Publish. The links screen shows it, so it can be switched off now |
| A switch pressed on two phones at once | Both count: only changes are sent |
| An older version brought back | Its things follow the same switches; one that is in neither list is off on private links |
| A person met takes themself off | Gone from both pages in three seconds, on all links |
| Gift kept, page handed over | Private links are thrown away: the giver knew the codes |
| "Ends on Friday" | The end of that day where the owner is, compared by the database's clock |
| A loose band ('free') with a hidden thing | A hole stays. The preview shows it to the owner |
| `/meet/<code>` | Name, line and look of the page, nothing else of it |
| Printed paper after Renew | Leads to "This link isn't open". The screen says so before renewing |

## 5. Tests that must exist

1. **Every byte.** A page with 100 things in every way of a band; in each word, item, fact, title, room, alt text, gift card, file ID and still a word nobody else uses. Six links with random switches. A production build and a real database. For each link ask every address: the page, each room, `?_rsc=` with and without the prefetch headers, `/text`, `.md`, API, MCP, `page.read`, `links.read`, the share picture's source, print, and the same with a slash, capitals and `HEAD`. In headers and body, after undoing HTML, JSON, URL and base64 writing: no hidden word, ID or still. On private ones also no username, page ID, account, other code or link name. **And each shown word is found,** or the test would pass on an empty page. What has to be missing is read off the switches alone, not off `shown`, which is what is being tested.
2. **No address forgotten.** The folders of `app/` are read (`e2e/support/every-route.test.ts`); each stands in the test above or in a short list of those that never show a person's page. A lane that adds one has to choose.
3. `isOn`: the table, line by line. With 300 random pages and links, nothing that is in neither list shows on a private link, whole lists' items apart.
4. The same bytes for all wrong codes (tried: equal apart from the code). The database gives one answer to ten kinds: `studio_links.test.sql`.
5. Three seconds: switched off on the main link and on a private one, watched from a second browser on staging, 20 of 20.
6. Headers of each address in rule 7; `/embed` and `/files` keep their own policy.
7. A film plays under a private link, and its host is told the site's address only.
8. Types: `<Sheet>` refuses a plain `Page` (`@ts-expect-error`).

## 6. Open

- **Previews in chats.** On staging the bot challenge answers 429 to the names WhatsApp, iMessage and the iPhone's media reader give (measured), so a link in a chat stands bare: no picture, no title. Recommended: a firewall rule on staging that lets those readers through to public and private pages and their `share.jpg`, 300 a minute from one address. Anybody can claim such a name, so it opens the pages to machines a little.

Sources: [Vercel: purging](https://vercel.com/docs/caching/cdn-cache/purge), [Vercel: bot management](https://vercel.com/docs/bot-management), [Next.js: headers](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers), [Chrome: pages kept despite no-store](https://developer.chrome.com/docs/web-platform/bfcache-ccns), [YouTube's error 153](https://til.simonwillison.net/youtube/fixing-153-embed).
