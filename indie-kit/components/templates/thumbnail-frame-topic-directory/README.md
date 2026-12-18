# Thumbnail frame topic directory
A quirky collector's home page: a grid of framed square thumbnails with lowercase taglines, plus guestbook, buttons and sitemap links.

## What it is
A directory-style home page for someone who keeps many small topic pages. Each topic is a little hand-drawn inline SVG picture (a moth, a bus ticket, a puddle, a wrong clock...) in one of two patterned frames, a bold label and a tiny tagline. Under the grid sit a few plain links, an animated bead divider and a dated footer.

## Seen on
[incessantpain.neocities.org](https://incessantpain.neocities.org): borrows the single column of framed thumbnail-and-label blocks, the two alternating frame overlays, the guestbook, button-page and sitemap links and the dated footer. All content and art here are original.

## Anatomy
1. `__header` - kicker, title, subtitle
2. `__intro` - greeting plus the `__pick` surprise-me button
3. `__topics` - twelve `__block` links with `__frame` (`--a`, `--b`), `__pic`, `__label`, `__tag` (`index-card-grid`, `border-gradient-frame`)
4. `__links` - guestbook link (`guestbook-classic`) and button-page link (`buttons-88x31-set`)
5. `__divider` - animated bead line
6. `__updated` - dated line with tiny icon (`last-updated-stamp`)
7. `__footer` - sitemap link and credits (`sitemap-page`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-ink` | page, paper panels and text |
| `--ik-accent`, `--ik-border` | links, buttons, panel edges |
| `--ik-frame-a`, `--ik-frame-b` | the two frame overlays |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-thumb` | thumbnail size (80px to 160px) |

Slots: the topic list (label, tagline, link, picture rule `__pic--n`), intro text, link lines, updated line.

## Behaviour
Surprise me picks a random topic, outlines it and moves keyboard focus to its link. Nothing is stored. Reduced motion stops the divider march and hover tilt.

## Accessibility
Each block is a single link; pictures are hidden decoration; the pick result is announced politely; all controls are real buttons or links with visible focus.

## Remix ideas
- Replace the frames with film-strip perforations for a photographer's index.
- Turn the topics into recipes with a pastel, rounded frame set.
- Swap the paper panel for a dark terminal listing with ASCII frames.
