# Sitemap page
Every page of a personal site listed as a collapsible terminal-style tree with notes and new, wip and old tags.

## What it is
A sitemap that behaves like a directory listing: green phosphor text, box-drawn connector lines, folders that fold, a note after each file and small tags marking what is new, unfinished or dusty.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [liedown1.neocities.org](https://liedown1.neocities.org/sitemap) - Bulleted list of about 22 pages with tiny animated 'new' GIFs beside some, plus a second heading listing pages of a sister site.
- [hillhouse.neocities.org](https://hillhouse.neocities.org/) - Pages in progress list: fashion inspo, pixel club, gallery, mixtapes, covers, poems.
- [incessantpain.neocities.org](https://incessantpain.neocities.org/) - Sitemap link in the footer.
- [ita.toys](https://ita.toys/) - Plain text nav at bottom to blog, crafts, diary, scans, profile, wardrobe, itacore, links, updates.
- [mism4tchedsocks.neocities.org](https://mism4tchedsocks.neocities.org/) - Map link at top and bottom.
- [pixelglade.neocities.org](https://pixelglade.neocities.org/) - Text lists sections like freebies, resources, favourites and sitemap.

## Anatomy
- `.ik-sitemap-page` - shell
- `__head`, `__title`, `__intro`, `__tools`, `__btn` - header and controls
- `__tree`, `__list`, `__node` - the nested tree
- `__dir` - folder button
- `__page`, `__note`, `__tag` - a file entry
- `__foot` - counts

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-fg` | main text colour |
| `--ik-dim` | secondary text colour |
| `--ik-line` | borders and rules |
| `--ik-hot` | highlight colour |
| `--ik-link` | link colour |
| `--ik-tag-new` | "new" tag colour |
| `--ik-tag-wip` | "wip" tag colour |
| `--ik-tag-old` | "old" tag colour |
| `--ik-font` | main font stack |

Slots: intro line; folders and page names; notes beside each page; tag types.

## Behaviour
Folder buttons and the expand/collapse-all buttons toggle the closed class on each folder node. Nothing is stored. The cursor in the footer blinks slowly; reduced motion stops it.

## Accessibility
Folders are buttons with aria-expanded; the tree is a labelled nav of nested lists; the cursor blink stops with reduced motion.

## Remix ideas
- Parchment treasure map with dashed paths between pages.
- Amber-on-black 80s mainframe directory.
- A subway-map style listing with coloured lines per section.
