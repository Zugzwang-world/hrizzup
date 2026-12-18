# Moved site logo link notice
A gingham "we moved house" page where the site's own drawn logo is the click-through when the automatic redirect fails.

## What it is
A moved-site page with two phases. First it says it is taking you to the new address. If you are still here after a few seconds (a blocked redirect, a text browser), the message changes to "click the logo", the logo starts to wiggle and receives keyboard focus. The logo is a drawn mascot, so the fallback feels like part of the site rather than a bare link.

## Seen on
Inspired by [allyratworld.neocities.org](https://allyratworld.neocities.org/), a moved notice whose logo is the way through if redirecting fails. Ours is an original rebuild of the idea, with our own mascot and wording.

## Anatomy
- `.ik-moved-site-logo-link-notice` - root and page shell; `data-ik-phase` is `moving` or `stuck`
- `__old-nav` - the struck-through old menu
- `__card` - `__kicker`, `__title`, the `__logo` link (inline SVG plus `__logo-name`), `__moving` and `__stuck` messages, `__address`, `__steps`
- `__footer` - a plain text link for visitors who skip images

## Customise
| Token | Controls |
|---|---|
| `--ik-gingham-a`, `--ik-gingham-b` | the background cloth |
| `--ik-paper`, `--ik-ink`, `--ik-stitch` | the card |
| `--ik-accent`, `--ik-accent-ink` | the logo name after a failed redirect |
| `--ik-hint` | the fallback hint |
| `--ik-font` | page font |
| `--ik-wiggle-time` | wiggle speed, 0.8s to 3s |

Slots: replace the SVG with your own logo, set `data-ik-wait` (seconds before redirecting or falling back) and `data-ik-redirect` (the new address; also set it as the logo's `href`).

## Behaviour
After `data-ik-wait` seconds the script sends the browser to `data-ik-redirect`. If the page is still there three seconds later it switches to the fallback phase. With no address set (as in this demo) it goes straight to the fallback, and clicking the logo explains what a real visit would do. Nothing is stored. With reduced motion nothing wiggles.

## Accessibility
The logo is an `<a>` with an accessible name, and there is a plain text link in the footer. Focus is moved to the logo when the redirect fails. Messages are in a polite status region.

## Remix ideas
- A spooky version where a ghost logo floats toward the visitor.
- A shop-front sign with a "moved to" paper note taped over it.
- A pixel-art mascot that waves its arm at the link.
