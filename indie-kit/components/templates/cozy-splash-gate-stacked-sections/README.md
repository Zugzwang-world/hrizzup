# Cosy splash gate with stacked sections
A hand-made entrance page that opens into one friendly column of headed sections: mood tracker, feed-me pet, image of the week and a link swap.

## What it is
A starter home page for a cosy, slightly silly personal site. It begins with a small entrance (greeting, logo, honest notice, one big link in) and carries straight on into a single column of boxed sections. Everything is invented: Pip, the pet Gumdrop, the snail picture.

## Seen on
[alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org) - borrows the two-step shape (entrance with a notice and one link, then a stack of headed sections with a mood widget, a feed-the-pet banner and an image of the week) and its homely mood. All words, art and names here are original.

## Anatomy
1. `__splash` - greeting, logo, notice and enter link (pattern `splash-enter-page`)
2. `__nav` - pill links (pattern `navbar-button-row`)
3. `__intro` - who's pip (pattern `about-me-card`)
4. `__stats` with `__mood` - mood tracker (pattern `status-mood-widget`)
5. `__pet` with `__banner`, `__blob`, `__meter` - scrolling banner and feedable pet (pattern `virtual-pet`)
6. `__picture` - image of the week (pattern `image-of-the-week`)
7. `__exchange` - add-my-site button, code box, small form (pattern `mailing-list-signup`)
8. `__footer` - back-to-top link

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page background |
| `--ik-surface` | section box background |
| `--ik-text` | text and outline ink |
| `--ik-accent` | heading bars, meter fill |
| `--ik-accent-2` | buttons, active nav pill |
| `--ik-link` | link colour (kept dark for contrast) |
| `--ik-border` | box outlines and hard shadows |
| `--ik-heading-font`, `--ik-font` | heading and body stacks |
| `--ik-wobble` | speed of the logo bob |

Slots: every section's text, the pet name (`data-ik-pet`), the SVG in `__picture`.

## Behaviour
The script remembers the mood, the pet's fullness and the link drawer in `localStorage` (`ik:cozy-splash-gate-stacked-sections`). Clicking the blob feeds it; hunger creeps back every 25 seconds while the tab is visible. The copy button uses the old select-and-copy route and falls back to a hint. With reduced motion the banner, bob, tilt and floating hearts stop.

## Accessibility
Every control is a real button, link or input with a focus ring. The mood and pet status lines are polite live regions; the meter has `role="meter"`. The scrolling banner is `aria-hidden` because the pet's state is also in text.

## Remix ideas
- Midnight version: navy page, lemon-yellow headings, a bat instead of a blob.
- Swap the pet for a houseplant that wilts unless you water it.
- Turn the entrance into a "please knock" door that opens on click.
