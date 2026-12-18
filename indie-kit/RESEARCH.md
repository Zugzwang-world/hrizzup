# indie-kit research brief

You are cataloguing what real, popular indie sites are made of, so that original components
can be rebuilt from the patterns later. You record **descriptions and links only**. Never
copy a site's code, text or images into any file.

## Your input

An assignment file with one site address per line. For each site, write
`/home/user/indie-kit/catalog/sites/<host>.json` (host with dots kept, e.g.
`example.neocities.org.json`).

## How to look at a site (WebFetch only)

Use only the WebFetch tool to read sites. Send several WebFetch calls in one message so
they run side by side (4 to 6 at a time).

1. Home page. Prompt it like a front-end designer: page layout structure, every distinct UI
   element or widget (navigation, boxes, counters, guestbook, webring, buttons, music,
   marquee, iframes, cursors, effects), embedded third-party widgets, notable wording of
   section headings, links to internal pages, and any stylesheet or script file names
   visible.
2. Up to two internal pages that look richest in elements (about, links, guestbook,
   shrines, gallery, extras). Use only links the home page fetch returned.
3. One stylesheet, if the home page fetch showed its address, or try `/style.css` once.
   Ask for: palette as hex values, font families, layout technique, borders, backgrounds,
   keyframe animations, cursor rules, anything unusual.

At most 4 fetches per site. If a fetch fails or is refused, do not retry it and do not try
another tool; note it and move on. If a site is mainly adult content, record
`"skipped": "adult"` and move on. Describe design only, never personal details about the
site owner.

## Output file shape

```json
{
  "site": "example.neocities.org",
  "url": "https://example.neocities.org",
  "title": "site title as shown",
  "fetched": ["https://example.neocities.org/", "https://example.neocities.org/about"],
  "summary": "Two sentences: what the site is and how it feels.",
  "aesthetics": ["y2k", "pixel"],
  "palette": ["#000000"],
  "fonts": ["Verdana"],
  "layout": "One or two sentences on the page structure.",
  "elements": [
    {
      "pattern": "guestbook-classic",
      "category": "social",
      "where": "https://example.neocities.org/guestbook",
      "desc": "Concrete description of how it looks and behaves here, precise enough to rebuild the idea from scratch: shapes, colours, placement, motion, wording style.",
      "standout": false
    }
  ],
  "third_party": ["names of embedded outside widgets or services"],
  "notable": "The one to three most inventive ideas on this site, in plain words."
}
```

- `fetched` lists only addresses you really fetched successfully. `where` must be one of them.
- `pattern`: use a key from `/home/user/indie-kit/taxonomy.tsv` (second column) when one
  fits. When nothing fits, write `new:<short-kebab-name>` and choose the nearest category
  from the first column. New patterns are the most valuable finds.
- `standout`: true for the few elements that are unusually creative or well made.
- Record 4 to 14 elements per site. Skip plain paragraphs and ordinary links.
- `palette` and `fonts` only when you actually saw them in a stylesheet or markup; else `[]`.
- If nothing useful could be read, still write the file with `"fetched": []` and a
  one-line `summary` saying why.

## When done

Reply with three lines only: sites written, sites that failed, and the five most inventive
new patterns you saw (name and site).

## Round 2 and later (budgeted)

Site reading is capped for the whole session, so later rounds are budgeted. Your prompt
gives a fetch limit. Count every WebFetch call you make and never exceed the limit.

- First fetch each site's home page, one call each.
- Spend what is left on one internal page each for the sites that looked richest.
- Do not fetch stylesheets.
- If a call is refused with a message about a budget, a limit or a 403 from the proxy,
  stop fetching at once. Write files for the sites you did read, leave the other sites'
  existing files untouched, and list the unvisited sites in your reply.
- A site's file may already exist as an empty stub. Overwrite it only when you actually
  read the site.
