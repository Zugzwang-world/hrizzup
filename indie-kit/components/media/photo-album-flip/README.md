# Photo album flip
A hardback photo album whose pages turn in 3D, with taped-in prints and handwritten captions.

## What it is
A burgundy cloth album with four leaves (eight sides). Each page holds slightly crooked photos in black photo corners, each drawn as a small inline SVG scene (a bike with its new bell, the farm lane, a wasp-infested picnic, a kite heading for a tree...). The book slides to stay centred when it is closed or fully read.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-photo-album-flip` - root, tokens
- `__book` - the 3D stage; `__leaf` - one turning sheet with two faces (`__face--front`, `__face--back`)
- `__cover`, `__page` - face types; inside pages: `__heading`, `__photo` (with `__pic`, `__pic--bike` etc.), `__note`
- `__bar` - `__btn` Back and Next, `__count` status

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-cover`, `--ik-cover-edge`, `--ik-cover-text` | album cover |
| `--ik-page`, `--ik-page-dark` | paper |
| `--ik-ink` | text colour |
| `--ik-corner` | photo corner colour |
| `--ik-flip-time` | turn duration |

Slots: each page's photos, captions and notes. Add leaves by copying an `article`; the script counts them.

## Behaviour
Back and Next, arrow keys, or clicking a page turns leaves one at a time. A turning leaf rides above the others, then the stack order settles. The counter shows which pages are open. Nothing is stored. With reduced motion pages swap instantly.

## Accessibility
Real buttons that disable at the ends; the counter is a status region; keyboard arrows work anywhere in the component. Hidden backs of leaves are not interactive.

## Remix ideas
- A baby-blue scrapbook with washi tape and stickers instead of photo corners.
- A black-paper album with white gel-pen captions and torn ticket stubs.
- A pocket diary with a ribbon bookmark that moves as you turn.
