# Moonlit hotel star-menu page
A single long dark page for a small "web hotel": moon header, guest-log blog, button wall, projects, status table, chat and a star menu.

## What it is
A starter home page in the mood of a night-shift inn. Everything flows down one centred column on a starry backdrop, with a radio bar fixed at the bottom. All names and copy are invented.

## Seen on
[dimden.neocities.org](https://dimden.neocities.org) - borrows the structure: lettering over moon art, about, ten dated posts, a wall of 88x31 buttons, projects with a row of smaller ones, a systems-status table, a chat box, a "Stars" menu and a bottom bar with a mute control. Original rebuild; no text or art from the site.

## Anatomy
1. `__skip` - "Skip to MENU" link (`skip-link-navigation`)
2. `__header` - moon art, lettering, sub line
3. `__about` - front desk text
4. `__blog` - ten dated posts (`blog-post-list`)
5. `__buttons` - 16 buttons (`button-wall-88x31`)
6. `__projects` - three featured and a row of chips (`project-showcase-list`)
7. `__status` - services table with Check again (`status-mood-widget`)
8. `__chat` - concierge chat (`chatbox-shoutbox`)
9. `__menu` - Stars navigation and cursor toggle (`sidebar-link-boxes`, `interactions-hide-cursor`)
10. `__ring` - previous / next inn (`webring-nav-bar`)
11. `__counter` - LED hit counter (`hit-counter-led`)
12. `__hotlink` - link-back prompt with button (`link-back-button-code`)
13. `__footer`, `__bar` - footer and fixed radio bar with mute (`bgm-toggle-corner`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | column and box backgrounds |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2` | gold and lilac accents |
| `--ik-border` | outlines |
| `--ik-ok` | OK status colour |
| `--ik-font-head`, `--ik-font-body`, `--ik-mono` | fonts |

Slots: the services in the status table, chat replies (`replies` array), ring names, track line text.

## Behaviour
The script counts visits (LED counter), keeps the last chat lines in `localStorage` (`ik:moonlit-hotel-star-menu`), answers chat with canned replies, simulates a status re-check, cycles the webring name and shows a "checking" music line before the track. The mute button is the only way sound starts; it plays a soft synthesised chord loop and turns itself off when the tab is hidden. The follower star hides on request, on touch and under reduced motion.

## Accessibility
Skip link, table headers with scope, labelled inputs, live regions for chat and status, visible focus rings, no sound without a click.

## Remix ideas
- A sunrise version: cream page, peach moon, same layout.
- Swap the hotel for a ship or a train carriage with matching copy.
- Turn the status table into a plant-watering log.
