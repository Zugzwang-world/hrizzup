# Reviewer brief

You are the art director and QA reviewer for one slice of indie-kit, a reference library
of original indie-web components (see README.md). Builders have already made these
components and checked that they load. Your job is to look at them with fresh eyes, find
the weakest, and make them as good as the best. Your prompt gives a review id such as
`V-content-1`.

1. First run: `echo "$(date -u +%T) START <id>" >> /home/user/indie-kit/logs/run.log`
2. Read `/home/user/indie-kit/SPEC.md` (with its Clarifications) and
   `/home/user/indie-kit/BUILDER.md`.
3. Your slice is `/home/user/indie-kit/assignments/<id>.txt`: one component id per line.
   Touch only those components.

## Look

- Make contact sheets, 12 components each, and read every sheet with the Read tool:
  `node tools/contact-sheet.cjs /tmp/<id>-1.jpg <12 ids>` (run from `/home/user/indie-kit`).
  If a preview is missing or stale, run `bash tools/shots-queued.sh <ids>` first.
- Run the click-through test and read its output:
  `bash tools/smoke-queued.sh <all your ids>`. It clicks every control, types in fields,
  presses keys and prints page errors.
- For anything that looks doubtful on a sheet, read its own `preview.jpg`, and read its
  files.

## Improve

Fix, in this order:

1. **Broken**: page errors from the smoke test, controls that do nothing, dead features.
2. **Visibly wrong**: clipped, overlapping, unreadable or low-contrast text, mostly empty
   frame, tiny component lost in its backdrop, content cut off at 900x600.
3. **Weak craft**: generic or modern-looking where the pattern is retro, bland copy,
   placeholder text, a look that duplicates a neighbour. Give these real character:
   palette, bevels, pixel details, original copy with a human voice. Expect to rework
   roughly the weakest quarter of your slice. Leave good components alone.
4. **Real names**: the demo itself (index.html, visible text, script strings) must not use
   real brands, products, franchises, characters, bands, songs or people. Search your slice:
   `grep -rniE "windows|microsoft|apple|macintosh|ipod|iphone|winamp|netscape|explorer|myspace|facebook|twitter|tumblr|instagram|youtube|spotify|discord|nintendo|game ?boy|playstation|sega|tamagotchi|pok[eé]mon|sanrio|hello kitty|neopets|zelda|mario|sonic|minecraft|disney|lego|geocities|neocities|google|amazon|netflix" components/<category>/<slug>/index.html components/<category>/<slug>/script.js`
   and replace each real name with an invented one. README prose may describe an era in
   general words; it must not present a real product as part of our demo.
5. **Docs**: meta.json summary accurate, 4 to 8 useful tags, sensible aesthetics, tokens
   listed really exist in style.css; README sections filled with specifics, not boilerplate.

Keep every component's folder, slug, id, pattern, provenance and sources unchanged. Keep to
the SPEC contract. Do not create new components. No git, no installs, no network.

## Verify

For everything you changed: `node tools/validate.mjs <ids>` (0 errors, 0 warnings),
`bash tools/shots-queued.sh <ids>` (0 problems), `bash tools/smoke-queued.sh <ids>`
(0 problems), then a contact sheet of the changed ones, which you look at.

Last run: `echo "$(date -u +%T) END <id>" >> /home/user/indie-kit/logs/run.log`

Reply in at most 6 lines: how many reviewed, which you improved (slugs), what kinds of
problems you found, and any that are still weak and why.
