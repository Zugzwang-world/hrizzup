# Lane G: elements' files, pictures, and the door for a person's own AI

The builder's two-day run, 28 to 30 December 2026. This lane brings the library's elements to a page and seals them, keeps people's own files, takes the photographs, prints, and lets a person's own AI in. It serves the product's rules on never a model from us, on every element being our own, and on people bringing the story (PLAN.md, section 2).

## Done

- **The gate and the sealed address** (`docs/design/embed.md`): files of merged elements are accepted by their SHA-256 alone, with no key, and served from `/embed/…` under a policy that lets an element have all it needs and send nothing out. A hostile element tries 37 ways out in both engines on every Screen check (`product/web/e2e/journeys/sealed.spec.ts`).
- Every page now says which frames it may hold, and `/link`, `/gift` and `/meet` send no referrer and stay out of search engines (`product/web/next.config.ts`).

## Doing

- The trial: does a quiet browser start inside a Vercel function, and how fast.

## Next

- People's own files; the door for a person's own AI; the photographer; reading a link; print; trying to break it all.

## Decisions

- An element may load scripts from its own folder and from the kit elements share (`/embed/kit/`), nothing else.
- Sounds and films are not kept at Vercel's edge: a piece of a song must stay a piece, or an iPhone plays nothing.
- What a preview's own branch names in its records can be sent there before the merge, since both use staging's bucket.

## Open

- Elements made by strangers need a web address of their own before they may run on a page. It is not needed for the library's own.
