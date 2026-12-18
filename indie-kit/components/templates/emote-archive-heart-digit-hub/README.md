# Emote archive hub with heart digits
A cute collector's archive home: banner, button-table nav, heart-shaped emote count, sticker sheet, dress-up doll, link-me code, button wall and a kindness notice.

## What it is
A starter for a site that archives a pile of small drawn things, here an invented blob mascot's faces. The home page is a hub: a count of everything in the drawer shown in heart-shaped digits, a peelable sticker sheet, a dress-up doll with five working wardrobe items, a button with copyable code and a wall of nine friend buttons.

## Seen on
[nukochannel.neocities.org](https://nukochannel.neocities.org): borrows its structure and mood, a banner and welcome, a table of eight nav links, link-me code, a counter, a wall of small buttons, heart digits for the item count and sticker, dress-up and guestbook pages. All art and words are original.

## Anatomy
- `__banner` - title and two hopping mascots
- `__welcome` - welcome heading
- `__nav` - table of eight links (`navbar-button-row`)
- `__count` - heart digits (`emote-count-digit-gifs`) and the LED visitor counter (`hit-counter-led`)
- `__stickers` - peelable sheet of eight faces (`sticker-sheet`)
- `__doll` - the dress-up Mimi (`dress-up-doll`)
- `__linkme` - site button plus code (`link-back-button-code`)
- `__cool` - nine small link buttons (`button-wall-88x31`)
- `__footer` - credit notice (`notice-warning-boxes`) and guestbook link (`guestbook-classic`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | text |
| `--ik-accent` | titles, hearts, active link |
| `--ik-border` | box edges |
| `--ik-sky`, `--ik-lemon`, `--ik-mint`, `--ik-lilac` | tints |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: `data-ik-count` sets the number in the hearts; sticker names, wardrobe items and the friend buttons are plain markup. New faces go in the `defs` block as `symbol`s.

## Behaviour
The script builds the heart digits, toggles stickers between peeled and on-sheet, toggles doll layers and resets them, and selects the button code on request. Nothing is stored. Reduced motion stops the hop and heartbeat.

## Accessibility
Buttons carry `aria-pressed`; the heart count has a text label. Focus rings are visible; text contrast is at least 4.5:1.

## Remix ideas
- Swap the blob for a pixel pet and make the hearts into stars.
- Turn the sticker sheet into a sheet of tiny weather faces.
- Replace the doll's wardrobe with seasonal outfits that change with the month.
