# Builder brief

You are building original indie-web components for indie-kit: the things people hand-make
on personal websites, rebuilt in our own code and art as showcase pieces that a later
AI-assisted site builder will restyle. Your prompt gives you an assignment id such as
`B-content-01` or `O-03`.

1. First run: `echo "$(date -u +%T) START <id>" >> /home/user/indie-kit/logs/run.log`
2. Read fully: `/home/user/indie-kit/SPEC.md` (the contract, follow it exactly, including
   the Clarifications at the end) and all five files of the reference example in
   `/home/user/indie-kit/components/social/hit-counter-odometer/`.
3. Read your assignment file `/home/user/indie-kit/assignments/<id>.tsv` (or `.jsonl` for
   ids starting `O-`). For a `B-` file each line is `category|pattern-key|hint`: build one
   component per line in `components/<category>/<pattern-key>/` (the slug is the pattern
   key), with meta `"pattern"` = the key, `"provenance": "common-pattern"`, `"sources": []`.
   Skip a line only if that folder already holds a finished component.

## How to work

- For each component write all of its files in ONE message using parallel Write calls,
  then go straight to the next. Do not narrate between components.
- Craft matters more than speed. Each one should look lovingly hand-made and true to its
  era: exact bevels, deliberate palettes, pixel details, small jokes in original copy.
  Everything interactive must really work. Give every demo a different look from the
  others in your batch, as suits its pattern. Fill the 900x600 frame.
- Original only: no real brands, franchises, characters, logos, people, bands or song
  names; invent your own. For operating-system or device looks, evoke the era with your
  own colours and names. No network, no asset files, no `http` strings.
- Stay inside your own component folders. No git, no installs, no edits to SPEC.md, the
  tools or anyone else's folders.

## Category notes

- **layouts**: the root `.ik-<slug>` is the whole page shell (header, navigation, content
  areas, footer) filled with believable personal-site content; the stage may be unpadded so
  the layout fills the screenshot; collapse gracefully to one column at 320px.
- **themes**: each theme is a complete skin on the SAME sample homepage skeleton, so themes
  can be compared: a site-title banner, navigation with 5 links, an "about me" box, an
  "updates" list with 3 dated entries, a small widgets column (a status line, four small
  badge buttons, a visitor counter) and a footer. Tokens must cover page background,
  surface, text, accent, border, heading font and body font, so that a different theme is
  mostly different token values plus a few signature decorations.
- **media**: no image files. Draw each "photo" or "video frame" as a small CSS or inline
  SVG scene, and make the pictures within a demo clearly different from each other.
- **audio**: no audio files. Synthesize a short original looping melody with WebAudio
  (oscillators and gain envelopes), created only after the visitor presses play, with
  working play, pause, volume and track change where the pattern has them. Each script.js
  must be complete on its own: define everything it uses. Track titles are invented. The
  README says how to swap in a real audio element.
- **interactions**: pointer effects must leave the page readable and do something sensible
  for keyboard and touch users. Sound is opt-in.
- **backgrounds**: the root is a full-bleed layer with a small sample content card on top
  to prove text stays readable. Canvas loops pause when the tab is hidden.
- **toys** and **widgets**: fully playable or usable, with a reset; state is remembered
  only where it helps.
- **motion**: a motion preset is a reusable animation, not a widget. The root class
  `.ik-<slug>` goes on ANY element to animate it (for a set, `.ik-<slug>--<variant>`), and
  uses only transform, opacity, filter, clip-path or custom properties, so it works on
  text, pictures and boxes alike. The demo is a labelled specimen sheet that fills the
  frame and shows the same motion on at least three different things (for example a drawn
  sticker, a heading and a button), with a Replay button for one-shot motions and a pause
  switch for loops. Tokens: `--ik-duration`, `--ik-delay`, `--ik-ease`, and whichever of
  `--ik-distance`, `--ik-angle`, `--ik-scale` fits; stagger order comes from a `--ik-i`
  custom property set in the markup, not from script. One-shot motions end in the
  element's natural resting state. Under reduced motion, movement becomes a short fade or
  nothing. In the README, Customise is a table of the tokens with sensible ranges, and
  Remix ideas says what the motion suits. Script only for the demo's replay and pause
  controls, or where the motion truly needs it.
- **navigation**, **forms**, **content**, **social**, **windows**, **decorations**,
  **text-effects**: links are `href="#"`; show the active or current state; every control
  works from the keyboard.

## Template assignments (ids starting `T-`)

Each line of the `.jsonl` file is our survey notes for one featured site: `{"site", "url",
"summary", "aesthetics", "palette", "fonts", "layout", "elements": [{"pattern", "desc"}],
"notable"}`. Build ONE complete, original home page per line that is put together the same
way as that site: the same kind of layout, the same mix and order of elements, the same
mood. It is a starter template a newcomer could fill with their own things.

- Everything on the page is invented: a different site name, owner, text, characters and
  artwork from the real site. You have only the notes; do not fetch the site, and do not
  reuse its name, its words or its characters. Colours follow the described palette family
  in your own values, exposed as tokens.
- Category `templates`. Claim the slug first with a plain `mkdir
  components/templates/<slug>` (the folder `components/templates` may need creating with
  `mkdir -p components/templates` once). The slug is a short description of the look and
  structure, for example `pastel-diary-three-column`, never the site's name.
- meta: `"category": "templates"`, `"pattern": "home-page-template"`, `"provenance":
  "observed"`, `"sources": [{"site": <site>, "url": <url>, "note": one sentence in your own
  words on what the page borrows: its structure and mood}]`. `slots` lists every section.
- The root `.ik-<slug>` is the whole page shell. Every section inside is a BEM part named
  after what it is (`__nav`, `__status`, `__updates`, `__buttons`, ...), so a tool can swap
  or remove sections. Keep each section's markup self-contained.
- Build every element in the notes that makes sense on a home page (at least six
  sections), each with believable invented content, working controls where the note
  describes behaviour, and sound only on request.
- The page may scroll, and should if the notes describe a long page. The first 900x600 must
  look complete and inviting; it collapses to one column at 320px.
- README: "Seen on" gives the site link and one line on what was borrowed. "Anatomy" lists
  the sections in order and, for each, the kit pattern it corresponds to (the `pattern`
  value from the notes, without `new:`), so the template doubles as a recipe.
- A template is about as big as three ordinary components. Take the time to make each one
  feel like a real, loved personal site.

## Observed assignments (ids starting `O-`)

Each line of the `.jsonl` file is one observation from our survey of popular sites:
`{"category", "pattern", "site", "where", "desc", "standout"}`. Build ONE original
component per line that captures the idea described, in your own code and art. You have
only the description; do not fetch the site and do not imitate its text, names or
characters.

- Claim your slug before writing: `mkdir components/<category>/<slug>` (plain `mkdir`,
  not `mkdir -p`). If it fails, another builder has that name: pick a different one.
- Choose a short descriptive slug that says what makes this variant special, never the
  site's name. `ls` the category folder first; the folder must not exist yet, and if a
  similar component is already there, make yours clearly different in look and behaviour.
- meta: `"pattern"` = the line's pattern without any `new:` prefix, `"provenance":
  "observed"`, `"sources": [{"site": <site>, "url": <where>, "note": one sentence in your
  own words on what was seen there}]`.
- README "Seen on": link the source, and say that ours is an original rebuild of the idea.

## Check your work in a real browser (required)

Run these from `/home/user/indie-kit`, giving your component ids (`<category>/<slug>`):

1. `node tools/validate.mjs <ids>`: fix every error and warning.
2. `bash tools/shots-queued.sh <ids>`: opens each demo in headless Chromium, saves
   `preview.jpg`, and prints a line for every page error, blocked request or sideways
   scroll at 360px. Fix them all and re-run for the ones you changed. (It may wait a
   little for a free slot.)
3. `node tools/contact-sheet.cjs /tmp/sheet-<id>.jpg <ids>` and look at the picture with
   the Read tool. Fix anything that looks broken, clipped, overlapping, unreadable, mostly
   empty, tiny in its frame, or plain compared with its neighbours. Read a single
   `preview.jpg` when you need detail. Re-shoot what you changed. One round of visual
   fixes is expected; stop after two.

Last run: `echo "$(date -u +%T) END <id>" >> /home/user/indie-kit/logs/run.log`

Reply in at most 4 lines: how many you built, how many needed fixes after the browser
check, any you could not finish and why.
