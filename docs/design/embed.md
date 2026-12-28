# Elements' files: the gate, the sealed address, files in pieces

How an element of the library gets from the private repository to a page here, and why it can do no harm once it runs there. Written on 28 December 2026 with the code it describes: `product/web/app/embed/`, `app/api/v1/shelf/`, `lib/studio/{gate,embed,sealed,objects,send-file}.ts`. "Tried" means tried in Chromium and in Safari's engine; `e2e/journeys/sealed.spec.ts` tries it again on every pull request that runs the Screen check.

## 1. The decision, and what was turned down

- **The gate** takes a pack of files whose SHA-256 stands in the merged records (`@hrizzup/shelf/files`), all or nothing, and stores each once under its hash. Nobody needs a key.
  - A key for each sender: it can leak, and guards nothing that the hash doesn't.
  - Multipart or zip: a parser for strangers' bytes. A straight upload into the bucket: R2 checks no SHA-256.
- **`/embed` and `/files` are answered by our own functions,** which look the address up and pass the bucket's bytes on.
  - Straight from the media address: a second host in every policy. Worth it later, when there are many sounds.
  - As static files of the site: 62 MB in this repository.
- **The long policy only on HTML,** two words on everything else.
- **The policy's address comes from the request's host if that is one of ours,** otherwise from `siteOrigin()`.

## 2. Facts that decide the shape

1. **`'self'` can't be used in a sealed frame's policy.** In Safari's engine nothing of the element loads then; in Chromium it works and lets the element call our own calls too. The element's own folder is written out.
2. **A piece (206) is never kept at the edge.** Its answer must stay a 206, or an iPhone plays no sound. So sounds and films get no edge header until it has been tried on the test site and on a real iPhone.
3. **Audio worklets start from `data:` or a file of the element's own,** never from `blob:` (refused in Safari's engine). Workers start from `blob:` or `data:`, never from a file (refused in both).
4. **`import()` with an address of its own works only in a `type="module"` script.** From a plain script that came as a file it fails, since a sealed frame counts its own files as somebody else's.
5. **What lies in the media bucket is public at its own address.** So a file goes in as `application/octet-stream`, or an element's page would run there without its seal.
6. **A frame is no protection against an endless loop:** the page around it stands still too. Only looking at elements before they go on the shelf helps.

## 3. Rules

**1. One interface for stored bytes,** `lib/studio/objects.ts`: `open(key, range?)`, `put`, `list`, `remove`. Behind it the media bucket, or a folder on a developer's machine.

| Address | Object |
|---|---|
| `/embed/<site>/<element>/<version>/<path>` | `shelf/<sha256>` |
| `/files/<id>/<size>` | `studio/<id>/<size>` |
| `/files/still/<name>.webp` | `studio/still/<name>.webp` |

**2. A pack** is `application/octet-stream`, at most 4,194,304 bytes in all (a Vercel function takes 4.5 MB):

```
4 bytes     how long the header is, big-endian
header      JSON, at most 64 KB: {"hz":1,"files":[["<sha256, 64 hex letters>",<bytes>], …]}   1 to 200 files
bytes       the files one after another, in that order, nothing after the last
```

**3. `POST /api/v1/shelf`** refuses in this order, the cheap refusals first: not on production; the type and the length announced; too many packs from one address (Redis, 120 an hour; Redis down: go on); more bytes than announced; the header's shape, a hash twice, a hash the records don't name, a wrong size; too many packs in all (1,000 an hour, counted only here, so nonsense can't close the gate to everybody); and last the SHA-256 of each file. One wrong file refuses the pack and nothing is stored. What is there already is not written again. `GET /api/v1/shelf` answers what the records name and storage lacks (60 an hour from one address, 300 in all, since each may list the bucket).

Sending is `node scripts/shelf-send.ts <folder> <address>` in `product/web`: it asks, packs, sends, and asks again until nothing is wanted. A preview knows its own branch's records, so a new element can go there before its pull request merges.

**4. An element's version never changes:** browsers keep its files for a year. A changed file is a new version, and the old record stays, since pages name it.

**5. `GET /embed/…`** looks the element, the version and the path up in the records, exactly as written. Not there: 404, never kept, no guessing. The type comes from the ending, by one table; another ending is no file.

**6. The policy** (`own` is the element's folder, `kit` is `<origin>/embed/kit/`, the scripts elements share, `theirs` is `<origin>/files/`):

```
HTML:  sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms; default-src 'none';
       script-src <own> <kit> 'unsafe-inline' 'unsafe-eval' blob: data:; style-src <own> 'unsafe-inline';
       img-src, media-src, connect-src <own> <theirs> data: blob:; font-src <own> data:; worker-src blob: data:;
       frame-ancestors <origin>; form-action 'none'; base-uri 'none'
Else:  default-src 'none'; sandbox
```

**7. The page around it** carries `X-Frame-Options: DENY` and a `frame-src` that names only our own frames, the players and the check at sign-in (`next.config.ts`, `lib/players.ts`); on a preview also Vercel's own toolbar. The second is what keeps an element from leaving with what it knows. `/embed/` alone goes without the first. The addresses that belong to one person (`/link`, `/gift`, `/meet`) send no referrer and stay out of search engines.

**8. The frame** is `sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"` with `referrerpolicy="no-referrer"`, never `allow-same-origin`. If it loads a second time by itself, it has gone somewhere: take it away and put the still back.

**9. What the two addresses send**

| | Whole (200) | Piece (206) | 404 | 416 |
|---|---|---|---|---|
| `Cache-Control` | a year, `immutable`; an element's page an hour, since it carries its policy, and a tighter one must reach everybody soon | the same and `no-transform` | `no-store` | `no-store` |
| `Vercel-CDN-Cache-Control` | a year, up to 10 MB, no sounds or films | none | none | none |
| `Vercel-Cache-Tag` | the file's, the still's or the element's | none | none | none |

Next.js takes `Content-Length` off every answer of a route, so a browser counts a piece by its `Content-Range`. Always: `Access-Control-Allow-Origin: *`, `Cross-Origin-Resource-Policy: cross-origin`, `Accept-Ranges: bytes`, and never a cookie. Several pieces at once, or an odd `Range`: the whole file.

## 4. What a hostile element could try

| It tries | What happens |
|---|---|
| Cookies, storage, a service worker | Refused: it has no origin |
| Our calls, another page of ours, the page around it | Refused by the policy, the browser, or both. It never learns the page's address |
| Another element on the same page | It can't read it, load its files or send it away. It can send it a message, so an element takes `start` only when `event.source === parent` |
| Fetch, beacon, socket, picture, font, script, style, film, prefetch, `ping`, forms, frames in the frame, workers | All refused |
| Leaving with what it knows, or taking the whole window away | Refused |
| Opening a window | Works after a tap, with anything in its address. Our elements' links need it |
| A policy report of its own (`<meta http-equiv>` with `report-uri`) | Works in Safari's engine, without a tap |
| `preconnect`, WebRTC | The first makes a bare connection in Safari's engine, the second can be set up in Chromium |
| An endless loop | Freezes the page |

So the packer refuses an element whose files hold `http-equiv`, `report-uri`, `preconnect`, `dns-prefetch` or `RTCPeerConnection`, or an outside address anywhere but in a link. That catches slips, not malice. An element only ever has what this visitor sees, which is good enough for the library's own elements. **Elements by strangers need a web address of their own first.**

## 5. Edge cases

| Case | What happens |
|---|---|
| A record is merged, its files not sent yet | 404, never kept; the still stands. Send them right after the merge, or to the preview before: both use one bucket |
| A file over 4 MB | Can't pass, and the packer says so |
| Two elements share a file | Stored once, two addresses |
| On a preview | A person's browser shows stills only: the preview's login doesn't travel into a sealed frame. The checks send their header with every request; people look at staging |
| Production, before launch | Every address here answers 404 before anything is read |
