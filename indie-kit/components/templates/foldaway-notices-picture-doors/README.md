# Foldaway notices and picture doors
A nostalgic gate page: one column of paper notes that fold away after reading, then three framed picture buttons to choose a way in.

## What it is
A whole entrance page for a personal site. The visitor reads a greeting, the content warnings and a where-and-when note, folds each away with its "click once to hide this text" line, and then picks one of three framed pictures (a computer, a pocket music player, pressed leaves) as their way in. Short links and credits lists sit underneath. All the text, names and drawings are invented placeholders for your own.

## Seen on
[aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org): borrowed the structure and mood of its entrance (a single centred column of warning notes that each fold away, three object-themed picture buttons, then links and credits). Ours is an original rebuild with its own name, words and art.

## Anatomy
Root `.ik-foldaway-notices-picture-doors` is the page shell (wallpaper and tokens). Sections, in order:

| Section | Class | Kit pattern |
|---|---|---|
| Gate sign: sprig, title, motto | `__banner` (`__sprig`, `__sign`, `__title`, `__motto`, `__here`) | splash-enter-page |
| Greeting note | `__welcome` | splash-enter-page + accordion-details |
| Content warnings | `__warnings` (`__warnlist`) | splash-enter-page + accordion-details |
| Where and when note | `__notice` | splash-enter-page + accordion-details |
| Three picture doors | `__doors` (`__doorlist`, `__door`, `__frame`, `__picture`, `__caption`, `__sub`) | icon-button-nav |
| Outgoing links in groups | `__links` (`__groups`, `__group`, `__label`, `__list`) | link-directory-categorized |
| Credits | `__credits` (`__creditlist`) | link-directory-categorized |
| Footer | `__footer` (`__stamp`, `__tools`, `__unfold`, `__top`) | our addition, not in the notes |

Each foldaway section carries `data-ik-fold="<name>"` and holds a `__heading`, a `__text` block and a `__hide` button.

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-dot` | wallpaper colour and its dots |
| `--ik-paper` | paper colour of every section |
| `--ik-ink` | body text |
| `--ik-accent` | headings, links, warning marks |
| `--ik-frame`, `--ik-frame-light` | the two sides of the picture frames |
| `--ik-mat` | mount inside the frames, button faces |
| `--ik-rule` | dotted and dashed rules, paper edges |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-column` | width of the column |
| `--ik-tilt` | hover tilt of a picture door |

Slots: the title and motto, each note's text, the warnings, the three door pictures (swap each inline SVG for your own drawing or an `<img>`), captions and link targets, the link groups, the credits, and the last-tended date. The fold button's two wordings live in `data-ik-hide` and `data-ik-show`. Set `data-ik-remember="false"` on the root to forget folds between visits.

## Behaviour
The script makes each fold line hide or show its note and changes the line's wording to match. Which notes are folded is remembered in `localStorage` under `ik:foldaway-notices-picture-doors`, so a returning visitor isn't made to fold them again; "unfold every note again" in the footer brings them all back. Without script every note simply stays open. Nothing on the page makes a sound. Reduced motion removes the small tilt on the picture doors.

## Accessibility
Fold lines are real buttons with `aria-expanded` and `aria-controls`; folded text is removed with `hidden`. The picture doors are ordinary links whose captions carry the meaning (the drawings are `aria-hidden`), every control has a dashed focus outline, and text is dark ink on cream paper.

## Remix ideas
- A night version: navy wallpaper with stars, parchment notes, and doors drawn as a lantern, a telescope and a moth.
- A y2k version: silver bevelled panels, a pixel font stack, and doors as a flip phone, a disc and a sticker sheet.
- Add a fourth door (a guestbook drawn as a letterbox) and a small visitor counter in the footer.
