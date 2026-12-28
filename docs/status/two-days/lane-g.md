# Lane G: elements' files, pictures, and the door for a person's own AI

The builder's two-day run, 28 to 30 December 2026. This lane brings the library's elements to a page and seals them, keeps people's own files, takes the photographs, prints, and lets a person's own AI in. It serves the product's rules on never a model from us, on every element being our own, and on people bringing the story (PLAN.md, section 2).

## Done

- **The gate and the sealed address** (`docs/design/embed.md`): files of merged elements are accepted by their SHA-256 alone, with no key, and served from `/embed/…` under a policy that lets an element have all it needs and send nothing out. A hostile element tries 37 ways out in both engines on every Screen check (`product/web/e2e/journeys/sealed.spec.ts`).
- Every page now says which frames it may hold, and `/link`, `/gift` and `/meet` send no referrer and stay out of search engines (`product/web/next.config.ts`).
- **People's own files** (`product/web/lib/studio/files.ts`): the browser names a photo, a cut-out, a sound or a 3D file and it may stand on the draft before it has travelled. The bytes go straight to the private bucket; the server reads what really came and makes what is served from it (400, 760 and 1200 wide as AVIF, the largest up to 2000 as WebP, upright, without what the camera wrote). A page is never published with a file still on its way. What no page names any more is swept away after each new file.
- **The trial** ([#264](https://github.com/Zugzwang-world/hrizzup/pull/264), closed on purpose): a quiet browser starts inside a Vercel function. The first picture takes 3.0 s, of which 1.8 s are the browser's start, the next ones 0.6 s, six at once 0.7 to 2.3 s, with 110 MB in use beside the browser. It draws three dimensions too, and reaches our own pages behind the previews' login. Its Linux has no letters but Latin ones and no emoji, so the photographer brings typefaces along.
- **Staging's front gate** (`infra/vercel/firewall.json`): people's own AIs, chat apps that draw a link's preview, elements in their sealed frame (they send no cookies) and an iPhone's media reader can't show that they passed a bot challenge. Each is let through to exactly what it needs, with a limit of its own.
- **The door for a person's own AI** ([#274](https://github.com/Zugzwang-world/hrizzup/pull/274); `docs/design/ai-door.md`, `product/web/lib/door/`), at `/api/v1/connect`: Claude or any app that speaks the Model Context Protocol comes in with a code and a tap of its person. It can read the page, find things for it, change it, ask and take back, and each change is on the person's screen within a second. It can't publish, read messages or reach another page. Phone numbers and mail addresses it is not told: a few words stand in their place, and the real ones come back where it writes those words. For an AI that can't come in, one text to copy and one place to paste its answer. A journey plays Claude's part on every pull request's preview (`product/web/e2e/journeys/studio-door.spec.ts`).
- **What a Claude missed at that door** when it played six wishes and knew nothing of our code: it sees the person's photos now (one, or twelve on a sheet), is told which thing shows which photo and where a tap leads, and hears what each change really brought. A search says plainly when the shelf has nothing on a subject.
- **Reading a link** ([#276](https://github.com/Zugzwang-world/hrizzup/pull/276); `docs/design/reading.md`, `product/web/lib/reader/`): somebody pastes an address, and `read.link` answers what the place says of itself, with up to three pictures that are files of the page already. Nothing is on the page before its owner taps it. `read.text` hands an element what stands at a public address. Only public `https`, every place a name leads to looked up and checked, 6 seconds, 2 MB, 20 an hour a person.

## Doing

- The photographer.

## Next

- Print; trying to break it all.

## Decisions

- An element may load scripts from its own folder and from the kit elements share (`/embed/kit/`), nothing else.
- Sounds and films are not kept at Vercel's edge: a piece of a song must stay a piece, or an iPhone plays nothing.
- What a preview's own branch names in its records can be sent there before the merge, since both use staging's bucket.
- Every look at a file writes under names of its own, so two at the same time never touch each other's pictures.
- Apple's own photo format isn't read on the server; the browser draws such a photo smaller before it is sent.
- The camera gets a function of its own, so its browser is packed with nothing else and stays warm for whoever needs a picture.
- What the person changed by hand after an AI last looked is never changed by it, however late its call arrives.
- Opening hours an AI writes down without a time zone are meant in the one the person's own browser runs on.
- An AI that sends rubbish is tried on every pull request: what it sends is refused in a line that says what would work, or leaves a whole page that can be taken back exactly (`product/web/lib/door/rubbish.test.ts`).

## Open

- On a phone a page can't ask "let it in?" while Claude is in front. Recommended: the tap that opens Claude from the page counts as the yes for two minutes. For the founder to decide.

- Elements made by strangers need a web address of their own before they may run on a page. It is not needed for the library's own.
