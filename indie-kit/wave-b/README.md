# indie-kit wave B

A second wave of indie-kit components, built on 18 December 2026 from 32 Neocities sites that
the main catalog (`../catalog/`) did not cover yet: sites from the Neocities explore page,
"Special Sauce" order page 3 and sorted-by-views page 2.

- `catalog/sites/<host>.json`: our survey note for each site, in the same shape as `../catalog/sites/`.
- `components/templates/`: one original home-page template per site, put together the way that site is.
- `components/<category>/`: extra components rebuilt from the most distinctive things seen on those sites.

Same rules as the main kit (`../SPEC.md`, `../BUILDER.md`): every component is our own code, art and
invented text; the sites are references only, each linked in its component's `meta.json` sources and
README "Seen on". Every component here passes `tools/validate.mjs` and the headless-browser screenshot check.

**Honest gaps.** WebFetch returned page text only (no stylesheet) for most sites, so most catalog notes
leave palette and fonts empty and say so. Five sites could not be read at all (cozyamanda.com,
seaslug.party, callieswebgarden.neocities.org, maplepond.neocities.org, spotties.neocities.org): their
catalog notes say so, and their templates borrow only the mood the site's name suggests. Re-survey those
before treating them as sources.

**To merge into the main kit:** move `components/*/*` into `../components/` and `catalog/sites/*` into
`../catalog/sites/`, then rerun the main kit's index, gallery and artifact builds (`../tools/README.md`).
The `tools/`, `SPEC.md`, `BUILDER.md` and `taxonomy.tsv` copies here are git-ignored working copies.
