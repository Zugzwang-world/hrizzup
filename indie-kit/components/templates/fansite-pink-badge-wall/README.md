# Fansite pink badge wall
A cosy, sparkly fansite home page with a left icon menu and a stack of widget boxes.

## What it is
A starter for a fan or hobby site: a season-skin switch (candy, winter, spring), grouped navigation with tiny bobbing icons, a "currently" box with a credited picture, fun facts with a mood widget, a wall of 40 fanlisting badges and clique links, three webrings with prev/random/next, a chatbox, a poll, an FAQ and a footer of made-with badges.

## Seen on
[vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org) - borrows the left-nav plus box-stack layout, the badge wall and the seasonal re-skin idea. All names, art and code are original.

## Anatomy
1. `__header` + `__season` - title and skin switch
2. `__nav` - grouped icon links (`sidebar-link-boxes`)
3. `__currently` - what I'm into (`currently-widget`)
4. `__div` - petal and snowflake strips (`divider-pixel-set`)
5. `__facts` + `__mood` - fun facts and mood (`status-mood-widget`)
6. `__fanlist` - badge wall and cliques (`cliques-fanlistings`)
7. `__rings` - webrings (`webring-nav-bar`)
8. `__chat` - chatbox (`chatbox-shoutbox`)
9. `__poll` - poll (`poll-vote-widget`)
10. `__faq` - questions (`faq-block`)
11. `__footer` - made-with badges (`site-badges-made-with`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | main and second accent |
| `--ik-border`, `--ik-heading-bg` | outlines and heading tint |
| `--ik-header` | header gradient |
| `--ik-font-head`, `--ik-font-body` | fonts |

A season is just a block of token values on `[data-ik-season="..."]`; add your own. Slots: the FANS, RINGS and MOODS lists in `script.js`.

## Behaviour
Season buttons swap the token set and remember it in `localStorage` (`ik:fansite-pink-badge-wall:season`). The badge wall is built from the FANS list. Webring buttons only report where they would go. Chat messages stay on the page. Poll votes are remembered on this device. Reduced motion stops the icon bobbing.

## Accessibility
Native controls with labels; `aria-pressed` on the skin buttons; live regions for the mood, ring output, chat and poll; FAQ is native `details`.

## Remix ideas
- Halloween skin: orange and black with bats for dividers.
- A band fanlisting site where each badge is an album.
- A calm "monochrome ink" skin with only two token values changed.
