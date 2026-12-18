# indie-kit component spec

indie-kit is a reference library of indie-web components: the things people build by hand on
personal sites (guestbooks, webrings, window frames, music players, cursor trails, shrines).
Every component here is **our own code and our own art**, rebuilt from a pattern. A later
AI-assisted site builder will read this library, pick components and restyle them, so each
one must be easy to lift out, easy to restyle and honestly documented.

## Hard rules

1. **Original only.** Write every line yourself. Never paste code, text, images, sprites,
   characters, logos or brand names from any site or product. Recreate the *idea*.
   No real brands, franchises or trademarked characters; invent your own.
2. **Self-contained.** No network at all: no CDN, web fonts, remote images, embeds, fetch.
   The string `http` must not appear in index.html, style.css or script.js, except
   `http://www.w3.org/2000/svg`. Demo links use `href="#"`.
3. **No asset files.** Art is CSS, inline SVG, canvas, box-shadow pixel art or Unicode.
   Sound is synthesized with WebAudio and starts only after a click.
4. **Vanilla.** Plain HTML, CSS, JavaScript. No frameworks, no build step.
5. **Honest sources.** Cite a site only if your assignment gives you that URL. Never invent
   or recall a source from memory.

## Folder

`components/<category>/<slug>/` holds exactly:

| File | Required | Notes |
|---|---|---|
| `index.html` | yes | standalone demo page |
| `style.css` | yes | all styling |
| `script.js` | only if needed | behaviour |
| `README.md` | yes | the doc |
| `meta.json` | yes | machine-readable tags |

`<slug>` is lowercase letters, digits and hyphens. The reference example is
`components/social/hit-counter-odometer/` - read it and copy its conventions.

## index.html

- `<!doctype html>`, `<html lang="en">`, charset, viewport meta, a `<title>`.
- `<link rel="stylesheet" href="style.css">`; `<script src="script.js"></script>` before `</body>` if used.
- `<body class="ik-demo">` and one `<main class="ik-demo__stage">`.
- The liftable component sits between the two marker comments, each on its own line:
  `<!-- ik:start -->` and `<!-- ik:end -->`. Everything between them is the snippet a
  builder will copy, so it must work on its own with style.css and script.js.
- Root element of the component has class `ik-<slug>`.
- Demo content is believable personal-site content, written by you in a human voice
  (a fan page for an invented band, a diary of an invented person). No lorem ipsum.

## style.css

- Demo backdrop rules use only `.ik-demo` and `.ik-demo__stage`. Give the stage a backdrop
  that suits the component (a tiled pattern, a desktop colour) so the demo reads as a real
  page fragment. Never style bare `html`, `body` or element selectors.
- Every other selector starts with `.ik-<slug>` (BEM style: `.ik-<slug>__part`,
  `.ik-<slug>--variant`).
- Design tokens are CSS custom properties named `--ik-*`, declared on the root class and
  used everywhere a colour, font, size or speed is set. Restyling must be possible by
  changing tokens only. Aim for 6 to 14 tokens.
- `@keyframes` names start with `ik-<slug>-`.
- Fonts: system stacks only, for example
  `"MS Sans Serif", Tahoma, Geneva, Verdana, sans-serif`; `"Courier New", Courier, monospace`;
  `"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive`; `"Times New Roman", Times, serif`;
  `Georgia, serif`; `Impact, "Arial Narrow Bold", sans-serif`; `"Trebuchet MS", sans-serif`.
- Responsive from 320px wide with no sideways scrolling. Use flexible units, wrapping,
  `min()`, `clamp()`; no fixed pixel page widths.
- Any animation or transition needs a `@media (prefers-reduced-motion: reduce)` block that
  stops or softens it. Nothing flashes faster than 3 times a second.
- Text contrast at least 4.5:1 against its background.

## script.js

- One IIFE in strict mode: `(() => { 'use strict'; ... })();`. No globals.
- Works for every instance: `document.querySelectorAll('.ik-<slug>').forEach(...)`.
- Configuration through `data-ik-*` attributes on the root.
- Never `alert`, `confirm`, `prompt`, `document.write`, `eval`. No console noise.
- `localStorage` only inside try/catch, keys start with `ik:<slug>`.
- Check `matchMedia('(prefers-reduced-motion: reduce)')` before animating with JS.
- Keyboard operable: real `<button>`, `<a>`, inputs; visible focus; ARIA only where needed.
- Loops (`requestAnimationFrame`, `setInterval`) must be cheap and stop when not needed.

## meta.json

```json
{
  "id": "social/hit-counter-odometer",
  "name": "Hit counter (odometer)",
  "category": "social",
  "pattern": "hit-counter-odometer",
  "summary": "One sentence, under 160 characters, saying what it is.",
  "tags": ["counter", "visitors", "footer"],
  "aesthetics": ["web1", "90s"],
  "provenance": "common-pattern",
  "sources": [],
  "tokens": { "--ik-digit-bg": "digit tile background" },
  "slots": ["label text", "since date"],
  "js": true,
  "motion": "css",
  "a11y": "One sentence on how it behaves for keyboard, screen reader and reduced motion."
}
```

- `id` is `<category>/<slug>`; `pattern` is the key from your assignment.
- `tags`: 4 to 8 lowercase search words. `aesthetics`: 1 to 4 from: web1, 90s, y2k, 2000s,
  pixel, kawaii, gothic, vaporwave, cyber, glossy, os-retro, terminal, cottagecore, zine,
  scene, dreamcore, minimal, maximalist, handmade, arcade, stationery, space, nature, spooky.
- `provenance`: `"observed"` when built from a site observation given in your assignment,
  otherwise `"common-pattern"`.
- `sources`: `[{"site": "name.neocities.org", "url": "https://...", "note": "what was seen"}]`,
  only from your assignment. Otherwise `[]`.
- `motion`: `none`, `css` or `js`. `js`: true when script.js exists.

## README.md

Use exactly these headings:

```
# <Name>
<one-line summary>
## What it is
## Seen on
## Anatomy
## Customise
## Behaviour
## Accessibility
## Remix ideas
```

- **Seen on**: the sources with links, or the sentence
  `Common indie-web pattern; no single source.`
- **Anatomy**: the parts and their class names.
- **Customise**: a table of tokens, then the editable content slots.
- **Behaviour**: what the script does, what it stores, what reduced motion changes.
- **Remix ideas**: three concrete restyles a person could ask an AI for.

## Craft bar

These are showcase pieces. Each one should look like someone lovingly hand-made it:
exact bevels, deliberate palettes, pixel details, small jokes in the copy. Avoid the generic
modern look (soft shadows on white cards, purple gradients, rounded everything) unless the
pattern is itself modern. Fit the demo in roughly 900 by 600 pixels so a screenshot shows it
whole. Every interactive thing must actually work.

## Before you finish

Open nothing in a browser; instead re-read each file once for: marker comments present,
no `http`, selectors prefixed, tokens used, reduced-motion block, JSON valid.
Then run `node /home/user/indie-kit/tools/validate.mjs <category>/<slug>` for each
component if that script exists, and fix what it reports.

## Clarifications (added after the first wave)

- **Demo-only extras.** Extra wrappers that exist only for the demo page (a caption, a card
  the component sits on) use classes starting `ik-demo__` and are styled in style.css. No
  inline `style` attributes for layout or colour.
- **Sets.** For a pattern that is a family (keys ending `-set`, or any multi-variant demo),
  the root class goes on each item and variants are modifier classes
  (`.ik-<slug> .ik-<slug>--lace`). Several roots may sit between the markers.
- **Fill the frame.** The component should occupy a good part of the 900x600 screenshot.
  Scale small widgets up or stage them in a small believable scene; never a tiny widget
  lost in an empty backdrop.
- **Script-set properties.** Custom properties that the script writes at run time
  (`--ik-x`, `--ik-y`) are not tokens and need not be listed in meta.json.
- **Reduced motion.** The reduced-motion block is required only when something animates or
  transitions. A ticking clock or a drag is not animation, but the validator still wants
  the words `prefers-reduced-motion` in the CSS or JS whenever timers are used, so honour
  it (for example, skip the sweep on a second hand).
- **Flashing** means the brightness of a large area changing. Small position jitter is
  fine; whole-element blinking stays at or under 3 times a second.
- **motion** in meta.json: `css` when CSS animates or transitions, `js` when the script
  drives movement over time, `none` otherwise (a drag that only follows the pointer is `none`).
- **It must run.** `node --check` is not enough: every component is opened in a real
  browser by `tools/shots-queued.sh` and must load with no errors (see BUILDER.md).
