# Sitemap or mobile directory
Two choice links at the top, a desktop sitemap and a separate big-button mobile directory, each showing its own page list.

## What it is
A lighthouse-themed welcome card that asks which way you want to browse. The desktop sitemap is three columns of small links; the mobile directory is a phone frame with large tappable buttons. The page suggests the one that suits your screen width.

## Seen on
- [liedown1.neocities.org](https://liedown1.neocities.org/): two links at the top, a desktop sitemap and a separate mobile directory.

Ours is an original rebuild of the idea, with our own code and art. On the original the two are separate pages; here they are two panels so the demo fits one page.

## Anatomy
- `.ik-sitemap-or-mobile-directory` - root with tokens and `data-ik-breakpoint`
- `__top` (`__hello`, `__choice`, `__tab`, `__hint`) - greeting, the two choice links, advice line
- `__panel--desktop` with `__col` - the sitemap
- `__panel--mobile` with `__phone`, `__big` - the mobile directory

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-ink`, `--ik-line` | card colours |
| `--ik-accent`, `--ik-accent-text` | chosen tab |
| `--ik-col-bg`, `--ik-link` | columns and links |
| `--ik-phone`, `--ik-phone-screen` | phone frame |

Slots: greeting, labels, the links. Set `data-ik-breakpoint` (pixels) for where "small screen" begins. For real separate pages, give the two tabs real `href`s and drop the script.

## Behaviour
On load the script picks the panel that suits the window width and says so in the hint line; clicking a tab switches panel. Nothing is stored.

## Accessibility
`aria-current` marks the shown view. The hint is a polite status message. Touch targets in the mobile list are over 44px tall. Focus outlines are dashed and visible.

## Remix ideas
- A train-station board skin where each view is a platform number.
- Add a third "text only" link for slow connections.
- A kawaii version where the phone frame is a handheld game pet.
