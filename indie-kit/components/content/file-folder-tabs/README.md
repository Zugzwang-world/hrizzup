# Folder with tabs
A manila case folder with four index tabs that switch between typed pages: notes, evidence, a suspects table and a verdict.

## What it is
A tabbed content box dressed as a filing folder, for portfolios, project pages, character sheets or FAQs. The active tab joins the folder front while the others sit lower like real index tabs.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-file-folder-tabs` - root with tokens
- `__tablist` holding four `__tab` buttons (`role="tab"`)
- `__folder` - the folder front with `__clip` (paperclip) and `__stamp`
- `__panel` - one `role="tabpanel"` per tab; inside, plain headings, lists, a table, `__meta` (typed-in byline), `__note` (a handwritten margin note) and `__closed`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | typewriter and handwriting stacks |
| `--ik-manila`, `--ik-manila-dark` | folder and inactive tab colours |
| `--ik-ink` | text colour |
| `--ik-stamp` | red stamp colour |
| `--ik-edge` | outline colour |

Slots: tab labels, each panel's content, the stamp wording. Keep each tab's `aria-controls` and its panel `id` matched.

## Behaviour
Click or use Left/Right/Home/End to move between tabs; only the selected panel is shown. The chosen tab is saved in `localStorage` under `ik:file-folder-tabs`. Reduced motion removes the small lift on the active tab.

## Accessibility
Follows the WAI-ARIA tabs pattern with roving `tabindex`. Panels use `hidden`, so inactive text is not read. Strong focus ring and dark-brown text on manila.

## Remix ideas
- A hospital chart with a blue plastic clipboard.
- A wizard's spellbook with ribbon bookmarks instead of tabs.
- A bright school binder with colour-coded dividers.
