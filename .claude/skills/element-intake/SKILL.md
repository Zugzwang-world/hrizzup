---
name: element-intake
description: Bring an element from the private indie-kit library into Hrizzup, keeping its contract, its checks and its source link. Use when adding or updating elements in this repository.
---

# Bringing an element into Hrizzup

The element library is built and catalogued in the private repository `Zugzwang-world/indie-kit` (PLAN.md section 5). It reaches this repository only through a pull request, like any code. Where elements live here, and the shape of an element instance on a page, are settled by P1.1 (docs/design/data-model.md) and P1.3 (docs/design/elements.md).

**The library's rules changed on 22 and 23 December 2026** (PLAN.md section 2, rule 2): every element is our own, made by Claude, with outside sites as inspiration and reference only, and each one does a real job. The steps below fit the kit's components, built to the hard rules in its SPEC.md. Any newer kind waits in the private library until the element intake milestone (TRACKER.md, "Alongside the build") settles the second version of the element record and where the library's files live. That milestone starts on the founder's go, and rewrites this skill.

## Before taking an element

- **It follows indie-kit's SPEC.md:**
  - its own code and art;
  - no network (the string `http` appears only for the SVG namespace);
  - no asset files;
  - vanilla HTML, CSS and JavaScript;
  - tokens named `--ik-*`;
  - `prefers-reduced-motion` respected;
  - no sideways scrolling from 320 px wide;
  - text contrast at least 4.5 to 1.
- **It passed indie-kit's own reviewer** (REVIEWER.md), and its `meta.json` has its category, mood, era and use.
- **Its source is honest:** the reference site's link is saved in its README, as given by the crawl or the curated list, never recalled from memory. An element built to SPEC.md copies nothing from its reference: no code, text, images, sprites, logos or brand names.

## Taking it in

1. Copy the element's folder as it is into the place P1.3 defines. Keep the indie kit's commit hash and the element's path in its record, so it can be traced and updated.
   An element already taken is never edited by hand: when the kit fixes its look, `kit take <kit-folder> <category>/<slug> --refresh` replaces the copy under the same version (docs/design/elements.md, section 5, take rule 5); a change to its contract is a new version instead.
2. Its parameters (what an owner can change) come from its `--ik-*` tokens and `data-ik-*` attributes. List them in the element's record, which is the builder's source for "what can be changed".
3. An element that holds data (a guestbook, a shared drawing, scores) uses the one shared store P1.1 designs. It never opens its own network calls.
4. An element with script runs in the page as our own reviewed code. Code a person or their AI wrote runs only in a sealed frame on the separate address (PLAN.md section 3.3).
5. The screen check runs on its demo at every width. The speed check counts its weight on any page that uses it.

## What the pull request shows

- the elements added, each with its source link and indie-kit commit;
- the screen check passing at every width;
- any element refused, with the reason (it failed a rule above).

Making and polishing come before intake, in the private library: its `engine/` folder says how each element is made, checked and judged. Hrizzup takes only finished elements.
