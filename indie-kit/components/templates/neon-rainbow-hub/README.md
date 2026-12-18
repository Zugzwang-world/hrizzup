# Neon rainbow clubhouse hub
An exuberant neon-rainbow indie hub: splash enter button with star frames, blinkies, view counter, nested drawers of links and a clique graveyard.

## What it is
A maximalist home page for an indie-web clubhouse. A splash screen greets visitors with a glowing rainbow enter button framed by stars, a mascot with gossip, a view counter, mood badges and a dozen blinkies. Below it, a big index of nested link drawers, rainbow heart dividers, a list of cliques and fanlistings (defunct ones struck through and kept) and a wall of buttons. Demo: the invented Gumdrop Galaxy Clubhouse.

## Seen on
- [keysklubhouse.com](https://keysklubhouse.com): borrows the entrance-then-index structure, the star-framed enter button, blinkie rows, nested directories and the struck-through graveyard list. This is an original rebuild; names, art and text are new.

## Anatomy
Sections in page order, with the kit pattern each corresponds to:
- `.ik-neon-rainbow-hub__splash` - the entrance (`splash-enter-page`) with `__enter` (button plus `__star` frames), `__character` (mascot), `__stats` (`hit-counter-led`, `status-mood-widget`) and `__blinkies` (`blinkies-150x20-set`)
- `.ik-neon-rainbow-hub__divider` - rainbow heart rows, used twice (`divider-animated`)
- `.ik-neon-rainbow-hub__index` - header and two `__menu` columns of drawers (`site-directory-details`), with inline `__new` tags (`new-updated-badge-inline`)
- `.ik-neon-rainbow-hub__cliques` - clique and fanlisting list with a filter (`cliques-fanlistings`)
- `.ik-neon-rainbow-hub__footer` - button wall and credit line

## Customise
| Token | Controls |
|---|---|
| `--ik-purple`, `--ik-gold` | the two signature neon colours |
| `--ik-bg`, `--ik-panel` | page and panel backgrounds |
| `--ik-ink` | text colour |
| `--ik-cyan`, `--ik-pink`, `--ik-green` | links, strike-throughs and counters |
| `--ik-font`, `--ik-heading-font` | font stacks |
| `--ik-spin` | star twirl timing (a quarter of it, 8s to 20s) |

Slots: `data-ik-views` (starting views) and `data-ik-lines` (mascot lines split by `|`) on the root; blinky text lives in each `__blinky` `<i>`; defunct cliques are `<s>` items with `data-ik-state="dead"`.

## Behaviour
The script adds your own visit to the view counter (`localStorage` key `ik:neon-rainbow-hub:visits`), glides to the index from the enter button, picks a random mascot line, remembers the mood (`ik:neon-rainbow-hub:mood`), toggles the trade status, opens or closes every drawer and filters the clique list. Everything decorative is CSS and stops under reduced motion.

## Accessibility
Drawers are native `details`; the enter button is a real link to the index and moves focus there; filters and the trade switch use `aria-pressed`; the counter has a plain label; blinking tags stay under 1.5 flashes a second and are tiny.

## Remix ideas
- A dark-mode "arcade clubhouse" with scanlines and a coin-slot enter button.
- A pastel sticker-book hub with pressed-flower dividers and a washi-tape index.
- A sci-fi fan collective: starfield, mission-patch buttons and a "decommissioned" graveyard.
