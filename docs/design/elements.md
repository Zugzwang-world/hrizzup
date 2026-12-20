# Elements in the repository: design (P1.3)

The expert's design for milestone P1.3, "Elements in the repository" (TRACKER: "the indie kit's element contract, plus a first set from its starter collections"; done-test: "Each element renders alone, passes the screen check at every width, and keeps its source link"). It builds on the data model, [docs/design/data-model.md](data-model.md): fact 8, sections 4.7 (elements on a page), 4.9 (links), 6.2 (shape helpers) and 8 (what P1.3 and P1.4 must do). Written 19 December 2026, before any code.

Revised the same day after a fresh review: keyframes keep their own selectors, the link and email rules are exact, the host sheet pins its scheme and its containing block, the behaviour host takes only plain JSON, the samples fit their own rules, and the browser tests compare like with like. The coordinator deferred `kit take --version` and `--refresh` (open question 1) and recorded the kit's copies as decided by PLAN.md (section 18).

Advisor: not available in this cloud session; not consulted.

## 1. The decision

- **A new package, `@hrizzup/elements`** (`product/packages/elements`), holds everything: the indie kit's files for each element version, copied byte for byte with the kit's commit and path; a typed record per version; one validator; the CSS generated from the kit's stylesheet; a view per version; a behaviour per version that has a script; and the renderer. The contract (records and validator) imports no React, so the database's tests and, later, the API use it as it is.
- **Records, views and behaviours are written by hand,** each checked by tests against the kit's own files. Only the CSS and each copy's `kit.json` are generated, by `scripts/kit.ts`.
- **Each view is a pure React component** transcribed from the kit's markup. React escapes every slot's text and attribute; nothing anywhere uses `dangerouslySetInnerHTML`; every link goes through one component that re-checks its address. Token overrides go on the view's root as inline custom properties; a choice token writes its option's CSS value, never the stored name.
- **CSS is scoped and isolated at intake:** every selector of the kit's style rules is prefixed with the element version's host, `.ik-host[data-ik="<key>@<v>"]`; keyframes keep their own selectors (`50%`, `to`) and get a version suffix on their names; and a small host sheet resets the site's own CSS inside every host, so an element draws exactly as on the kit's own page. Each element version's CSS goes inline into the page once, however many copies the page has, through React's `<style href precedence>`.
- **A behaviour is the kit's script adapted to `mount(root, context) => cleanup`,** loaded on demand in its own chunk and run by a small client component after hydration, once per copy, keyed so React remounts it instead of updating the markup under it.
- **"Renders alone"** is a hidden sandbox page per element version, showing it alone with its own content and again with the longest content its record allows. The screen check opens every one of them at every size in both engines; only one of them goes in `pages.ts`, so the Speed check measures one, not eight.
- **Two pull requests, both `[risky]`:** P1.3a, the records (package, contract, validator, kit copies, generated CSS, the database test; no website change); P1.3b, drawing them (views, host sheet, renderer, behaviours, sandbox pages and the checks).

## 2. The split and the sizes

| | P1.3a, "Element records" | P1.3b, "Elements on screen" |
|---|---|---|
| Holds | The package and its contract: types, validator (envelope, tokens, slots, text, links, sizes), samples, the font and colour lists; `scripts/kit.ts`; the eight kit copies with `kit.json`; the eight records; the generated CSS; `infra/supabase/tests/identity/element_records.test.ts` | Views, the host sheet, the renderer (`@hrizzup/elements/render`), the two behaviours, the sandbox pages, `pages.ts`, the screen check's additions, the elements journey, the website's dependency and `transpilePackages` |
| Done-test | `@hrizzup/elements` holds the eight elements: each one's kit files byte-identical, with the kit's commit and path; its typed record (tokens, slots, kinds, words, source links); and its scoped CSS, keyframes intact. Every record's defaults (with no token named, and with every token named at its default) and its longest content pass the validator, and on a fresh database `identity._element_key_ok` and `identity._settings_ok`. The validator refuses every value in the shared refused table, and agrees with `_css_value_ok`, `_settings_ok` (stricter only on numbers written with an exponent), the database's sizes and its text domains on their corpora | TRACKER's: each element renders alone on its own sandbox page, with its own and its longest content, passes the screen check at every width in both engines with no console error, draws like the kit's own page, and shows its source links and kit commit |
| Size | `[risky]`: it is the boundary every element setting will cross (P2's writes call this validator), including link addresses visitors will follow | `[risky]`: untrusted slot text reaches markup on pages, scripts run in pages, and a site-wide stylesheet rule set lands |
| Checks it triggers | All of them: the lockfile changes; the Database check runs its new test | All of them |

P1.3b starts from a `main` where P1.3a has merged (CLAUDE.md, "Side by side only when independent"). TRACKER keeps P1.3 as one task; P1.3a's pull request links it as part 1 of 2, and P1.3b's closes it.

**A version counts as released once a call can place it on a page** (P2's calls through the API, or P1.4 drawing it). Until then nothing can use a record, so P1.3b may withdraw a record whose element fails its screen check, saying why in its pull request. This clarifies data-model.md section 8's "No version is removed before launch", which protects pages; it doesn't change it.

## 3. The first set

Eight elements, each in at least one of the kit's starter collections, all taken at kit commit `08e5b103c4274ad6b484fb1ab665cbbca6f38b04` (`content/about-me-card` since refreshed to `5a9d1d51cc42a4b57631ddfab36861b6f587a9cf`, a look fix under version 1: take rule 5):

| Element | Why it's in | Script |
|---|---|---|
| `content/about-me-card` | The profile card most pages start with | no |
| `navigation/sidebar-link-boxes` | Link lists in boxes; a choice token (`--ik-bullet`) | no |
| `decorations/divider-lace-ribbon` | A choice token holding `url("data:...")` shapes (`--ik-shape`) and a variant set | no |
| `navigation/named-rooms-link-hub` | Grouped links with emoji icons and per-room colours | no |
| `widgets/moon-phase` | A behaviour that builds SVG and reads a `data-ik-*` setting | yes |
| `social/contact-bullet-row-envelope` | Profile links (`rel="me"`) and a `mailto:` address shown as text | no |
| `navigation/animated-heading-link-boxes` | CSS motion with keyframes and a reduced-motion block; a choice per link | no |
| `content/blog-post-list` | A behaviour (tag filter) over dated posts, two copies of which must not interfere | yes |

The scout's set changed after reading each candidate's files against the checks:

- `decorations/flower-garden-footer`: its butterfly flies from `left: -6%` to `106%` inside a clipping box, so the layout check fails it about one run in nine at every width (rule 3, "cuts off its content"), and at phone widths always (rule 2). A flaky check fails (CLAUDE.md, "How checks behave"). Dropped.
- `widgets/clock-digital-lcd`: its visually hidden text (`width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)`) is "content cut off by its own box" to the layout check, every time. Also leaves an interval running. Dropped (open question 2).
- `widgets/accordion-details` and `text-effects/decorated-unicode-headings`: each holds an `<h1>`, so any page with one has two (the pages journey requires exactly one, and P1.4 gives the account's name the page's `h1`). Dropped until the kit changes them to `h2` (open question 3).
- Considered and refused: `social/contact-links-card` (its script cancels link clicks to show a demo message) and `content/faq-block` (its answers hold inline links, which no slot kind can carry).

## 4. Where everything lives

```
product/packages/elements/
├── package.json            @hrizzup/elements
├── tsconfig.json           extends @hrizzup/tsconfig/library.json; adds "jsx": "react-jsx" and the DOM libraries
├── vitest.config.ts        node by default; a DOM test file says "// @vitest-environment happy-dom"
├── kit/<category>/<slug>/v<N>/
│   ├── index.html  style.css  README.md  meta.json  [script.js]     byte-identical copies
│   └── kit.json                                                   {"commit", "path", "files": {name: sha256}}
├── scripts/kit.ts          take, generate, check
└── src/
    ├── index.ts            the contract's entry: types, registry, validator, samples, words, links, sizes (no React)
    ├── contract/           types.ts envelope.ts check.ts resolve.ts css-value.ts tokens.ts fonts.ts colours.ts
    │                       text.ts links.ts size.ts samples.ts words.ts
    ├── records/<category>/<slug>/v<N>.ts     one record per element version
    ├── records/index.ts                      the registry, keyed "<key>@<version>"
    ├── generated/<category>/<slug>/v<N>.css.ts, generated/index.ts      written by scripts/kit.ts
    ├── views/<category>/<slug>/v<N>.tsx, views/index.ts                 P1.3b
    ├── behaviours/<category>/<slug>/v<N>.ts, behaviours/index.ts        P1.3b
    └── render/             index.ts (./render's entry) host.ts slot.tsx styles.tsx placed.tsx behaviour-host.tsx   P1.3b
```

Tests sit beside what they test (`*.test.ts`, `*.test.tsx`), as in the other packages.

**Package rules:**

1. `package.json`: `"private": true`, a `description` saying what the package holds and pointing to this note (the other packages' way, instead of a README), `"type": "module"`, `"exports": {".": "./src/index.ts"}` (P1.3b adds `"./render": "./src/render/index.ts"`), scripts `typecheck` (`tsc --noEmit`), `test` (`vitest run`) and `kit` (`node scripts/kit.ts`). No runtime dependencies. Dev dependencies: `@hrizzup/tsconfig`, `@types/node`, `typescript` 6.0.3, `vitest` ^5, `postcss` 8.5.32 (already in the lockfile), `happy-dom` (new: the newest release at least 3 days old, as `pnpm-workspace.yaml` requires; tests only, never shipped). P1.3b adds `react` and `react-dom` 19.3.0 and `@types/react` 19.3.0 as dev dependencies, and `react` `^19.3.0` as a peer dependency.
2. The contract never imports React, a view, a behaviour or anything under `render/`: `@hrizzup/database` type-checks the test that imports it without JSX settings, and a test walks `src/index.ts`'s imports to prove it (T19).
3. `infra/supabase/package.json` adds `"@hrizzup/elements": "workspace:*"` to its dev dependencies. Turbo's `transit` chain then puts the package in `@hrizzup/database#test:db`'s hash, so a change to the package runs the Database check. Nothing else in `infra/supabase` changes.
4. P1.3b: `product/web/package.json` adds `"@hrizzup/elements": "workspace:*"` to `dependencies`, and `product/web/next.config.ts` adds it to `transpilePackages`.
5. `biome.json` excludes `product/packages/elements/kit/**` (the kit's own files, kept as they are) and `product/packages/elements/src/generated/**` (generated, like `api/openapi.json`). Everything else in the package is linted and formatted as usual.
6. The text rules (`one_line`, `plain_text` and the code checks) are copied into `src/contract/text.ts` from `product/packages/api/src/social/common.ts`, with a comment naming the source. The contract can't depend on `@hrizzup/api` (zod and the server); moving both to `@hrizzup/core` would also run the app's checks. The database test pins this copy to the database's domains (T25), and `building_blocks.test.sql` pins the other, so neither can drift unnoticed; moving them to `@hrizzup/core` is a follow-up for whichever milestone next changes the API.

## 5. Taking an element: `scripts/kit.ts`

`pnpm --filter @hrizzup/elements kit take <kit-folder> <category>/<slug>`, then `kit generate`; `kit take <kit-folder> <category>/<slug> --refresh` replaces a taken copy with the kit's newer files (rule 5). `kit check` reports whether the generated files are current (T6 runs the same comparison).

**`take`:**

1. `<kit-folder>` is a git checkout of the kit (its path on the machine is an argument, never stored). Refuse unless `git status --porcelain` is empty there and the element's files are tracked and unchanged at `HEAD`. The commit is `git rev-parse HEAD`, 40 lower-case hex characters.
2. Copy `index.html`, `style.css`, `README.md`, `meta.json` and, when present, `script.js` from `<kit-folder>/components/<key>/` into `kit/<key>/v1/`, byte for byte. Never `preview.jpg`: the kit renders it, and the screen check makes our own screenshots.
3. Write `kit.json`: `{"commit": "<40 hex>", "path": "components/<key>", "files": {"<name>": "<sha256 hex>", ...}}`, keys sorted, two-space indent, final new line.
4. Run the intake rules below. On any failure, delete the copy and print each reason; the element is refused, and its pull request says why (the element-intake skill).
5. **Version 1, once, and `--refresh`.** `take` writes `kit/<key>/v1/` for an element not yet taken, and refuses one that already has a folder under `kit/`, saying `--refresh` replaces it. `kit take <kit-folder> <category>/<slug> --refresh` is for a look fix the kit made to an element we took, under the same version (the contract stays as it is, and T3, T5 and T21 prove it). It is the only option: taking a later version (`--version N`) waits for the first time one is needed (open question 1). A taken copy changes in no other way, and T5 fails on any edit to its files by hand. `--refresh`:
   - refuses unless `kit/<key>/v1/` exists ("take it first"), the key is `category/slug`, and the copy's `kit.json` names `components/<key>` and a 40-hex commit (the path stays; a refresh never follows the kit moving an element);
   - applies `take`'s own checks to the kit (a clean checkout, `HEAD` a 40-hex commit, the four required files tracked at `components/<key>/`) and takes the same set of files;
   - refuses when the kit's `HEAD` is the copy's commit ("nothing to refresh"), and when the copy's commit is not an ancestor of `HEAD` (`git merge-base --is-ancestor`, which is also false when the checkout doesn't hold the commit): a refresh never goes backwards or sideways;
   - runs the intake rules on the new files before writing anything, so on a failure the copy is exactly as it was and each reason is printed; a write that fails half way puts the copy and the record back as they were;
   - replaces the copy's files byte for byte (a file the kit no longer has goes, one it has now comes in) and writes `kit.json` with the new commit and hashes, the same path and the same layout as `take`;
   - changes the one commit string in the element's record (`src/records/<key>/v1.ts`, `kit.commit`), and refuses unless the copy's old commit occurs in that file exactly once (and the file exists). T3 ties `record.kit` to `kit.json`, so a stale record fails loudly; the tool does the edit so a refresh leaves the tree consistent, never half done, and never needs a hand edit between two commands. Everything else in the record, its contract included, is left to the pull request's reviewer and T3, T5 and T21: a refresh that changed a token or a slot would fail them until a new version is taken instead;
   - is followed by `kit generate` (the CSS is generated from the copy) and by the pinned commit in `kit/copies.test.ts` (T5), which names each copy's commit and moves with the refresh.

**Intake rules** (checked by `take`, and again on every committed copy by T4):

1. `meta.json`'s `id` is the key; the key matches `^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$`, is at most 100 characters (as `identity._element_key_ok`), and its category isn't `custom`.
2. `meta.json` has `provenance` `observed` or `common-pattern`, at least one source link among `sources` and `seen_on`, every link `https://`; `js` is true exactly when `script.js` exists.
3. `index.html` has one `<!-- ik:start -->` and one `<!-- ik:end -->`. The element's root is the first element between them whose class list holds `ik-<slug>`. Its subtree has no `h1`, `script`, `style`, `iframe`, `object`, `embed`, `img`, `video`, `audio`, `source` or `form`, no `on*` attribute and no `style` attribute.
4. `style.css` parses (PostCSS), and no style rule sits inside another (CSS nesting: the generator prefixes each rule on its own, so a nested selector would be prefixed twice; no kit component nests today). Leaving out comments and the demo rules (a selector starting `.ik-demo`, as the kit's `tools/assemble.mjs` decides), every selector of every style rule has `ik-<slug>` as its first class, or a first class starting `ik-<slug>__` or `ik-<slug>--`; no selector holds an ID. **A rule directly inside `@keyframes` is a keyframe, not a style rule:** each of its selectors, trimmed, must match `^(from|to|\d+(\.\d+)?%)$` (all 3,236 keyframe selectors in the kit do), and nothing else about it is checked.
5. Only `@media`, `@supports`, `@container` and `@keyframes` at-rules, their names written in lower case; every `@keyframes` name starts with `ik-<slug>-`. Every other at-rule is refused, `@font-face`, `@import`, `@layer` and `@property` included: a font file or an import is an outside file (SPEC.md: no asset files, no network); rules in a layer would lose to the host sheet's unlayered reset; and a `@property` registration applies to the whole document, so it can't be scoped and would change how every other element's property of the same name behaves (11 kit components use one; none of the eight).
6. Every `url(` holds a `data:image/` address; no `image(`, `image-set(`, `cross-fade(`, `src(`, `element(`, `paint(` or `expression(` (the database's list of functions, `url(` apart, which has the rule before it); no `position: fixed` or `sticky`; no `view-transition-name` or `anchor-name`.
7. The custom properties declared on the root rule (`.ik-<slug> { ... }`) are exactly `meta.json`'s `tokens` keys.
8. If any declaration sets an `animation` or a `transition` other than `none`, the stylesheet has a `@media (prefers-reduced-motion: reduce)` block.
9. No copied file holds a licence notice, a copyright line or an SPDX tag. Code copied from outside would need its notice in `THIRD_PARTY_NOTICES.md` first (CLAUDE.md); none of the eight has any.

**`generate`** (deterministic; the output is committed):

1. For each `kit/<key>/v<N>/style.css`: parse with PostCSS; drop comments, demo selectors (a rule left with none is dropped), empty rules, and any at-rule left with nothing inside.
2. Prefix every selector of every style rule, inside `@media`, `@supports` and `@container` too, at any depth, with `.ik-host[data-ik="<key>@<N>"] ` and a descendant space. The prefix is the scope (version included, so two versions of one element can share a page) and adds the same (0,2,0) to every selector, so the kit's own rules keep their order among themselves and always beat the host sheet (section 9).
   - **Keyframes are never prefixed:** a rule whose parent is a `@keyframes` at-rule keeps its selectors (`from`, `to`, `50%`, `0%, 100%`) exactly. A prefixed keyframe selector is invalid, the browser drops that keyframe, and the animation then does nothing: the animated heading boxes' eight animations and the blog's cursor would all stop.
   - **At-rule conditions are copied as the kit wrote them,** trimmed (`@media (max-width: 420px)`, `@media (prefers-reduced-motion: reduce)`): six of the eight use `@media`, none `@supports` or `@container`, and `@font-face` never reaches the generator (intake rule 5).
3. Rename each `@keyframes ik-<slug>-<name>` to `ik-<slug>-<name>--v<N>`, and every use of that name in `animation`, `animation-name` and their `-webkit-` forms (whole identifiers only).
4. Write compactly: a style rule as `selector,selector{property:value;...}`; an at-rule as `@<name> <params>{...}` with the rules inside written the same way (a keyframe as `50%{...}` or `0%,100%{...}`); each top-level rule or at-rule on its own line; values as the kit wrote them, trimmed, with each run of white space outside quoted strings, new lines included, written as one space (six values among the eight, layered backgrounds, span several lines; CSS reads any such run as one), and `!important` kept where the kit wrote it, as `property:value!important` (none of the eight has one; 262 declarations elsewhere in the kit do).
5. Refuse output holding `</style` or `<!--` (any case). React would escape the first anyway; this keeps the generated text honest.
6. Write `src/generated/<key>/v<N>.css.ts` as a header comment ("Generated by scripts/kit.ts from kit/<key>/v<N>/style.css; do not edit") and `export const css = "<the CSS as a JSON string>";`, and `src/generated/index.ts`, the map from `"<key>@<N>"` to each `css`.

## 6. The record

### 6.1 Types (`src/contract/types.ts`)

```ts
export type Kind = 'for_visitors' | 'with_visitors' | 'for_you';
export type TokenName = `--ik-${string}`;
export type LinkScheme = 'https' | 'http' | 'mailto' | 'tel';

export type TokenOption = { readonly name: string; readonly label: string; readonly value: string };

export type TokenSpec = { readonly label: string } & (
  | { readonly type: 'colour'; readonly default: string }
  | { readonly type: 'length'; readonly default: string; readonly nonNegative?: boolean }
  | { readonly type: 'time'; readonly default: string; readonly minMs: number; readonly maxMs: number }
  | { readonly type: 'number'; readonly default: string; readonly min: number; readonly max: number; readonly integer?: boolean }
  | { readonly type: 'font'; readonly default: string }
  | { readonly type: 'keyword'; readonly default: string; readonly options: readonly string[] }
  | { readonly type: 'choice'; readonly default: string; readonly options: readonly TokenOption[] }
);

export type ChoiceOption = { readonly name: string; readonly label: string };

export type Field = { readonly label: string } & (
  | { readonly kind: 'text'; readonly min: number; readonly max: number; readonly pattern?: 'slug' }
  | { readonly kind: 'long_text'; readonly min: number; readonly max: number }
  | { readonly kind: 'number'; readonly min: number; readonly max: number; readonly integer?: boolean }
  | { readonly kind: 'boolean' }
  | { readonly kind: 'choice'; readonly options: readonly ChoiceOption[] }
  | { readonly kind: 'date' }
  | { readonly kind: 'link'; readonly schemes?: readonly LinkScheme[]; readonly required?: boolean; readonly max?: number }
  | { readonly kind: 'profile_link'; readonly required?: boolean }
  | { readonly kind: 'list'; readonly of: Field; readonly min: number; readonly max: number }
  | { readonly kind: 'group'; readonly fields: { readonly [name: string]: Field } }
);

/** A top-level slot: a field and its default value, which must pass the field's own rules. */
export type Slot = Field & { readonly default: unknown };

export type DataContract = {
  readonly entry: { readonly [name: string]: Field };   // one entry's shape
  readonly per: 'visitor' | 'choice' | 'none';          // one entry per visitor, per choice, or no limit
  readonly moderation: 'before' | 'after';
  readonly visibility: 'public' | 'people';
};

export type Source = { readonly kind: 'source' | 'seen_on'; readonly site: string; readonly url: string; readonly note: string };

export type Problem = { readonly path: string; readonly code: ProblemCode; readonly rule?: string };

/** Plain JSON: what settings hold, and all a behaviour's config may hold (11.4). */
export type Json = null | boolean | number | string | readonly Json[] | { readonly [name: string]: Json };

export type ElementRecord = {
  readonly key: string;                       // the kit's id, category/slug
  readonly version: number;                   // 1 to 9,999
  readonly name: string;                      // meta.json's name
  readonly summary: string;                   // meta.json's summary
  readonly kinds: readonly Kind[];
  readonly defaultKind: Kind;
  readonly tokens: { readonly [name: TokenName]: TokenSpec };
  readonly slots: { readonly [name: string]: Slot };
  readonly words: readonly string[];          // the slots that carry its words, as paths (6.2)
  readonly data?: DataContract;               // exactly when kinds holds with_visitors
  readonly behaviour: false | { readonly config: readonly string[] };   // slot names its behaviour receives
  readonly refine?: (slots: { readonly [name: string]: unknown }) => readonly Problem[];
  readonly provenance: 'observed' | 'common-pattern';
  readonly sources: readonly Source[];
  readonly kit: { readonly commit: string; readonly path: string };
};
```

`FieldValue<F>` and `SlotValues<R>` derive each view's prop types from its record: `text`, `long_text`, `date`, `link` and `profile_link` are `string`; `number` is `number`; `boolean` is `boolean`; `choice` is the union of its option names; `list` is a readonly array of its item's value; `group` is an object of its fields' values. Each record ends `as const satisfies ElementRecord`, so the literal names survive and a view that mistypes a slot or an option doesn't compile.

### 6.2 Record rules

1. **Key and version:** the key is `meta.json`'s `id`; the version is the folder's `N`. The registry key, `"<key>@<version>"`, is the **version key**; code calls it `versionKey` (never `ref`, which React reserves for refs).
2. **Kinds:** a non-empty list without repeats; `defaultKind` is in it; `data` is present exactly when `with_visitors` is (none of the eight; the database refuses `with_visitors` until its store exists, `HZI10`).
3. **Tokens:** exactly `meta.json`'s `tokens`, each with `meta.json`'s label as it is, at most 40, names matching `^--ik-[a-z0-9]+(-[a-z0-9]+)*$` and at most 48 characters. A token's `default` is the value the root rule declares; for a `choice`, the name of the option whose `value` is that declaration.
4. **Token types:**
   - `colour`: every colour token.
   - `length`: sizes, widths, gaps; `nonNegative: true` for sizes, widths and gaps.
   - `time`: durations, in `s` or `ms`. `minMs` and `maxMs` are the record's: 350 to 10,000 for a repeating animation's beat (the kit's "nothing flashes faster than 3 times a second"), 0 to 2,000 for a transition.
   - `number`: unitless numbers with `min` and `max` (none of the eight).
   - `font`: the value is one of the shared list `FONT_STACKS` (`src/contract/fonts.ts`): the seven stacks SPEC.md names, plus `"Trebuchet MS", Tahoma, sans-serif`. The list only grows, in the pull request that takes an element using a new system stack.
   - `keyword`: a fixed list of CSS keywords (none of the eight).
   - `choice`: a token any of whose kit values can't pass `_css_value_ok` (fact 8). Its options are every value the kit declares for that token (the root's and each variant's), named in `[a-z0-9]+(-[a-z0-9]+)*`, at most 40 characters, unique, each with a label and the value copied exactly. Settings store the name.
5. **Slots:** at most 60, names matching `^[a-z][a-z0-9_]{0,39}$`; nested field names follow the same pattern. Slot labels are ours, in plain English and sentence case, at most 60 characters. Limits:
   - `text`: `0 <= min <= max <= 300`; `pattern: 'slug'` means `^[a-z0-9]+(-[a-z0-9]+)*$`;
   - `long_text`: `0 <= min <= max <= 5000`;
   - `list`: `0 <= min <= max <= 100`;
   - `link`: `32 <= max <= 2048` when given (the default is 2,048), so every sample of section 13 fits.
   A slot's `default` passes its own field's rules. Defaults are the kit's demo content, so the default render matches the kit; P2 decides what a newly added element starts with on a real page.
6. **What becomes a slot:** every piece of the kit's markup a person would write (titles, labels, link texts and addresses, list items), every `data-ik-*` attribute on the root, and any list of words the kit keeps inside `script.js`. Fixed words of the interface (`aria-label`s such as "Site links", "Loading the sky…", button texts) stay as the kit wrote them in version 1. The kit's own `slots` prose in `meta.json` is the checklist: each item maps to a slot or is named in a one-line comment in the record as fixed.
7. **`data-ik-*` settings** become `choice`, `boolean`, `number` or `text` slots of the same meaning; the view writes each back as the same attribute (`data-ik-hemisphere={slots.hemisphere}`), so the behaviour reads it exactly as the kit's script did. Settings the kit kept inside `script.js` (the moon's jokes) become slots listed in `behaviour.config`; the renderer hands their values to `mount`, and they never go into the markup.
8. **Variant classes:** a set of modifier classes (`.ik-<slug>--<variant>` on the root, or `__part--<variant>` on a part) becomes a `choice` slot. Its option names are the modifier's suffix (`mint` for `__box--mint`), and the option for "no modifier" gets a plain name (`pink`). The view maps names to classes with a typed `Record<Option, string>`. A variant that sets a token to a value `_css_value_ok` refuses gives that token's `choice` options (the divider's shapes).
9. **Words:** paths to the slots whose text appears on the page, in reading order: `name`, `facts[].value`, `interests[]`, `boxes[].links[].label`, `jokes.full_moon`. Each path ends at a `text`, `long_text`, `date`, or a `link` the view shows as text (an email address). `wordsOf(record, slots): string[]` reads them for the plain-text form.
10. **Sources:** `meta.json`'s `sources` as `kind: 'source'`, then its `seen_on` as `kind: 'seen_on'`, in order, every field as the kit wrote it; at least one in all.
11. **Kit:** `{commit, path}` equal to the copy's `kit.json`.
12. **Refine:** a record-level rule over the slots, only where a rule spans fields (the blog's "at most 8 distinct tags"). Its problems carry `code: 'rule'` and a `rule` name.

### 6.3 The complete example: `content/about-me-card` version 1

```ts
import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'content/about-me-card',
  version: 1,
  name: 'About me card',
  summary:
    'A bubbly profile card with a drawn avatar, quick facts on notebook lines, interest chips and link buttons.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': { type: 'font', label: 'body font', default: '"Trebuchet MS", Tahoma, sans-serif' },
    '--ik-display-font': {
      type: 'font',
      label: 'name and title font',
      default: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive',
    },
    '--ik-bg': { type: 'colour', label: 'card background', default: '#fffdf5' },
    '--ik-text': { type: 'colour', label: 'text colour', default: '#2d2347' },
    '--ik-accent': { type: 'colour', label: 'name, labels and link buttons', default: '#d6336c' },
    '--ik-accent-2': { type: 'colour', label: 'secondary accent (tag, chips, dashed box)', default: '#6a4cc9' },
    '--ik-border': { type: 'colour', label: 'outline colour', default: '#2d2347' },
    '--ik-bar-from': { type: 'colour', label: 'title bar gradient start', default: '#ff8fc2' },
    '--ik-bar-to': { type: 'colour', label: 'title bar gradient end', default: '#7b5cf0' },
    '--ik-chip-bg': { type: 'colour', label: 'interest chip background', default: '#e4dcff' },
    '--ik-shadow': { type: 'colour', label: 'hard drop-shadow colour', default: '#2d2347' },
  },
  slots: {
    // Fixed in version 1: the avatar drawing (no image slot exists yet), the bar's dots, the chips' label "Interests".
    title: { kind: 'text', label: 'Title bar', min: 1, max: 40, default: '~*~ about me ~*~' },
    avatar_label: {
      kind: 'text',
      label: 'What the drawing shows',
      min: 1,
      max: 120,
      default: 'Drawing of Pim with a green bob haircut and round glasses',
    },
    caption: { kind: 'text', label: 'Caption under the drawing', min: 0, max: 60, default: 'me, drawn by me (badly)' },
    name: { kind: 'text', label: 'Name', min: 1, max: 60, default: 'Pim Okonkwo-Reyes' },
    pronouns: { kind: 'text', label: 'Pronouns', min: 0, max: 20, default: 'she/her' },
    tagline: {
      kind: 'text',
      label: 'Tagline',
      min: 0,
      max: 120,
      default: 'collector of bottle caps, sleeper of buses',
    },
    facts: {
      kind: 'list',
      label: 'Quick facts',
      min: 0,
      max: 8,
      of: {
        kind: 'group',
        label: 'Fact',
        fields: {
          label: { kind: 'text', label: 'Label', min: 1, max: 12 },
          value: { kind: 'text', label: 'Value', min: 1, max: 60 },
        },
      },
      default: [
        { label: 'age', value: '19 and three-quarters' },
        { label: 'from', value: 'a town with one roundabout' },
        { label: 'sign', value: 'virgo (rising: snack)' },
        { label: 'mood', value: 'cosy, slightly caffeinated' },
      ],
    },
    blurb: {
      kind: 'long_text',
      label: 'About you',
      min: 0,
      max: 600,
      default:
        "Hi!! I make tiny comics, trade stickers by post and fix other people's broken radios. This is my corner of the web. Sign the guestbook, steal a button, stay as long as you like.",
    },
    interests: {
      kind: 'list',
      label: 'Interests',
      min: 0,
      max: 12,
      of: { kind: 'text', label: 'Interest', min: 1, max: 30 },
      default: ['zines', 'radios', 'night buses', 'soup', 'pixel art'],
    },
    links: {
      kind: 'list',
      label: 'Link buttons',
      min: 0,
      max: 6,
      of: {
        kind: 'group',
        label: 'Link',
        fields: {
          label: { kind: 'text', label: 'Text', min: 1, max: 30 },
          href: { kind: 'link', label: 'Address' },
        },
      },
      default: [
        { label: 'guestbook', href: '' },
        { label: 'my comics', href: '' },
        { label: 'say hi', href: '' },
      ],
    },
  },
  words: [
    'title', 'avatar_label', 'caption', 'name', 'pronouns', 'tagline',
    'facts[].label', 'facts[].value', 'blurb', 'interests[]', 'links[].label',
  ],
  behaviour: false,
  provenance: 'common-pattern',
  sources: [
    { kind: 'seen_on', site: 'detondev.neocities.org', url: 'https://detondev.neocities.org/', note: "Short first-person greeting and note about the site's history." },
    { kind: 'seen_on', site: 'devils.gay', url: 'https://devils.gay/', note: "Welcome paragraph describing the site's purpose." },
    { kind: 'seen_on', site: 'emreed.net', url: 'https://emreed.net/', note: 'Portrait, short bio paragraph.' },
    { kind: 'seen_on', site: 'jadeeverstone.com', url: 'https://jadeeverstone.com/', note: 'Greeting from the artist introducing themselves as illustrator and comic maker.' },
    { kind: 'seen_on', site: 'koy.fish', url: 'https://koy.fish/', note: 'Short bio of the illustrator.' },
    { kind: 'seen_on', site: 'linwood.neocities.org', url: 'https://linwood.neocities.org/', note: "Welcome heading with 'what's going on here?' subheading and intro paragraph." },
  ],
  kit: { commit: '5a9d1d51cc42a4b57631ddfab36861b6f587a9cf', path: 'components/content/about-me-card' },
} as const satisfies ElementRecord;
```

Its default settings are `{"tokens": {}, "slots": {...each slot's default}}`.

### 6.4 The choice-token example: `navigation/sidebar-link-boxes` version 1

```ts
tokens: {
  '--ik-font': { type: 'font', label: 'font', default: '"Trebuchet MS", sans-serif' },
  '--ik-box-bg': { type: 'colour', label: 'box fill', default: '#fff0f7' },
  '--ik-box-border': { type: 'colour', label: 'box border and shadow colour', default: '#d96aa0' },
  '--ik-title-bg': { type: 'colour', label: 'title bar colour', default: '#d96aa0' },
  '--ik-title-text': { type: 'colour', label: 'title text colour', default: '#ffffff' },
  '--ik-link': { type: 'colour', label: 'link text colour', default: '#7a1f4d' },
  '--ik-link-hover-bg': { type: 'colour', label: 'link hover and current fill', default: '#ffd0e5' },
  '--ik-bullet': {
    type: 'choice',
    label: 'bullet character',
    default: 'heart',
    options: [
      { name: 'heart', label: 'Heart ♥', value: '"\\2665"' },   // the root's value
      { name: 'flower', label: 'Flower ✿', value: '"\\273F"' }, // __box--mint's
      { name: 'star', label: 'Star ★', value: '"\\2605"' },     // __box--sun's
    ],
  },
  '--ik-width': { type: 'length', label: 'sidebar width', default: '210px', nonNegative: true },
},
slots: {
  // Fixed in version 1: the sidebar's label "Site links".
  boxes: {
    kind: 'list', label: 'Boxes', min: 1, max: 6,
    of: {
      kind: 'group', label: 'Box',
      fields: {
        title: { kind: 'text', label: 'Title', min: 1, max: 40 },
        colour: {
          kind: 'choice', label: 'Colour',
          options: [{ name: 'pink', label: 'Pink' }, { name: 'mint', label: 'Mint' }, { name: 'sun', label: 'Sun' }],
        },
        links: {
          kind: 'list', label: 'Links', min: 1, max: 10,
          of: {
            kind: 'group', label: 'Link',
            fields: {
              label: { kind: 'text', label: 'Text', min: 1, max: 40 },
              href: { kind: 'link', label: 'Address' },
            },
          },
        },
      },
    },
    default: [ /* the kit's three boxes, their colours and links, every href '' */ ],
  },
},
```

Settings store `{"--ik-bullet": "star"}`; the renderer writes `--ik-bullet: "\2605"` on the root. In the view, `colour` maps `pink` to no class, `mint` to `ik-sidebar-link-boxes__box--mint` and `sun` to `ik-sidebar-link-boxes__box--sun`.

## 7. The eight records

Tokens are listed by type; every name, label and default is `meta.json`'s and the root rule's (record rule 3). "Omitted when empty" means the view leaves that part out, with any space before it. Every list item's link is `link` unless it says `profile_link`. All addresses default to `''` except the contact card's email.

**Kinds** (PLAN.md line 10: for you, like a timer or a to-do list; for visitors, like a music player or a launch video; with visitors, like a game or a drawing others finish). A kind is allowed when the element does that job as the kit built it; the default comes first. Allowed kinds are part of a version's contract (data-model.md section 4.7), so a kind added later means a new version.

| Element | `kinds` (`defaultKind` first) | Why |
|---|---|---|
| `content/about-me-card` | `['for_visitors']` | It introduces its owner to visitors; kept to oneself it does nothing |
| `navigation/sidebar-link-boxes` | `['for_visitors']` | The kit built it as a site's sidebar for visitors to find their way; a private bookmarks list would be its own element |
| `decorations/divider-lace-ribbon` | `['for_visitors']` | A decoration between other elements, only seen by someone reading the page |
| `navigation/named-rooms-link-hub` | `['for_visitors']` | A visitor's map of the site, with a "you are here" marker |
| `widgets/moon-phase` | `['for_visitors', 'for_you']` | A small tool, like the plan's timer: as useful to keep for oneself as to show |
| `social/contact-bullet-row-envelope` | `['for_visitors']` | How visitors reach the owner elsewhere and by email |
| `navigation/animated-heading-link-boxes` | `['for_visitors']` | A site menu |
| `content/blog-post-list` | `['for_visitors']` | A list of posts for readers |

None is `with_visitors`: none takes anything from visitors, and the database refuses that kind until the shared store lands (record rule 2).

**`content/about-me-card` v1:** section 6.3. Omitted when empty: `caption` (the `figcaption`), `pronouns` (the tag), `tagline`, `facts` (the `dl`), `blurb`, `interests` (the `ul`), `links` (the `p`). `blurb` keeps new lines as `<br>`.

**`navigation/sidebar-link-boxes` v1:** section 6.4. Each box's heading ID is `id('ik-slb-h<n>')`, its `nav`'s `aria-labelledby` the same. Words: `boxes[].title`, `boxes[].links[].label`.

**`decorations/divider-lace-ribbon` v1:**
- Tokens: `--ik-ink`, `--ik-ink-2` colour; `--ik-tile-w`, `--ik-tile-h`, `--ik-width`, `--ik-gap` length, non-negative; `--ik-shape` choice: `scallop` (the root's, default), `eyelet`, `picot`, `daisy` (the variants'), values copied exactly.
- Slots: `variant`, choice `scallop`, `eyelet`, `bow`, `picot`, `daisy`, default `scallop`, giving the root `ik-divider-lace-ribbon--<variant>`.
- The view is only the root, `<div class="ik-divider-lace-ribbon ik-divider-lace-ribbon--<variant>" role="separator">`; the kit's demo letter around it is not part of the element (open question 3). Words: none.

**`navigation/named-rooms-link-hub` v1:**
- Tokens: colours `--ik-wall`, `--ik-ink`, `--ik-roof`, `--ik-roof-dark`, `--ik-line`, `--ik-accent`, `--ik-room-a` to `--ik-room-f`; fonts `--ik-font`, `--ik-head-font`.
- Slots:
  - `title`, text 1 to 60;
  - `lede`, text 0 to 120, omitted when empty;
  - `rooms`, list 1 to 6 of `{name: text 1 to 30; icon: text 0 to 8, omitted when empty; colour: choice attic, cellar, porch, closet, barn, shed; links: list 1 to 6 of {icon: text 0 to 8, omitted when empty; label: text 1 to 30; href}}`;
  - `door_label`, text 1 to 40;
  - `door_href`, link.
- Each room's heading ID is `id('ik-nrlh-room-<n>')`. Classes: `ik-named-rooms-link-hub__room--<colour>`. Fixed: the label "Site rooms" and the door's emoji. Words: `title`, `lede`, `rooms[].name`, `rooms[].links[].label`, `door_label`.

**`widgets/moon-phase` v1:**
- Kinds: the table above.
- Tokens: colours `--ik-sky`, `--ik-border`, `--ik-lit`, `--ik-lit-crater`, `--ik-dark`, `--ik-text`, `--ik-accent`; font `--ik-font`; length `--ik-size`, non-negative.
- Slots:
  - `title`, text 1 to 40, default `☾ tonight’s moon ☾`;
  - `hemisphere`, choice `north` or `south`, written as `data-ik-hemisphere`;
  - `jokes`, group of eight text 1 to 80, named `new_moon`, `waxing_crescent`, `first_quarter`, `waxing_gibbous`, `full_moon`, `waning_gibbous`, `last_quarter`, `waning_crescent`, defaults the kit script's eight lines in that order.
- Behaviour: `{config: ['jokes']}`. Fixed: the labels "Moon phase" and "Moon", "Loading the sky…", "peek at another night", "tonight". Words: `title`.

**`social/contact-bullet-row-envelope` v1:**
- Tokens: font `--ik-font`; colours `--ik-paper`, `--ik-ink`, `--ik-link`, `--ik-link-hover`, `--ik-bullet`, `--ik-envelope`, `--ik-envelope-flap`; time `--ik-open-time`, 0 to 2,000 ms.
- Slots:
  - `title`, text 1 to 40;
  - `links`, list 1 to 8 of `{label: text 1 to 30; href: profile_link}`;
  - `mail_lead`, text 0 to 40, omitted when empty;
  - `email`, link with schemes `mailto` only and max 261, default `mailto:roar@gummysaurus.example`, shown as the address without `mailto:`. When empty, the whole mail line (envelope included) is omitted.
- The heading's ID is `id('ik-contact-bullet-row-envelope-h')`. Words: `title`, `links[].label`, `mail_lead`, `email`.

**`navigation/animated-heading-link-boxes` v1:**
- Tokens: font `--ik-font`; colours `--ik-ink`, `--ik-box`, `--ik-pink`, `--ik-mint`, `--ik-sky`, `--ik-line`, `--ik-hover`; time `--ik-speed`, 350 to 10,000 ms (the fastest animation runs at one beat).
- Slots: `boxes`, list 1 to 6 of `{title: text 1 to 30; colour: choice pages, shrines, away (labelled Pink, Mint, Sky); links: list 1 to 8 of {label: text 1 to 40; href; icon: choice cherry, cup, heart, star, cloud, bubble, eye, sparkle}}`.
- Classes: `__box--<colour>` and `__tiny--<icon>`. Fixed: the label "Site menu". Words: `boxes[].title`, `boxes[].links[].label`.

**`content/blog-post-list` v1:**
- Tokens: font `--ik-font`; colours `--ik-bg`, `--ik-text`, `--ik-dim`, `--ik-accent`, `--ik-tag`, `--ik-border`, `--ik-bar-bg`.
- Slots:
  - `window_title`, text 1 to 40, default `~/notes/posts`;
  - `title`, text 1 to 40, default `ls -t posts`, drawn after the fixed `$ ` and before the fixed cursor;
  - `posts`, list 0 to 20 of `{date; title: text 1 to 120; href; excerpt: long_text 0 to 300, omitted when empty; tags: list 0 to 4 of text 1 to 20, pattern slug}`.
- Refine, all on the slots once each passes: for each post in order, no tag twice within it (rule `repeated_tag`, at `slots.posts[i].tags`), then no tag `all` (rule `reserved_tag`, at the tag's own place, `slots.posts[i].tags[j]`, once for each); then at most 8 distinct tags across posts (rule `distinct_tags`, at `slots.posts`). A tag repeated within a post would draw two equal filter-row entries and two equal keys; the same tag on different posts is how the filter works. The kit's own markup marks its show-everything button `data-tag="all"`, so a post tag `all` would draw two buttons with that mark, and the script would treat both as show-everything. *(Added in P1.3b, from its review; the record isn't released, so nothing stored can hold `all`, and the database's checks don't change, since the database already leaves rules over several slots to the validator.)*
- The longest sample (section 13) is 20 posts of 4 different tags each, and exactly the 8 different tags the rule allows: tag `n` is `wwwwwwwwww-wwwwwwww` and then the digit `n`, post `i` carrying tags `(4i + j) mod 8` for `j` from 0 to 3, so posts alternate between tags 0 to 3 and 4 to 7.
- The filter buttons come from the posts, not a slot: "all", then each distinct tag in code-point order, `#<tag>`. With no tag at all, the filter group is omitted. A post's `data-tags` is its tags joined by single spaces; its tag line is omitted when it has none.
- Behaviour: `{config: []}`. Fixed: the bar's dots, `$ `, the cursor, "all", the label "Filter posts by tag". Words: `window_title`, `title`, `posts[].date`, `posts[].title`, `posts[].excerpt`, `posts[].tags[]`.

## 8. The validator

Plain TypeScript in `src/contract/`, with no dependency. Zod was weighed and refused: the checks that matter are exact ports of SQL (`_css_value_ok`, `_css_balanced`, `_settings_ok`, the text domains) plus the link and size rules, all custom refinements anyway. The records are already typed data, so a zod schema per record would be a second description to keep in step. Problems need stable codes and paths the API can return. And the contract may reach the app later, where a few small functions cost nothing.

### 8.1 What it exports

- `envelopeOk(settings): Problem[]`: a port of `identity._settings_ok` (8.2), empty when it passes. It differs only by first refusing what isn't plain JSON, which the database never receives, and numbers written with an exponent.
- `checkSettings(key, version, settings): {ok: true} | {ok: false; problems: Problem[]}`: the write-path check (P2's API calls it before the database). `checkRecordSettings(record, settings)` is the same, given the record.
- `resolveSettings(record, settings)`: the render-path check (8.6).
- `defaultSettings(record)`, `defaultTokens(record)`, `longestSettings(record)`, `shortestSettings(record)`, `randomSettings(record, seed)` (section 13); `wordsOf(record, slots)`.
- `cssValueOk(v)`, `cssBalanced(v)`, `jsonbTextBytes(value)`, `linkOk(value, field)`, `normaliseLink(value)`, `linkRel(field)`, `textOk(value, 'one_line' | 'plain_text')`.

Problems are capped at 50 per call. Paths look like `tokens.--ik-bg`, `slots.facts[2].value`. Codes:

| Codes | When |
|---|---|
| `not_json` | anything but plain JSON: `undefined`, a function, `NaN` or an infinity, a number whose `JSON.stringify` text holds an `e` or an `E` (8.2), an object whose prototype isn't `Object.prototype` or `null`, a string with a lone surrogate or a NUL |
| `too_big`, `not_object`, `bad_keys`, `too_many_tokens`, `too_many_slots`, `bad_name`, `not_a_string`, `unsafe_css` | the envelope's clauses, in `_settings_ok`'s order |
| `unknown_element` | no record for `(key, version)` |
| `unknown_token`, `unknown_slot`, `missing_slot`, `unknown_field`, `missing_field` | names |
| `wrong_type` | a JSON type the field doesn't take |
| `too_short`, `too_long`, `too_few`, `too_many` | text length, list length |
| `bad_text`, `bad_pattern` | characters; the slug pattern |
| `bad_value`, `out_of_range`, `unknown_choice`, `unknown_font`, `unknown_keyword` | token values and number fields |
| `bad_link`, `bad_date` | links, dates |
| `rule` | a record's `refine`, with `rule` naming it |

**Writes never send null settings.** The database turns SQL `null` settings into `{"tokens": {}, "slots": {}}` (`identity._check_settings`, which `add_element` and `update_element` call; the `settings` column has the same default), and every record with a slot refuses that (`missing_slot`), so the element could never be drawn (8.6). For P2's builder:

1. A new element starts from `defaultSettings(record)`, checked by `checkSettings` like any write.
2. Every `add_element` call passes the checked settings object; a settings change passes the whole new object, never a part of it.
3. The API refuses a request whose settings are missing or `null`, before the database.
4. Each call sends the database `JSON.stringify` of exactly the value it checked, never the request's own text, so the database measures what the validator measured (8.2).

T15 pins the renderer's side: those empty settings give `bad_settings`.

### 8.2 The envelope (`_settings_ok`, in its order, after one check of our own)

0. First, over the whole value: plain JSON, else `not_json` (8.1's table). The database never sees anything else.
1. A JSON object, else `not_object`.
2. `jsonbTextBytes(settings) <= 32768`, else `too_big`.
3. Exactly the keys `tokens` and `slots`, else `bad_keys`; both objects, else `not_object`.
4. At most 40 tokens and 60 slots.
5. Each token name matches `^--ik-[a-z0-9]+(-[a-z0-9]+)*$` and is at most 48 characters; each value is a string that `cssValueOk` passes; each slot name matches `^[a-z][a-z0-9_]{0,39}$`.

`cssValueOk(v)` is `_css_value_ok`, line for line:

- 1 to 200 characters;
- `^[A-Za-z0-9 #%.,()+*/"'-]*$`;
- no `/\*|\*\/|\/\//`;
- no `/(^|[^a-z0-9-])(-[a-z]+-)?(url|image|image-set|cross-fade|element|paint|src|expression)\s*\(/i`;
- then `cssBalanced`.

`cssBalanced(v)` is the PL/pgSQL read left to right: a quote opens a string that ends at the next quote of the same kind; outside strings, `(` and `)` count levels, never below zero; at the end, nothing is open.

`jsonbTextBytes` measures what Postgres's `jsonb` output would be:

- `null` and `true` are 4 bytes, `false` 5;
- a number is `JSON.stringify(n).length`. That is exactly what Postgres prints for every number step 0 lets through: finite, and written by `JSON.stringify` without an exponent. The database receives `JSON.stringify`'s text and stores it as `numeric`, which prints those same digits back. An exponent would break the count: `1e21` is `1e+21` (5 characters) to JavaScript but `1000000000000000000000` (22) to Postgres, and `1e-7` is `1e-7` against `0.0000001`. So step 0 refuses any number whose `JSON.stringify` text holds `e` or `E`, as `not_json`. This is the one place the validator is stricter than `_settings_ok`, which accepts such numbers (T27). No slot needs one;
- a string is 2, plus for each code point: 2 for `"` `\` `\b` `\f` `\n` `\r` `\t`, 6 for any other below U+0020, else its UTF-8 length;
- `[]` and `{}` are 2. A non-empty array is `2 + Σ items + 2 × (n − 1)` (`[a, b]`). A non-empty object is `2 + Σ (key + 2 + value) + 2 × (n − 1)` (`{"k": v, "l": w}`).

### 8.3 Tokens (write path)

1. The name must be the record's (`Object.hasOwn(record.tokens, name)`, so `constructor` or `__proto__` is just unknown), else `unknown_token`.
2. The value must be a string (the envelope already said so) and pass its type:
   - `colour`: `#` with 3, 4, 6 or 8 hex digits; `rgb()`, `rgba()`, `hsl()` or `hsla()` with plain numbers (commas, or spaces with an optional `/ alpha`; `%` where CSS allows it; `deg` on hue); one of CSS Color 4's 148 named colours (`src/contract/colours.ts`); `transparent`; `currentcolor`. Case doesn't matter.
   - `length`: `0`, or a number with one of `px em rem % vw vh vmin vmax svw svh lvw lvh dvw dvh ch ex lh cqw cqh cqi cqb cqmin cqmax`; or `min()`, `max()`, `clamp()` (exactly three arguments) or `calc()` (exactly one) over those, nested, with `+` and `-` between spaces, and `*` and `/` by unitless numbers; parentheses for grouping inside `calc`. Every literal's absolute value is at most 10,000; no negative literal when `nonNegative`.
   - `time`: `^(\d+(\.\d+)?|\.\d+)(s|ms)$`, between `minMs` and `maxMs` once in milliseconds.
   - `number`: `^-?(\d+(\.\d+)?|\.\d+)$`, between `min` and `max`, whole when `integer`.
   - `font`: exactly one entry of `FONT_STACKS`, else `unknown_font`.
   - `keyword`: one of `options`, else `unknown_keyword`.
   - `choice`: one of the option names, else `unknown_choice`.
   - Anything else: `bad_value` or `out_of_range`.
3. `var(...)` is refused in version 1. Allowing a token to refer to another of the same type would loosen the validator, never the contract, so it can come later without a new version.

### 8.4 Slots (write path)

1. Exactly the record's slot names: an unknown name is `unknown_slot`, a missing one `missing_slot`. Settings hold every slot, always. Groups hold exactly their fields (`unknown_field`, `missing_field`).
2. `text`:
   - a string whose length in code points (as `char_length`) is from `min` to `max`;
   - non-empty text matches `one_line`'s pattern and passes the code checks (`src/contract/text.ts`);
   - `pattern: 'slug'` adds `^[a-z0-9]+(-[a-z0-9]+)*$`;
   - the validator never trims or changes a value: callers trim first.
3. `long_text`: as `text`, with `plain_text`'s pattern (new lines inside, none at either end).
4. `number`: a finite JSON number from `min` to `max`, whole when `integer`, under 8.2's number rule. `boolean`: `true` or `false`. `choice`: one of the option names.
5. `date`: `^\d{4}-\d{2}-\d{2}$`, a real calendar date (round-trips through `Date.UTC`), year 1900 to 2100.
6. `link` and `profile_link`:
   - `''` means not set and is allowed unless `required`;
   - otherwise it passes `linkOk` (8.5), within the field's `schemes` (default all four; `profile_link` is always `https` and `http` only) and its `max` (default 2,048).
7. `list`: an array of `min` to `max` items, each checked against `of`. `group`: an object, each field checked.
8. Then the record's `refine`, if any.

### 8.5 Links (data-model.md section 4.9, made exact)

1. **`https:` and `http:`:**
   - `new URL(value)` succeeds, and `url.href === value`: the stored text is already canonical, so what's checked is exactly what's drawn. `normaliseLink(text)` gives the canonical form or `null`, for the editor and the API to store: an `https` or `http` address as the URL standard writes it, a `mailto:` address with its scheme and the host after the `@` in lower case (the local part is the person's own), a `tel:` address with its scheme in lower case. What it returns passes `linkOk` whenever the address is a good one, whatever capitals the person typed.
   - No username or password.
   - **The host is a public domain name** (the host rule, which `mailto:` uses too):
     - two or more labels, separated by single dots, with no dot at the end;
     - each label 1 to 63 characters of `a-z`, `0-9` and `-`, never starting or ending with `-` (punycode labels, `xn--...`, fit this);
     - the last label is 2 to 63 letters, or a punycode label;
     - **the last label isn't `localhost`, `local`, `internal` or `arpa`:** these are names a visitor's own machine or network answers. Browsers send `localhost` and every `*.localhost` to the visitor's own machine (RFC 6761); `local` is the home network's mDNS; `internal` is reserved for private networks; and `arpa` holds no public sites but does hold home networks' `home.arpa`. This makes data-model.md section 4.9's "no `localhost`" exact for the whole category;
     - the whole name at most 253 characters.

     That refuses every IPv4 form (the parser turns `0x7f.1` into `127.0.0.1`, and a last label of digits isn't letters), IPv6 (`[::1]`), `localhost` and anything under it, single-label names, and the trailing-dot form `example.com.`.
   - At most the field's `max` characters.
2. **`mailto:`:** one address and nothing after it. The value matches

   ```
   ^mailto:(?=[^@]{1,64}@)[A-Za-z0-9!$&'*+/=^_`{|}~-]+(\.[A-Za-z0-9!$&'*+/=^_`{|}~-]+)*@([^@]+)$
   ```

   and the last group passes the host rule above. That is a local part of 1 to 64 characters in dot-separated runs (no dot first, last or doubled), at most the field's `max` in all. The class is RFC 5322's `atext` without `?` and `#`: in a `mailto:` address `?` starts the query and `#` the fragment, so with them `mailto:a?bcc=x@y.example` would pass as one address but write to `a` and copy `x@y.example`. So there is no `?` (no `cc`, `bcc`, `subject` or `body`), no `#`, no `%` and no second address.
3. **`tel:`:** `^tel:\+?[0-9][0-9.-]{1,30}[0-9]$`.
4. **Anything else is `bad_link`:** `javascript:` in any case or spacing, `data:`, `file:`, `ftp:`, relative or protocol-relative addresses, `#fragment` alone, leading or trailing spaces.
5. **`linkRel(field)`:** `profile_link` gives `me ugc noopener`; `link` gives `ugc noopener`.

### 8.6 Rendering's check: `resolveSettings(record, settings)`

The database holds settings the write path accepted; drawing checks them again anyway, since a draft may predate a fix, or test data may be set by hand on staging.

1. The envelope and every slot must pass (8.2 and 8.4), else `{ok: false, reason: 'bad_settings', problems}`. An element is never drawn with partial or default content in place of a person's.
2. Tokens degrade one at a time: an unknown name, a value its type refuses or an unknown choice is left out, so the stylesheet's own value applies. A token that passes goes into `style`; a choice goes in as its option's `value`.
3. The answer is `{ok: true, style, slots}`: `style` maps token names to CSS values, and holds only the tokens the settings name.

**Why a token left out falls back to the stylesheet** (section 8 of data-model.md says "the default option's value when the stored name isn't one"): the stylesheet's value is the default option's value on the root (T3 proves the record's default is the root's declaration), and a variant's value when the person picked a variant that sets the token (the divider's `eyelet` sets its own `--ik-shape`). Writing the default's value explicitly would override the variant the person chose. The renderer also never writes a token the settings don't name, for the same reason.

## 9. CSS: scoping, isolation and loading (P1.3b)

**The host sheet** (`src/render/host.ts`, exported as one string, emitted once per page as `ik:host`):

```css
.ik-host{all:initial;display:block;position:relative;isolation:isolate;color-scheme:light;font-size:1rem;overflow-wrap:anywhere;-webkit-text-size-adjust:100%;text-size-adjust:100%}
.ik-host.ik-host :where(:not(svg,svg *)),.ik-host.ik-host :where(:not(svg,svg *))::before,.ik-host.ik-host :where(:not(svg,svg *))::after{all:revert}
.ik-host.ik-host :where(svg){display:revert;vertical-align:revert}
.ik-host.ik-host :where(svg,svg *),.ik-host.ik-host :where(svg,svg *)::before,.ik-host.ik-host :where(svg,svg *)::after{box-sizing:revert;margin:revert;padding:revert;border:revert}
.ik-host.ik-host :where(a:not([href])){color:LinkText;text-decoration:underline}
```

Why each line:

1. **The host** cuts off everything the page passes down (the site's `body` font, colour, `color-scheme: light dark` and `overflow-wrap`). It gives the kit's own starting point: the browser's defaults, text in the light scheme, sized by the reader's root font size (so 200% text grows `em` and `rem` sizes). `overflow-wrap: anywhere` is the kit's own page shell's (`tools/assemble.mjs`), so a long word in a person's text wraps instead of pushing the page sideways. *(Revised in P1.3b: the line was already there; T32 pinned its text and nothing pinned what it does, which T41 now does. `anywhere`, unlike `break-word`, also lowers an item's minimum content width, so a long word no longer widens a flex or grid item, and each descendant inherits it because `all: revert` rolls back to the browser's own sheet, which sets no `overflow-wrap` on any of the eight's elements.)* `isolation: isolate` keeps an element's `z-index` inside its own box.
   - **`color-scheme: light`** pins the light scheme. `all: initial` alone leaves `normal`, the browser's default, and HTML now lets a page's `<meta name="color-scheme">` decide what `normal` means for every element reset to it, not just the root. The site has no such tag today, but Next writes one from `viewport.colorScheme`. With one saying `light dark`, a dark-mode visitor would get dark-scheme defaults inside every element: `color`'s initial `CanvasText` turns white, and form controls (the moon's date picker) and the link colour turn dark. The kit draws for the light scheme, so the host keeps it whatever the site sets.
   - **`position: relative`** makes the host the containing block of anything absolutely placed inside it, so no part can anchor itself to P1.4's layout or to the page. It changes nothing for the eight: each places its absolute parts inside a positioned part of its own (the sidebar's links, the divider's root, the animated boxes' tiny friends). On its own, with `z-index: auto`, it makes no new stacking context; `isolation` already does.
2. **Every element inside reverts to the browser's own styles,** undoing Tailwind's preflight (layered, so it loses to any unlayered rule) and the site's unlayered rules (`a`, `:focus-visible`). Its (0,2,0) beats `:focus-visible` (0,1,0) whatever order the sheets land in, and loses to every kit rule, which the scope prefix makes at least (0,3,0).
3. **SVG is left out of the reset,** because `all: revert` would roll back SVG's presentation attributes (`fill`, `stroke`, `r`, `d`...) with the rest of the author styles and draw every shape black or empty. Only what preflight changes is reverted: on `svg` itself `display: block` and `vertical-align`, and on `svg`, everything inside it and their pseudo-elements the box properties (`box-sizing`, `margin`, `padding`, `border`). *(Revised in P1.3b: the first version reverted the box properties on `svg` alone, which left preflight's `border: 0 solid` and `box-sizing: border-box` on every shape and on the pseudo-elements, and T35's node-by-node comparison found it.)*
4. **A link without an address still looks like one** (the browser's link colour and underline, which only real links get by default), so an element draws the same before its addresses are filled in. The kit's own colour rules beat it. It isn't focusable and goes nowhere.

**Rules:**

1. `prepareElements` lists each element version's CSS once, in the order of first appearance, after `ik:host`. `ElementStyles` renders each as `<style href="ik:<key>@<v>" precedence="ik">{css}</style>` (the host sheet's `href` is `ik:host`). React hoists them into `head`, writes each `href` once, keeps them across client navigations, escapes any `</style` in the text, and adds them before revealing a page that needs them.
2. Inline, not linked files: a page with a link-in-bio's traffic is mostly first visits, where an inline sheet saves a render-blocking request; the stylesheets are small (2 to 8 KB each before compression, 45 KB for all eight); and the page's edge copy is what's cached. This refines data-model.md section 4.11's device row ("styles under versioned file names, kept a year"): element code stays in versioned files kept a year; styles travel inside the page. If P1.4's 250-element budget test fails on bytes, `ElementStyles` can switch to versioned files (`<link precedence="ik">`) without changing a view.
3. A page carries only the CSS of the element versions on it, never the library's.
4. Nothing styles `.ik-host` from outside. P1.4 places hosts by wrapping them in its own layout elements.
5. **An element's ink stays within 1.5rem of its host on every side, and no part is `position: fixed`** (P1.4b's speed fix, [pages-speed.md](pages-speed.md)). Each page slot draws later (`content-visibility: auto`), which clips painting at the slot's room: 1.5rem above and below the host, and at the sides the column's own padding (1rem below 40rem, which is the window's edge). A shadow, glow, outline or decoration reaching further would be cut on pages, and a fixed part would be pinned to its slot. Today's eight reach 24 px at most (the blog list's glow). T24 and T23 in pages-speed.md hold every element to it, at intake too.

## 10. Views (P1.3b)

1. One file per version, `src/views/<key>/v<N>.tsx`, exporting `View`, with props `{slots: SlotValues<typeof record>; root: {style?: CSSProperties}; id: (name: string) => string}`. `src/views/index.ts` maps `"<key>@<N>"` to each `View`.
2. Pure and synchronous: no hooks, context, `async`, `'use client'`, `next/*` imports, `Date`, `Math.random`, `Intl` or locale calls, or environment reads. Imports are only `react` types, `../../render/slot.tsx` and its record.
3. Transcribed from the kit's markup: the element root (intake rule 3) and its subtree, with the same elements, classes, attributes and text order. Left out: the kit's `href="#"` and `aria-current` (demo state), and `xmlns` on inline SVG. JSX attribute names follow React (`className`, `htmlFor`, `strokeWidth`, `viewBox`, `dateTime`); a space between two inline elements that the kit puts on separate lines is written `{' '}`.
4. The root carries the root class `ik-<slug>` and spreads `{...root}`, the token overrides; the renderer passes nothing else.
5. Slot text appears only as JSX text (`{slots.name}`), or through `<SlotText value>` for `long_text`, whose new lines become `<br>`. No view uses `dangerouslySetInnerHTML`, or sets `href`, `src`, `srcSet`, `action`, `formAction`, `xlinkHref`, `poster`, `style` or any `on*` handler. Every address goes through `<SlotLink value field className>`, which runs `linkOk` again and renders `<a href rel>`, or `<a>` with no `href` and no `rel` when the value is `''` or fails.
6. Every `id`, and every reference to one (`for`, `aria-labelledby`, `aria-describedby`, `aria-controls`, `href="#..."`, `url(#...)`), goes through `id(name)`, which gives `<name>--<instance>`.
7. Choice slots map to classes through a typed `Record<Option, string>` (record rule 8). `data-ik-*` attributes are written from their slots (record rule 7).
8. A view has exactly one root element, and never an `h1`.

## 11. The renderer (P1.3b, `@hrizzup/elements/render`)

```ts
export type ElementInput = { key: string; version: number; settings: unknown; instance: string };
export type Prepared =
  | { ok: true; versionKey: string; instance: string; record: ElementRecord; slots: unknown; style: Record<string, string>; hash: string }
  | { ok: false; instance: string; reason: 'unknown_element' | 'bad_settings'; problems: readonly Problem[] };
export function prepareElements(items: readonly ElementInput[]): { styles: readonly { href: string; css: string }[]; elements: readonly Prepared[] };
export function ElementStyles(props: { styles: readonly { href: string; css: string }[] }): ReactElement;
export function PlacedElement(props: { element: Extract<Prepared, { ok: true }> }): ReactElement | null;

// render/behaviour-host.tsx: 'use client'; used only by PlacedElement, and not exported from ./render.
export function BehaviourHost(props: {
  versionKey: string;
  instance: string;
  config: { readonly [slot: string]: Json };
  children: ReactNode;
}): ReactElement;
```

1. **Instances:** each `instance` matches `^[a-z0-9][a-z0-9-]{0,39}$` and is unique within one call. Breaking either throws, since it's our bug, not a person's data. P1.4 passes each page element's ID (unique on a link: `placements`' primary key is `(link_id, element_id)`); the sandbox passes `default` and `longest`.
2. **Unknown or bad:** an unknown `(key, version)` answers `unknown_element`, and settings failing 8.6 answer `bad_settings`. P1.4 skips both for visitors and shows its people a placeholder (data-model.md section 8). Logs name the `key@version` and the problem codes, never settings.
3. **`PlacedElement`** renders `<div className="ik-host" data-ik={versionKey} data-ik-instance={instance}>` around the view. It calls the view as a plain function inside `try`/`catch`, which views allow (no hooks, rule 10.2). On a throw it logs as above and returns `null`, so one broken element never takes its page down.
4. **With a behaviour,** `PlacedElement` still calls the view itself, as in rule 3, and works out `config` itself: an object holding, for each slot name in `record.behaviour.config`, that slot's resolved value (plain JSON, as all settings are). It then renders `<BehaviourHost key={`${versionKey}#${instance}#${hash}`} versionKey={versionKey} instance={instance} config={config}>` around the view's output, and `BehaviourHost` renders the host `div`, with rule 3's attributes plus `data-ik-behaviour`, around its children. `hash` is FNV-1a over the canonical JSON of the resolved settings, so new settings mean a new mount rather than React updating markup a behaviour has changed.
   - **`BehaviourHost`'s props are exactly `versionKey`, `instance`, `config` and `children`.** It never receives the record or the prepared element. Props crossing from a server component to a client component must be plain data, and a record can hold a function (the blog's `refine`), which can't cross; the record would also ship to the browser for nothing.
   - The view's output reaches `BehaviourHost` as its children, already rendered, so from a server component no view reaches the browser, only its markup.
5. **`BehaviourHost`** (`'use client'`) imports only `react` and `../behaviours/index.ts`, plus types (`import type`, which never reaches a bundle). It never imports the registry (`records/index.ts`), which would ship every record to the browser, nor anything else under `records/`, `contract/`, `generated/`, `views/` or `render/` (T32 walks its imports). In an effect after hydration, it:
   - loads the version's module through `src/behaviours/index.ts` (a map from `"<key>@<N>"` to `() => import('./<key>/v<N>.ts')`, so each is its own chunk under a versioned file name, loaded once per page however many copies); the map and the behaviours import nothing but types;
   - calls `mount(host.firstElementChild, {instance, config})`, with its `config` prop as it came;
   - sets `data-ik-ready="true"`;
   - on cleanup, calls the returned function and removes `data-ik-ready`.

   A failed load or a throwing `mount` sets `data-ik-ready="failed"` and logs `console.error` with `key@version`; the server's markup stays, and other elements carry on. A cleanup that comes before the load finishes cancels the mount.
6. **Server and client both:** `render/` is usable from a server component (P1.3b's pages, P1.4) and from a client component (P2's editor), since views are pure. Imported from a server component, the views and CSS strings stay on the server; only `BehaviourHost`, its loader map and the behaviours a page uses reach the browser.

## 12. Behaviours (P1.3b)

1. `src/behaviours/<key>/v<N>.ts` exports `mount: (root: HTMLElement, context: {instance: string; config: {readonly [slot: string]: Json}}) => () => void`, importing `Json` as a type only. It is the kit's `script.js` adapted, doing exactly what the kit's does for one root.
2. Everything it reads or changes is inside `root`: never `document.querySelector`, `querySelectorAll`, `getElementById` or `document.body`. IDs it creates come from the instance (`ik-moon-phase-clip--<instance>`).
3. Allowed outside `root`:
   - `document.createElement` and `createElementNS`;
   - `window.matchMedia`;
   - `document`'s `visibilitychange`, with the mount's `AbortSignal`;
   - `localStorage` under `ik:<key>@<N>:<instance>`, inside `try`/`catch`;
   - `navigator.clipboard.writeText`;
   - timers, `requestAnimationFrame`, `IntersectionObserver` and `ResizeObserver`.
4. Never:
   - `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write`;
   - `eval`, `Function`, or a timer given a string;
   - `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `postMessage` or `window.open`;
   - `location`, `document.cookie` or `import()`;
   - an `on*` property;
   - setting `href`, `src`, `action`, `formaction`, `xlink:href` or `style` attributes.

   Text goes in with `textContent`.
5. Every listener takes the mount's `AbortController` signal. The cleanup aborts it; clears every timer, frame and observer; removes every node the mount added; and puts back every attribute, property and text it changed. After `mount` and its cleanup, the root is exactly the server's markup again, so React's development double mount, client navigation and remounts all work.
6. Motion from a script honours `prefers-reduced-motion` (neither of the two animates).
7. Moon phase: the kit's maths, names and SVG building, with the eight jokes read from `config.jokes` in phase order, and the hemisphere from `root.dataset.ikHemisphere`. The cleanup removes the `clipPath` and the craters; restores `d=""`, the `clip-path` attribute, the two texts, the `aria-label` and the date input's value; and aborts the listeners. Blog post list: the kit's filter. The cleanup restores every post's `hidden`, every button's `aria-pressed` and the count's text, and aborts the listeners.

## 13. Samples (P1.3a, `src/contract/samples.ts`)

- **`defaultSettings`:** `{tokens: {}, slots: each default}`.
- **`defaultTokens`:** every token named at its own default, a choice by its default option's name. T2 and T21 check `{tokens: defaultTokens(record), slots: defaultSettings(record).slots}`, so every token's default goes through its own type's grammar.
- **`longestSettings`:** tokens `{}`, every field at its most. A `text` or `long_text` of `max` starts with an unbroken run of `min(max, 24)` "W"s (the widest Latin letter), then `" Wwwww"` repeated, cut to exactly `max` and never ending in a space. A `long_text` of 40 or more holds one new line at its middle. A slug is `wwwwwwwwww-` repeated, cut to `max` with no hyphen at either end. `number` is `max`; `boolean` is `true`; `choice` is the last option; `date` is `2099-12-31`. Lists hold `max` items. If the whole is over 32,768 bytes, the longest list loses its last item until it fits, deterministically.
- **Lists of different items.** Every item of a list is a different value, so a renderer that keys its items by their text never meets two the same, and a filter built from them has as many entries as the record allows. An item's **number** is its place among all the items of its list field in the sample, counting from 0: `posts[]` runs 0 to 19, and `posts[].tags[]` runs 0 to 79 across the posts (post `i`'s tag `j` is number `4i + j`), so a nested list continues from its parent's. Every text, long text and address inside an item (a group's too, but not a nested list's, which has its own numbers) **ends in the item's number**, replacing its last characters so the length stays exactly its maximum: written in decimal, zero-padded to the width the largest number needs (`00` to `19` for 20 posts), and never over the characters the field has (and, for an address, never into its host or scheme: an `https` or `http` address's path, a `mailto:` address's local part, a `tel:` number's digits). A slug's last characters become digits, which keeps it a slug and never ends it in a hyphen; a text never ends in a space. Dates, numbers, booleans and choices don't change. A text outside any list is unchanged.
- **A record's own rule.** If the record's `refine` refuses that sample (the blog's "at most 8 distinct tags" refuses the 80 different tags), the numbers of one list field wrap: the deepest list field is tried first, then the next deepest, and a field's numbers become `number mod c` for the largest `c` below its item count for which the sample passes `refine`; a field that no `c` rescues goes back to counting freely. If no field does it, `longestSettings` throws, since the record's longest content can't pass its own rule. The blog's `posts[].tags[]` wraps at 8: exactly 8 different tags (`wwwwwwwwww-wwwwwwww0` to `…7`), four different ones on every post, and the 20 posts still all different. The 32 KB trimming happens after.
- **A link's longest value** follows the first of `https`, `http`, `mailto` and `tel` its field allows:
  - `https` or `http`: `https://example.com/` (or `http://`) and then "a"s, to `min(max, 120)` characters;
  - `mailto`: exactly `L = min(max, 261)` characters, 261 being `mailto:` and the longest usable address (254). It is `mailto:`, a local part of `k = min(64, L − 17)` "w"s, `@`, then `d = L − 16 − k` characters of "w" labels joined by dots, then `.example`. There are `n = ceil((d + 1) / 64)` labels, and their `d − (n − 1)` letters are shared out as evenly as possible, the first labels taking one more, so every label has 1 to 63. For the contact card's 261: 64 "w"s, `@`, labels of 60, 60 and 59, `.example`;
  - `tel`: `tel:+` and then "1"s, to `min(max, 37)` characters.
- **`shortestSettings`:** every field at its least: `''` or `min` "W"s, `min` items, the first option, `1900-01-01`, and links `''` unless required. A required link gets the shortest value its first allowed scheme gives: `https://example.com/`, `http://example.com/`, `mailto:w@example.com` or `tel:+111`.
- **`randomSettings(record, seed)`:** a seeded generator, for the database fuzz test:
  - random subsets of tokens with valid values of each type;
  - texts of random lengths within the limits, from a pool holding emoji with VS16 and ZWJ sequences, CJK, accented letters, quotes, backslashes and `<>&`;
  - lists of random lengths, dates, choices, and links from a pool valid for each field's schemes. A list of slugs holds each slug once (the blog's `repeated_tag` rule), so the generator draws a slug again when it has it already, up to 20 times. It never draws `all` (the blog's `reserved_tag` rule): a drawn `all` has its last character made a digit.

## 14. The sandbox pages and the checks (P1.3b)

1. **Routes:**
   - `app/sandbox/elements/page.tsx`, the index;
   - `app/sandbox/elements/[category]/[slug]/[version]/page.tsx`, one page per element version, with `dynamicParams = false` and `generateStaticParams()` from the registry (the `/docs/[guide]` pattern);
   - each calls `sandboxOnly()` first, as `/sandbox/keys` does, so production answers "not found".
2. **Plain internal pages** built from the sandbox's stock classes, with no design of their own (CLAUDE.md, "Design"; the elements themselves are the kit's design, which the founder chose through the kit).
   - **The index:** an `h1` "Elements", one sentence, then a list with each version's name linking to its page, `key · version N`, and whether it has a script.
   - **An element's page:**
     1. its `h1` (the record's name) and summary;
     2. "With its own content": the element alone with its defaults, instance `default`;
     3. "With the longest content allowed": the longest sample, instance `longest`;
     4. the facts: key and version, kinds and the default kind, script or not, the kit's path and full commit as text (the kit's repository is private, so no link), and the source links, each site linked to its URL with its note, under "Built from" and "Seen on".
3. **`pages.ts`** gets the area's file `e2e/pages/elements.ts`, joined into `pages` like the social pages:
   - `{route: '/sandbox/elements', name: 'sandbox-elements', path: '/sandbox/elements', budget: 'standard', absentOn: ['production']}`;
   - `{route: '/sandbox/elements/[category]/[slug]/[version]', name: 'sandbox-element', path: '/sandbox/elements/widgets/moon-phase/1', budget: 'standard', absentOn: ['production']}`.

   The moon is the one measured because it is the heaviest: a behaviour chunk plus a page-filled text. The Speed check measures these two pages and no others.
4. **The screen check:**
   - `e2e/pages/elements.ts` exports `elementChecks()`: every element version's page except the one `pages.ts` already lists, each `{name: 'element-<category>-<slug>-v<N>', path}`.
   - `screens.spec.ts` appends them outside production, as it does the console's admin checks.
   - After `document.fonts.ready`, every check, whatever page it opens, waits until no `.ik-host[data-ik-behaviour]` lacks `data-ik-ready`, and fails on any `data-ik-ready="failed"`.

   So every element is checked alone at all 13 widths, sideways and at 200% text, in Chromium and WebKit, and screenshotted at 360, 768, 1440 and 1920 for the founder. The cost is about one more second per page per size: about ten seconds more for each size's test, about two minutes more for each of the Screen check's four parts. At about 24 element versions, the screen check should move to sheets of several elements per page (open question 5).
5. **The journeys:** `e2e/journeys/elements.spec.ts`, on the phone size, in both engines. `watch` and `watchLoading` move from `journeys/pages.spec.ts` into `e2e/support/watch.ts` so both use them. Tests T28 to T35 (section 16).
6. **Failing an element:** if an element can't pass a check, it is never fixed by changing the check. It is our bug, to fix in the view, the renderer or the host sheet; or a limit too generous, to lower in its record (not yet released, section 2); or a design the kit must change, in which case the record is withdrawn with its reason in the pull request.

## 15. Edge cases

| Case | What must happen |
|---|---|
| Unknown `(key, version)` | `unknown_element`: visitors see nothing, people a placeholder (P1.4); the sandbox route answers 404 (`dynamicParams = false`) |
| Settings fail the envelope or a slot | `bad_settings`, as above; never drawn with defaults in place of the person's content |
| The database's empty settings, `{"tokens": {}, "slots": {}}` (what it stores for `null`) | `bad_settings` (`missing_slot`). Writes never send `null`, and a new element starts from `defaultSettings(record)` (8.1) |
| A number such as `1e21` or `1e-7` anywhere in settings | `not_json`: its size can't be counted as Postgres prints it (8.2). The database alone would accept it |
| A token unknown, of the wrong type, or an unknown choice | Written: refused. Drawn: that token alone is left out, so the stylesheet's own value applies |
| A choice stored as the default's name | Written out explicitly: it is the person's choice |
| A variant sets the same token on a part (sidebar's mint box sets `--ik-box-bg`) | The part keeps the variant's value; the root's override reaches only parts without one (the kit's own cascade) |
| A link not set (`''`) | `<a>` with no `href` and no `rel`: it looks like a link, isn't focusable, and goes nowhere; a `profile_link` that isn't set never reaches the page's `sameAs` |
| A stored link failing the re-check | `bad_settings` for the whole element; `SlotLink` also drops the address on its own |
| A link to a name the visitor's own machine or network answers (`a.localhost`, `printer.local`, `x.internal`, `router.home.arpa`) | `bad_link` (8.5.1) |
| A `mailto:` holding `?` or `#` (`mailto:a?bcc=x@y.example`) | `bad_link`: the address would carry a hidden copy, subject or second recipient (8.5.2) |
| The contact card's email not set | The whole mail line is left out |
| An optional text empty, or an optional list with no items | That part is left out (section 7), with any space before it |
| A very long word or address in a person's text (one unbroken word, the longest sample opens every text with one) | Wraps (`overflow-wrap: anywhere` on the host, which every descendant inherits, since `all: revert` leaves an inherited property its parent's value and the browser's own sheet sets none for these elements): a long word no longer sets any flex or grid item's minimum width. T41 holds every box and every line of text of an element's longest copy inside its host at 752, 480, 320 and 240 wide (the painted reading, inside the element that clips it, where one does), and holds that nothing is cut off inside a box that clips sideways; the screen check holds the page to its window; an element that still breaks gets a lower limit in its record |
| Two copies of one element on a page | Their IDs differ by instance; each behaviour reads and changes only its own root; storage keys hold the instance |
| Two versions of one element on a page | Each version's CSS is scoped by `key@version`, and its keyframes are renamed |
| A page with 250 elements | Each version's CSS appears once; markup grows linearly; a behaviour's chunk loads once and mounts per copy |
| Client navigation, back and forward, React's development double mount | Each mount's cleanup restores the server's markup, so a later mount builds exactly one set of nodes |
| A behaviour throws, or its chunk fails to load | `data-ik-ready="failed"`, a console error naming `key@version`; the server's markup stays; other elements are untouched |
| JavaScript off | The server's markup: the moon says "Loading the sky…", the blog shows every post and its buttons do nothing |
| Reduced motion | The kit's reduced-motion blocks stop the animations and transitions; behaviours check `matchMedia` before any motion of their own |
| Dark mode | Hosts stay in the light scheme (`color-scheme: light`), as on the kit's page, even if the site later adds a `<meta name="color-scheme">`; each of the eight draws its text on its own background, which the Speed check's dark audit confirms on the sandbox pages |
| 200% text | `em` and `rem` sizes grow; sizes the kit set in pixels stay; the screen check's 200% sizes must pass as they are |
| A right-to-left page | `direction` isn't reset, so elements follow the page; the eight are drawn left to right (open question 8) |
| An element built as a flex item (the sidebar's root is `flex: 0 1 var(--ik-width)`, made for the kit demo's row) | Alone in its host it fills the container's width; P1.4's layout gives it a column. The sandbox doesn't imitate the demo's row |
| `__proto__`, `constructor` or `toString` as a token or slot name | `unknown_token` or `unknown_slot`; lookups use `Object.hasOwn`, never the prototype |
| Settings of exactly 32,768 bytes, and of 32,769 | Accepted; refused with `too_big`, exactly as `_settings_ok` |
| An emoji with VS16 or ZWJ; a stacked selector, a joiner after ASCII, a direction control | Accepted; refused (`bad_text`) |
| 29 February 2028, 29 February 2027, 1899, 2101 | Accepted; refused (`bad_date`) |
| The blog with more than 8 distinct tags | Refused (`rule`, `distinct_tags`) |
| A tag twice in one blog post | Refused (`rule`, `repeated_tag`, at the post's `tags`) |
| The tag `all` on a blog post | Refused (`rule`, `reserved_tag`, at the tag's own place, `slots.posts[i].tags[j]`): the kit's filter row marks its show-everything button `all`, so a tag `all` would make two |
| A taken copy's files edited | T5 fails (the hashes); a changed token or slot also fails T3 and T21. A copy changes only through `kit take --refresh` (rule 5), never by hand |
| The kit changes after we took an element | Nothing happens: our copy is pinned by commit and hashes until a later pull request refreshes it (`--refresh` for a look fix under the same version) or takes a new version (open question 1) |
| A kit stylesheet with keyframes | Keyframe selectors (`from`, `to`, percentages) are kept exactly; only the `@keyframes` name gets its version suffix (generate rules 2 and 3) |
| A kit stylesheet with `@font-face`, `@import`, `@layer`, `@property` or a nested rule | Refused at intake (rules 4 and 5), with the reason in the pull request |
| An instance repeated or malformed | `prepareElements` throws (our bug) |
| An element's CSS trying to reach outside | Its selectors can't: every one is scoped, keyframe names are renamed, and `@property` is refused. Nothing in it can anchor to the page: `fixed` and `sticky` are refused, and the host is the containing block of anything absolute. Its `z-index` stays inside (`isolation`). It can still paint past its own edges (a shadow, a transform, a negative margin; the kit's hard shadows do), and the screen check fails any that overflows or overlaps on its sandbox page |
| The site's CSS reaching in | The host sheet reverts it; SVG keeps its presentation attributes |
| A native date input's inner parts (the moon's) | Tailwind's preflight rules for `::-webkit-datetime-edit` still reach them, a pixel of padding: accepted, since the reset can't name engine-specific parts in one rule without invalidating it elsewhere |

## 16. The tests that must exist

**P1.3a, unit tests in `@hrizzup/elements`:**

| # | File and test | What it proves |
|---|---|---|
| T1 | `records/records.test.ts` "every record keeps the rules" | Record rules 6.2.1 to 6.2.12 for each record: key, version, kinds, `data`, token and slot names, limits, labels, option names unique and well-formed, `words` paths resolve to text-like fields |
| T2 | same, "every record's defaults pass" | `checkRecordSettings(record, defaultSettings(record))` is ok. So is `{tokens: defaultTokens(record), slots: defaultSettings(record).slots}`, which runs every token's default through its own type's grammar: the record's own defaults must pass it. Choice tokens are the exception: their default passes as an option's name, and their options' values, which the grammar can't take by design, are held to the kit's CSS by T3. The longest and shortest samples pass too |
| T3 | `records/kit-parity.test.ts` | Each record against its kit copy: key, name, summary, provenance, sources (both kinds, in order) and `meta.json`; token names and labels and `meta.json`; each default and the root rule's declaration (whitespace-normalised), a choice's default option's value included; every choice option's value is a value the kit's CSS declares for that token; `behaviour` set exactly when `meta.json`'s `js` is true; `kit` and `kit.json` |
| T4 | `kit/intake.test.ts` | The intake rules (section 5) hold for every committed copy. Run on small synthetic copies, the same checks refuse each break: a nested rule, `@font-face`, `@import`, `@layer`, `@property`, a keyframe selector other than `from`, `to` or a percentage, an upper-case at-rule name, a selector without the element's class, an `h1`, an `on*` attribute, a `url(` that isn't `data:image/` |
| T5 | `kit/copies.test.ts` | Each copy's files hash to `kit.json`'s values; the commit is 40 hex, and is the one pinned for that copy in the test (a refresh moves the pin); the path is `components/<key>` |
| T6 | `generated/generated.test.ts` | Generating in memory equals the committed `src/generated/**`. Each generated sheet, parsed again with PostCSS, against its kit stylesheet: every style rule's selector starts with its prefix; every keyframe's selectors are the kit's, unprefixed and in the kit's order (`rule.selectors`, trimmed: `50%`, `0%`, `100%`, `to`); every at-rule's name and condition are the kit's, in the kit's order (less any left empty once the demo rules go, and a `@keyframes` name with its `--v<N>` suffix); keyframes renamed and every use rewritten; no comment, demo selector, `</style` or `<!--`. A synthetic sheet holding `@keyframes`, `@media` and `@supports`, nested at-rules and `!important` comes out exactly as expected |
| T7 | `contract/css-value.test.ts` | `cssValueOk` and `cssBalanced` on `identity_elements.test.sql`'s accepted and refused tables, copied as a fixture (`contract/fixtures/css-values.ts`) |
| T8 | `contract/envelope.test.ts` | Each envelope clause: 40 tokens accepted and 41 refused, 60 and 61 slots, 200 and 201 characters, the name tables, non-string values, exactly 32,768 bytes accepted and 32,769 refused (built as `pg_temp.sized()` builds them) |
| T9 | `contract/check.test.ts` | A synthetic record with every field and token type: each problem code at least once, at the right path; prototype names refused without a throw; non-JSON values refused (`not_json`), `NaN`, `Infinity`, `1e21` and `1e-7` among them |
| T10 | `contract/links.test.ts` | Accepted: `https://example.com/`, `https://example.com/a?b=c#d`, `http://xn--bcher-kva.example/`, a host label of 63 characters, `mailto:roar@gummysaurus.example`, `mailto:first.last+tag@example.com`, a 64-character local part, the contact card's longest sample (section 13), `tel:+44-20-7946-0000`; `normaliseLink('mailto:a@Example.com')` is `mailto:a@example.com`, and what it returns passes. Refused: `javascript:alert(1)` and its case and space variants, `https://example.com` (not canonical), `https://EXAMPLE.com/`, `https://user:pw@example.com/`, `https://127.0.0.1/`, `https://0x7f.1/`, `https://[::1]/`, `https://localhost/`, `https://a.localhost/`, `https://printer.local/`, `https://x.internal/`, `https://router.home.arpa/`, `https://intranet/`, `https://example.com./`, a host label of 64 characters, a host name of 254, `data:text/html,x`, `file:///etc/passwd`, `ftp://example.com/`, `//example.com/`, `/a`, `#top`, a 2,049-character address, `mailto:a@b.example?bcc=c`, `mailto:a?bcc=x@y.example`, `mailto:a#b@y.example`, `mailto:.a@y.example`, `mailto:a.@y.example`, `mailto:a..b@y.example`, `mailto:a%40b@c.example`, `mailto:a,b@c.example`, a 65-character local part, `mailto:a@localhost`, `mailto:a@b.localhost`, `mailto:a@Example.com` (not canonical), `tel:abc`, a leading space. `linkRel` per field |
| T11 | `contract/text.test.ts` | Emoji with VS16 and a ZWJ family accepted; a joiner after ASCII, stacked selectors, U+200B, U+202E, U+FEFF, U+00AD, a private-use character, leading or trailing spaces and (for `text`) a new line refused; lengths counted in code points (300 accepted, 301 refused for a 300 maximum) |
| T12 | `contract/tokens.test.ts` | Each token type's grammar: colours (hex lengths, functions, names, case), lengths (units, functions, nesting, magnitudes, `nonNegative`), times (units, bounds), fonts (the list only), choices |
| T13 | `contract/dates.test.ts` | The date cases of section 15 |
| T14 | `contract/size.test.ts` | `jsonbTextBytes` on hand-worked values: escapes, multi-byte characters, empty containers, nesting, and numbers without an exponent (`0`, `-5`, `0.000001`, `0.30000000000000004`, `1e20` written out as 21 digits) |
| T15 | `contract/resolve.test.ts` | Render-path rules, with the whole answer checked exactly (`style` and `slots` by `toEqual`, never by `toMatchObject`, which would let a token that should have been dropped through): a bad, unknown or unknown-choice token is dropped alone; a good one is kept; a choice becomes its value; a stored default choice is written; a bad slot gives `bad_settings`; the database's empty settings `{"tokens": {}, "slots": {}}` give `bad_settings` with `missing_slot` for every record |
| T16 | `contract/samples.test.ts` | For every record: the longest sample is at most 32,768 bytes and passes; the shortest passes; both are deterministic. The contact card's longest email is exactly 261 characters, with a local part of 64 and no label over 63. Every link sample, for every scheme and for `max` from 32 to 2,048, is exactly its stated length and passes `linkOk` (a synthetic field per scheme). In every record's longest sample, every list whose items hold a text or an address has no two items equal; each text keeps its maximum length; the blog's holds 20 posts of 4 different tags and exactly 8 different tags in all; a list under a record's rule wraps its numbers at the largest count the rule accepts and no lower (a synthetic record); no sample of the blog, random ones included, holds the tag `all` |
| T17 | `contract/words.test.ts` | `wordsOf` on the defaults gives the kit's own visible words, in order |
| T18 | `records/blog.test.ts` | The `distinct_tags` rule at 8 and 9 tags; the `repeated_tag` rule: a tag twice in one post is refused at that post's `tags`, the same tag on different posts is accepted, and both rules answer together, `repeated_tag` first; the `reserved_tag` rule: a tag `all` is refused at its own place (a tag that only holds the word is accepted), and for a repeated `all` the rules answer `repeated_tag`, each `reserved_tag`, then `distinct_tags` |
| T19 | `contract/no-react.test.ts` | Walking `src/index.ts`'s relative imports reaches no `.tsx` file, no `react` import and nothing under `views/`, `behaviours/` or `render/` |

**P1.3a, on the database (`infra/supabase/tests/identity/element_records.test.ts`, inside `@hrizzup/database#test:db`, the pattern of `reserved_names.test.ts`, each case one batched query):**

| # | Test | What it proves |
|---|---|---|
| T20 | "every record's key is a library ID" | `identity._element_key_ok` for each key |
| T21 | "every record's defaults fit the envelope" | `identity._settings_ok` for each default, for "every token at its default" (`defaultTokens(record)`: each token named, a choice by its default name), and for each longest sample |
| T22 | "every choice name is a safe value" | `identity._css_value_ok` for every token option's name |
| T23 | "random valid settings fit" | 100 `randomSettings` per record, fixed seeds: whenever the validator accepts, `_settings_ok` accepts; whenever it refuses `too_big`, the database refuses too |
| T24 | "the CSS check agrees with the database" | `cssValueOk(v) === identity._css_value_ok(v)` over the shared tables, every token default and option value, and generated edge cases (each fetching function with and without a prefix, and spaces before `(`) |
| T25 | "text agrees with the database's domains" | `textOk(s, 'one_line') === pg_input_is_valid(s, 'common.one_line')`, and the same for `plain_text`, over T11's corpus |
| T26 | "sizes agree with the database" | `jsonbTextBytes(x) === octet_length(x::text)` over a corpus of escapes, control characters, emoji, CJK, nesting, empties, booleans, and T14's numbers without an exponent |
| T27 | "the envelope agrees with the database" | `envelopeOk(s).length === 0` exactly when `_settings_ok(s)`, over T8's samples. The one deliberate difference: settings holding `1e21` or `1e-7` in a slot, small enough for the database, which accepts them, while `envelopeOk` refuses them with `not_json` (8.2) |

**P1.3b, unit tests:**

| # | File and test | What it proves |
|---|---|---|
| T28 | `views/fidelity.test.tsx` | For each version: `renderToStaticMarkup` of the view with its defaults equals the kit's element root once both are parsed (happy-dom) and normalised as below |
| T29 | `views/views.test.tsx` | Each view: the root carries `ik-<slug>` and a token override's style; the longest and shortest samples render; rendering twice gives the same text; two instances share no ID; every reference resolves inside its own instance; every class any option can emit exists in the kit's `style.css` or `index.html`; never an `h1`. With the longest sample, where every address is set, every `a` has an `href` and a `rel`; the `a`s whose `rel` is `me ugc noopener` number exactly the sample's `profile_link` values, and those whose `rel` is `ugc noopener` its `link` values. With the defaults, every `a` whose address is `''` has neither |
| T30 | `views/sources.test.ts` | A scan of `src/views/**` for rule 10.5's forbidden props, hooks, `'use client'` and imports |
| T31 | `behaviours/behaviours.test.ts` | The map of behaviours matches the records with one; each copy's `script.js` has a behaviour; a scan for section 12's forbidden names. In happy-dom: mount then cleanup leaves the server's markup exactly; mount, cleanup, mount equals one mount; with fake timers, nothing is left running after cleanup; two roots don't affect each other. "Exactly" and "equals" compare the root's `outerHTML` and also each form control's `.value` (and `.checked` for checkboxes and radios), since a property a script sets, such as the moon's date input's value, never shows in `outerHTML` |
| T32 | `render/render.test.tsx` | `prepareElements`: 250 items over the eight versions give nine styles (host first) whose total length is the host's plus each version's once; unknown and bad answers; a repeated or malformed instance throws; `BehaviourHost` only for a behaviour, with exactly the props `versionKey`, `instance`, `config` and `children`, `config` holding exactly the slots `behaviour.config` names and surviving `JSON.parse(JSON.stringify(config))` unchanged; `hash` changes with the settings; the host sheet is exactly the text of section 9. And `render/client-graph.test.ts`: walking `render/behaviour-host.tsx`'s imports, static and dynamic (`import type` aside), reaches only `react` and files under `behaviours/`, and no behaviour file imports anything but types. So the registry, a record, a view, generated CSS and contract code can't reach the browser through it |

T28's normalisation:
- leave out comments, `xmlns`, the kit's `href="#"` and `aria-current`, and every `rel` (ours comes from `SlotLink`, which T29 checks, so the contact card's set email carries `ugc noopener` where the kit's has none; the kit's element markup holds no `rel` at all);
- compare classes as sets and attributes as sorted maps;
- collapse runs of whitespace to one space, and keep a whitespace-only text node only between two inline elements or texts (`a abbr b br button code em i img input kbd label mark q s small span strong sub sup svg time u var wbr select textarea`);
- rename IDs by first appearance (`id1`, `id2`, ...), rewriting every reference of rule 10.6 to match.

**P1.3b, in browsers (`e2e/journeys/elements.spec.ts`, phone size, Chromium and WebKit; and the screen check):**

| # | Test | What it proves |
|---|---|---|
| T33 | "every element opens alone" | Each element page: 200, one `h1` with its name, two hosts with its root class, behaviours ready, no script error, console error or failed request of our own, each source's URL as a link, the kit commit shown |
| T34 | "two copies keep to themselves" | On every element page, IDs unique and every reference resolving inside its host. Blog: `#diy` in the first copy filters only that copy. Moon: a date in the first copy changes only its name |
| T35 | "it draws like the kit" | Each element draws as on the kit's own page: computed styles node by node (a `::before` or `::after` that draws nothing on either side is not compared), every SVG shape, and focus styles, at 390 and 1280 wide (the procedure below). One engine exception: WebKit never grants `:focus-visible` to a date, time, datetime-local, month or week input after `focus()` (WebKit bug 224967; web-platform-tests `css/selectors/focus-visible-002.html`), so for those inputs there, and only there, the test asks that focus landed on both sides and that both agree on `:focus-visible`, and still compares every focused style |
| T36 | "motion moves, and stops when asked" | Without reduced motion, every animation `document.getAnimations()` finds inside a host changes something: one of its keyframes (`effect.getKeyframes()`) holds a property besides `offset`, `computedOffset`, `easing` and `composite`, which a prefixed, dropped keyframe would leave empty. With reduced motion, every node that animates or transitions without it has `animation-name: none` and no transition |
| T37 | "the site's styles stay out" | In the dark scheme, every host's computed `color-scheme` is `light` and its elements' colours are as in the light scheme. The same holds when the page's HTML gets `<meta name="color-scheme" content="light dark">` added to its `head` (through `page.route`), the case `color-scheme: light` exists for |
| T38 | "moving between pages mounts once" | Index, then an element through its link, back, forward: behaviours ready each time; the moon has exactly one `clipPath` and seven craters in each group per copy; the element's own style and the host sheet each appear once in `head` (React groups a page's `<style href precedence>` into one `style[data-href="ik:host ik:<key>@<v>"]`, found with `~=`) |
| T39 | The screen check | Every element page at every size, sideways and at 200% text, in both engines, with behaviours ready first and no console error (`watch.ts`'s own filter, `consoleProblem`; the other pages are checked as before) |
| T40 | The Speed check and the pages journey | `/sandbox/elements` and the moon's page within the standard budget, in both schemes' contrast audits; both open with one `h1` and no console error |
| T41 | "a long word stays in its box" | Each element's `longest` copy (which opens every text with an unbroken word) in a window 800 wide, with its host as the page draws it (752) and squeezed to 480, 320 and 240 wide, as a column of a person's page would, read twice with a one-pixel tolerance (`outsideItsHost()` in `e2e/support/elements.ts`, which reads text and clipping the way the Screen check's `layout.ts` does). **Laid out:** `transform`, `rotate`, `scale` and `translate` are switched off, so the about-me card's tilted photo counts where it sits, not where it swings. No element's box starts left of the host or ends right of it; neither does any line of text (each non-empty text node's `Range.getClientRects()`); and no element, the host included, whose `overflow-x` is `hidden` or `clip` holds more than its box shows (`scrollWidth` more than a pixel past `clientWidth`), which is text, or anything, cut off inside a box that itself fits. **Painted:** transforms stay on, and an injected style (`animation: none !important; transition: none !important`) switches animations and transitions off, so only a static transform counts. Each box (`getBoundingClientRect`, which includes the transform) and each line of text must lie inside the box of the nearest element between it and the host that clips sideways (`overflow-x` other than `visible`; a text node's own element counts, an element never clips itself), or inside the host when none does. A box that swings out of the element that clips it fails although the clip hides it, since the cut is the defect, and a clipping element's own box is held to its own bound in turn. This is what guards the photo's tilt: its painted box reaches about 7 px beyond its layout box, into the card's 22 px of padding. **Left out:** an SVG's insides (its own box is read, its text isn't), text whose own element is `visibility: hidden` or has `opacity: 0`, empty boxes, the `::before` and `::after` (they have no box to read), and, from the cut-off test, `overflow-x: auto` and `scroll`, `text-overflow: ellipsis` and clipping up and down. Without `overflow-wrap: anywhere` on the host both readings fail in Chromium for seven of the eight, every one but the divider (which has no text): the about-me card, the blog list, the named rooms and the contact row by their boxes and text, the animated heading and the sidebar by their text and by what their clipped boxes hold, and the moon by its title's text; the earlier box-only reading caught four of them (checked by taking the property out). Without `align-self: flex-start` on the about-me card's photo the painted reading fails (the stretched photo paints at -22 to 312 px in a card from 0 to 752) and the laid-out one passes (checked by taking it out). It holds the host sheet's one line and the card's against a long word in every engine |
| T42 | `kit/take.test.ts` | `kit take` and `kit take --refresh` on small synthetic kit repositories. A refresh replaces the files byte for byte (a CRLF and non-ASCII bytes survive), writes `kit.json` with the new commit and hashes, moves the record's one commit string, and follows the kit's file set. It refuses, changing nothing, an element not taken, the same commit, a commit behind or on another line of history or missing from the checkout, a dirty or untracked-file kit, an element gone or moved in the kit, a `kit.json` naming another path, and a record without the old commit exactly once or missing. An intake failure (`@font-face`, a nested rule, a selector that isn't the element's) and a disk that fails while `kit.json` or the record is written both leave the copy and the record byte for byte as they were. `--refresh` is the only option |

T35's procedure:
- **The two sides.** The kit's own `index.html`, served from the committed copy through `page.route` on an address that never resolves (`https://kit.invalid/`), beside our `default` copy, at 390 and 1280 wide, with reduced motion on both. Once the kit's page has loaded and its script has run:
  1. its element root moves into a new `div` at the end of `body`, given exactly the host rule's declarations (section 9's first line), so no inherited style of the demo's own (a stage's font or line height, say) counts as the element's, and both sides start from the same host;
  2. every `aria-current` inside it is removed. Four of the eight style the demo's current link (the sidebar, the named rooms, the contact row and the animated boxes), and our views leave that state out (rule 10.3).

  The kit's `href="#"` stays: our unset links have no `href`, and the host sheet's last line is what makes them look like links, which this test proves.
- **Node by node.** For each element node pair in order (and `::before`, `::after`), these computed values must be equal: `color`, `background-color`, `background-image`, `font-family`, `font-size`, `font-style`, `font-weight`, `letter-spacing`, `line-height`, `text-transform`, `text-decoration-line`, `text-underline-offset`, `text-align`, `white-space`, `list-style-type`, `display`, `box-sizing`, `visibility`, `opacity`, the four borders' style, width and colour, `border-radius`, `box-shadow`, `text-shadow`, `fill`, `stroke`, `stroke-width`, `content`. Every SVG shape's `getBBox()` must match to 0.1. The width-dependent properties are left out. A `::before` or `::after` is compared only when it draws a box on at least one side, meaning its computed `content` is not `none` or `normal` (or empty): one that draws nothing on either side has no values worth comparing, so none of them are, and one that draws a box on one side only is a difference, reported as such (`differences()` in `e2e/support/elements.ts`; its own unit test, `e2e/support/elements.test.ts`, holds each case). The same rule applies to the focused reads; every element node is compared as strictly as before. *(Revised in P1.3b: WebKit's first Screen check run found six elements (the blog list, the contact row, the about-me card, the animated heading's boxes, the moon and the sidebar's boxes) whose `::before` or `::after` of a flex or grid container read `display: inline` on the kit's page and `block` on ours, though neither draws anything. The reading of the cause (WebKit isn't on the Mac, so only the Screen check's own run confirms it): WebKit reports a pseudo-element's `display` by whether a rule reached it. Nothing on the kit's page does, while Tailwind's preflight (`*, ::before, ::after`) reaches every one on ours, and a pseudo-element a rule has reached is blockified inside a flex or grid parent. No host rule can make the two agree, since the host sheet already reverts them and preflight matches them anyway.)*
- **Focus.** On our side a link can take focus only when its address is set, since an unset one renders without `href`; buttons and form controls always can. So the comparison pairs:
  - in our `default` copy, each focusable element with the kit's element of the same tag at the same index among the root's elements of that tag (of the eight: the contact card's email link, the moon's date input and button, the blog's filter buttons);
  - in our `longest` copy, where every address is set, its first focusable element with the first of the kit's whose chain is the same: its tag and class list and those of every element above it, up to the root. The longest copy takes each choice's last option (a colour, a room), so its first focusable element is in a variant the kit's first is not, and the kit's page holds one of every variant. The pair is compared on the full list below, outline colour included; if the kit has no part with that chain, the test fails (an element with nothing focusable on either side, the divider, is skipped).

  Each element is focused from the keyboard, so `:focus-visible` holds. Where an engine's Tab skips links, as Safari's does by default, the test presses Tab once and then calls `focus()`. Either way it asserts `matches(':focus-visible')` before reading any style (bar WebKit's date and time inputs, as the T35 row says; `mustShowFocusVisible()` in `e2e/support/elements.ts` holds the rule), and each pair must agree on the node-by-node list plus `outline-style`, `outline-width`, `outline-color` and `outline-offset`.

## 17. Rejected alternatives

- **String templates with escaping, inserted as HTML:** escaping by hand at every place, and `dangerouslySetInnerHTML` on every page; one missed escape is a stored XSS.
- **A tagged-template builder that escapes for us:** safer than plain strings, but a second way to make markup beside React, and still inserted as raw HTML.
- **One generic interpreter of declarative bindings over the kit's HTML:** no type-checking of slots against markup, and a mini-language to secure and maintain.
- **Declarative Shadow DOM for isolation:** React can't hydrate into it cleanly, and it would need a sheet per shadow root.
- **An iframe per element:** isolation at the cost of a document per element; 250 of them can't meet a page budget. Kept for custom code (PLAN.md).
- **The kit's scripts as they are, or through `next/script`:** they scan the whole document, run once, can't clean up, and break with two copies and client navigation.
- **Element CSS imported by the route:** every element's CSS on every page, growing with the library.
- **A linked file per element version:** an extra render-blocking request on a first visit, most of a link-in-bio's traffic (kept as P1.4's fallback).
- **A `<style>` inside every copy:** React writes it once in HTML, but the page's RSC payload would carry it once per copy.
- **Native CSS nesting under one host rule:** fewer raw bytes, which compression removes anyway, and unstyled elements on Safari before 17.2.
- **Scoping without the version:** two versions of one element on a page would style each other.
- **A zero-specificity `:where()` scope:** then the host reset would beat the site's `:focus-visible` only when its sheet happened to load later.
- **Zod for the validator:** section 8.
- **Settings holding every token:** a look fix to a default would never reach pages, and a token set on the root would override a variant's.
- **Optional slots, filled from defaults when missing:** a person's page could show the kit's demo content.
- **The renderer writing a choice's default explicitly:** it overrides the variant the person picked.
- **One `pages.ts` entry per element:** eight Speed check measurements per pull request, growing with the library.
- **One gallery page as the only check:** not "alone", and its weight grows with the library (sheets stay the plan at scale, open question 5).
- **Generating views from the kit's HTML now:** eight elements don't repay a generator; the fidelity test keeps hand-written views honest (open question 6).
- **Moving the text rules to `@hrizzup/core` in P1.3a:** right in the end, but it would run the app's checks for a copy the database test already pins (a follow-up: section 4, package rule 6).
- **Keeping the kit's files out of this repository** (records only): PLAN.md line 107 and the element-intake skill bring them in, and without them nothing could prove a record, a view or the CSS against what was taken.
- **`var(...)` in token values in version 1:** needs same-type and cycle rules; it only loosens the validator, so it can come later.
- **Building `kit take --version` and `--refresh` now:** there was nothing to refresh yet, so both waited for the first real one. `--refresh` was built when about-me-card needed it (open question 1); `--version` still waits.
- **Prefixing keyframe selectors like style rules:** a prefixed keyframe is invalid and dropped, so every animation stops.
- **Leaving the host's `color-scheme` at `all: initial`'s `normal`:** one `color-scheme` meta tag on the site would turn every element's defaults dark.
- **Leaving the host `position: static`:** an absolute part without a positioned ancestor of its own would anchor to P1.4's layout or the page.
- **Handing `BehaviourHost` the prepared element, record included:** a record's `refine` can't cross to the browser, and the record would ship for nothing.
- **Counting exponent numbers as Postgres prints them:** it means expanding every float to `numeric_out`'s digits, for numbers no slot needs; refusing them is exact and simpler.
- **RFC 5322's whole `atext` in a `mailto:` local part:** `?` and `#` turn one address into a query or a fragment.
- **Refusing only `localhost` and `*.localhost`:** `local`, `internal` and `arpa` names reach the visitor's own network the same way.
- **Filling in defaults when the database holds empty settings:** a person's page would show the kit's demo content (as with optional slots, above); writes never send null instead.
- **Real addresses in the `default` copy, so T35 can focus every link:** the default copy must be the kit's own content, whose `#` addresses we never store; the `longest` copy already has every address set.

## 18. The public repository, the licence and the notices

**Decided: the kit's files are copied in.** PLAN.md line 107, in the founder's locked plan, says "Elements and recipes join this repository through pull requests, like any code", and the element-intake skill copies each element's folder as it is. So P1.3a copies the eight folders (section 5), and they are public while the repository is. This is not an open choice.

**What that publishes beyond what the site serves.** The live site would serve each element's CSS (minus the demo rules), its markup and its adapted script anyway. The copies add:

- each element's `README.md` (how it's built and customised) and `meta.json` (tags, aesthetics, provenance, and the sources and "seen on" sites with notes on what was seen there, all public websites);
- the kit's demo page and demo CSS, the original `script.js`, and the kit's commit and folder layout;
- the choice of these eight and how we typed them.

They stay public in the history even after the repository goes private before launch, and in any fork made until then. The rest of the library, its collections, recipes, tools and the composition study stay in the private kit.

**A heads-up for the founder** (section 21): the eight elements' READMEs and meta notes become public with P1.3a. If he'd rather later elements carried only the files the site serves, he can say so, and the intake changes from that element on.

**Licence.** The kit has no licence of its own, but its code is ours. This repository's `LICENSE` (all rights reserved) covers the copies, so publishing them grants nobody any right to reuse them.

**Notices.** `THIRD_PARTY_NOTICES.md` doesn't change: none of the eight holds code from outside (intake rule 9 checks for licence and copyright lines; there are none). An element that did would need its notice listed first.

## 19. Changes to earlier designs

1. **data-model.md section 4.11, the device row:** element styles travel inline in the page, element code in versioned files kept a year (rule 9.2).
2. **data-model.md section 8, choice tokens:** when a stored name isn't an option, the renderer leaves the token out so the stylesheet's value applies, which is the default option's value unless the person's variant sets its own (section 8.6).
3. **data-model.md section 8, "No version is removed before launch":** a version counts as released once a call can place it (section 2).
4. **data-model.md section 4.9, "no IP address, no `localhost`":** made exact as "a public domain name", which also refuses `*.localhost`, `local`, `internal` and `arpa` names, the same category (section 8.5.1).

## 20. Open questions, each with a recommendation

1. **Taking a later version, or refreshing a taken copy** (`kit take --version N` and `--refresh`), deferred by the coordinator until the first real refresh.
   - **`--refresh` is built (P1.3b, [#230](https://github.com/Zugzwang-world/hrizzup/pull/230)):** it replaces a version's copy with the kit's newer files, for a look fix under the same version, after which T3, T5 and T21 prove its contract unchanged (take rule 5 has its rules; T42 its tests). The first use was about-me-card: its tilted photo swung outside its box in WebKit, fixed in indie-kit's pull request #46 (commit `5a9d1d51cc42a4b57631ddfab36861b6f587a9cf`, `align-self: flex-start` on the photo and nothing else), and refreshed here under version 1.
   - **`--version N` stays deferred.** Recommend building it in the pull request that first needs one: it writes `kit/<key>/v<N>/` beside the earlier versions, with its own record, view and behaviour, for a contract or visible design change (data-model.md section 4.7).
2. **The layout check and visually hidden text.** The standard screen-reader-only pattern (a 1-pixel box with `overflow: hidden` and `clip-path: inset(50%)` or `clip: rect(0 0 0 0)`) always fails rule 3, so a kit element with one can't be taken (the LCD clock). Recommend teaching the check to treat exactly that pattern as not shown, with tests, in its own pull request. It narrows a false alarm, but it changes a check, so it stays out of P1.3 and waits for the founder's yes.
3. **Kit fixes, for a kit session:**
   - `h2`, never `h1`, as any component's top heading (two dropped here);
   - mark the divider's demo letter `ik-demo__` (its rules now ship as dead CSS, about 0.7 KB);
   - reserve the space script-filled text takes (the moon's facts, the blog's count), so nothing shifts when it fills, which P1.4 pages with elements below would feel;
   - drop the contact links card's demo click handler;
   - stop motion that leaves its clipping box (the flower garden);
   - the moon phase's date input draws its focus ring through `:focus-visible`, which Safari never grants to date inputs (T35 allows for it). A kit change to `:focus` for that input would give Safari users the kit's ring; it's a look change, so it would be a refresh.
4. **Elements size by the viewport** (`@media (max-width: ...)` and `vw`), not by their own box. In P1.4's columns, container queries would be right: a kit change, so new versions. Recommend P1.4 settles it with the layout vocabulary.
5. **Screen check cost at scale:** recommend moving to sheets of several elements per page once the library passes about 24 versions.
6. **A view generator** that writes a first draft of a view from the kit's HTML, for large intakes; not worth it for eight.
7. **A future content security policy** needs `style-src-attr 'unsafe-inline'` (token overrides are inline styles) and `img-src data:` (the kit's masks). Recommend allowing both when the policy lands, with the release checklist.
8. **Right-to-left pages:** the kit is drawn left to right; decide with the first right-to-left account.
9. **P1.4's watch items:**
   - the cost of `all: revert` on the style recalculation of a 250-element page (its speed test will show it; the fallback is scoping the site's global CSS away from hosts). **Settled in P1.4b ([pages-speed.md](pages-speed.md), section 2.2):** it is 30 to 40% of the style work on `elements_250` and none of the layout, so it isn't the bottleneck. Drawing later skips it below the screen, and the fallback isn't needed;
   - inline CSS bytes against the budget (fallback in rule 9.2);
   - layout shift from behaviours (item 3).

## 21. For the founder

- **Heads-up: the eight elements' READMEs and meta notes become public with P1.3a,** as PLAN.md decides (elements join this repository like any code; section 18). Nothing to do. If you'd rather later elements carried only the files the site serves, say so, and the intake changes from then on.
- **One check change needs your yes:** letting the layout check recognise visually hidden text (open question 2). Recommendation: yes, in its own small pull request; until then, elements built that way (the LCD clock) wait.
