# Adspace parody strip
A fake ad network for your friends' sites: a scrolling strip of drawn banners with a pause button and silly "your ad here" slots.

## What it is
A tongue-in-cheek ADSPACE header over a looping strip of banners. Each banner is really a link to a friend's site, drawn in CSS instead of images.

## Seen on
[lupinus.neocities.org](https://lupinus.neocities.org/): a parody ADSPACE strip of images for friends' sites. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-adspace-parody-strip` - root
- `__head`, `__brand`, `__slogan`, `__pause` - header bar
- `__window`, `__track` - the scrolling area (second half is a hidden duplicate for the loop)
- `__ad`, `__ad-name`, `__ad-tag` and `__ad--a` to `--f` - banners
- `__row`, `__slot` - joke offer boxes
- `__fine` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-border` | panel and text |
| `--ik-bar`, `--ik-bar-ink` | header bar |
| `--ik-font`, `--ik-display` | fonts |
| `--ik-scroll` | scroll duration |
| `--ik-c1` to `--ik-c6` | banner colours |

Slots: edit each banner's text and `href`; keep the duplicate set identical.

## Behaviour
The strip scrolls by CSS and pauses on hover or with the button. Reduced motion shows it still and hides the button. Nothing is stored.

## Accessibility
The duplicate banners are `aria-hidden` with no tab stop; the pause control is a button with `aria-pressed`.

## Remix ideas
- Swap the banners for 88x31 buttons in a slow vertical ticker.
- A supermarket flyer look with price stickers on every link.
- A train-station departure board that lists friends' sites.
