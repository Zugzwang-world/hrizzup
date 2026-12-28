# Reading a link

How Hrizzup reads an address somebody pastes: a song, a film, something for sale, a place, words, a picture. Written on 28 December 2026 with its code (`product/web/lib/reader/`, `product/web/lib/studio/reading.ts`). People bring the story; copying a title, a cover, opening hours and an address by hand is work we can do for them.

## 1. What comes back

`read.link` answers what the place itself says: its sort, title, who made it, some words, a price, where it is, its phone, its week, who can play it on a page, and up to three pictures. **None of it is on the page yet, and nobody calls it true:** its owner sees all of it and taps what is right.

- The pictures are files of the page already (cut to our sizes, without what the camera wrote), so a page never shows one that lies somewhere else, where it could change or go. Those no step names are the first to go when that person's 100 MB are full.
- `to` is the address to keep: where a short one led, without what follows people around (`utm_…`, `fbclid`, `si`).
- `read.text` hands an element what stands at an address, word for word, up to 1 MB.

## 2. How it is read

1. **Places we know** hand out the little we need by an address made for that (oEmbed): YouTube, Vimeo, Spotify, SoundCloud, Mixcloud, TikTok.
2. **Everybody else** is read from what their page says of itself for those that link to it: JSON-LD first, then its `og:` tags, then its title. One walk from tag to tag; it isn't a parser of HTML and never runs anything.
3. **Places that let no machine read** (Instagram, Facebook, Threads, LinkedIn, X, Google Maps) are never asked. The answer is one plain line that says what to do instead.

Turned down: a browser that opens the page (slow, and it runs somebody else's code for a title); a service that reads links (an account, money, and it learns what people paste); showing what was read as if it were settled.

## 3. What keeps our server out of trouble

An address from outside makes our server ask somebody for something, so (`open.ts`):

- only `https`, on its usual port, with a public name: no numbers, no names of a house or a cloud, no password in it;
- the name is looked up, and **every** place it leads to has to be public; the connection then goes to exactly those, so a name that answers differently a moment later changes nothing;
- each redirect is checked like the first address, three at most;
- 6 seconds for all of it, the pictures too, and 2 MB of a page or a picture, counted after unpacking, so something small that unpacks to something huge stops there;
- what is read is walked once from its beginning to its end, whatever is in it, so no page can keep the server busy;
- never our own addresses;
- 20 an hour for one person, or from one address while nobody is signed in. When it can't be counted, nothing is read;
- what the place says is only ever text: cleaned of signs that steer a screen, cut to length. An error never repeats a word of it;
- it says who it is (`HrizzupReader`). A place that doesn't want us can tell, and then we don't pretend to be somebody else.

`open.test.ts` tries the ways in; `read.test.ts` reads ten kinds of addresses, played by a server on the same machine.
