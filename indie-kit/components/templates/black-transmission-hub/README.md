# Black transmission hub
A moody black-and-phosphor hub page for a game and soundtrack project, with news written as incoming transmissions.

## What it is
A starter home page: a boot line, a huge underscored heading, a bracketed row of eleven outside profiles, a secret creature button that changes the whole palette, four transmission-style news posts with drawn pictures, patch notes, a support section and a footer. All names and text are invented.

## Seen on
[corru.works](https://corru.works) - borrows the structure and mood: giant shouty heading with underscores, a row of social links, a clickable animated critter, `::TRANSMISSION::` news blocks, patch-note links and a supporters link. Original rebuild; nothing is copied from the site.

## Anatomy
1. `__header` - boot line and title (`decorated-unicode-headings`)
2. `__socials` - eleven profile links (`contact-links-card`)
3. `__critter` - secret creature button, toggles critter mode (`hidden-secret-link`)
4. `__news` - four transmissions with art and dates (`transmission-news-entry`)
5. `__patch` - dated patch-note links (`changelog-update-log`)
6. `__support` - support text, lamp-fund meter (`tip-jar-support`)
7. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card backgrounds |
| `--ik-text`, `--ik-dim` | main and secondary text |
| `--ik-accent`, `--ik-accent-2` | phosphor teal and alarm pink |
| `--ik-border` | rules and outlines |
| `--ik-font-head`, `--ik-font-body` | fonts |

Critter mode is one `.ik-black-transmission-hub[data-mode="critter"]` rule that only overrides tokens. Swap headings for your own, keeping the underscores for style.

## Behaviour
The script types the boot line, scrambles and decodes the first transmission (button to replay), flips the page between signal and critter modes (remembered in `localStorage`, key `ik:black-transmission-hub`) and counts footer uptime. Reduced motion shows the boot line and text at once and removes the glitch and twitch. Timers pause when the tab hides.

## Accessibility
All text is present for assistive tech from the start, controls are real buttons and links, and every picture has a label. Contrast is high on black in both modes.

## Remix ideas
- A paper-and-ink "field notes" version with the same transmissions.
- An amber monochrome terminal skin for a text adventure.
- Turn the transmissions into a podcast episode list with play buttons.
