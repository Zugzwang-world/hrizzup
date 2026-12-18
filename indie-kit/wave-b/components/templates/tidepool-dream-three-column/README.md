# Tidepool dream home page (three columns)
A sleepy underwater personal home page: banner, nav, profile sidebar, neighbour call, update log, diary, art, music player, microblog and chatbox.

## What it is
A complete starter home page for a brand-new personal site that is being built in public. The middle column greets visitors with an open call for neighbour sites, then a scrolling update log that doubles as a tour of everything on the page. Two side columns carry the small widgets: profile, status, counter and button on the left; music, microblog and chatbox on the right. Everything (the site "The Lantern Reef", its owner Pim, the lantern-fish mascot and the songs) is invented.

## Seen on
- [sunfishdreamworld.neocities.org](https://sunfishdreamworld.neocities.org): borrowed the build-in-public structure (a welcome note asking for neighbours, then a dated update log) and the mix of diary, about, creations, temporary button, microblog, chatbox, music player, counter and status widget. Only the page text was readable, so the colours, columns and art here are our own.

## Anatomy
Sections in order, each with the kit pattern it stands for:
- `.ik-tidepool-dream-three-column` - the page shell and its tokens; `data-ik-start` sets the counter's base number
- `__header` (with `__bubbles`, `__mascot`, `__kicker`, `__title`, `__tagline`) - banner heading
- `__nav` - navbar-button-row
- `__cols` - the three-column grid: `__side`, `__main`, `__side`
- `__about` (with `__avatar`) - about-me-card
- `__status` (with `__mood`) - status-mood-widget
- `__counter` (with `__digits`) - hit-counter-odometer
- `__button` (with `__badge`, `__code`) - link-back-button-code
- `__intro` (with `__neighbours`) - neighbours-affiliates-list
- `__updates` (with `__log`) - changelog-update-log
- `__diary` - diary-entry
- `__creations` (with `__gallery`, `__art--jelly`, `__art--crab`, `__art--moon`) - art-gallery-wall
- `__player` (with `__track`, `__bar`, `__controls`, `__songs`) - player-playlist
- `__microblog` (with `__posts`) - microblog-feed
- `__chatbox` (with `__chat`, `__form`) - chatbox-shoutbox
- `__footer` - footer-link-bar
- shared parts: `__box` (every panel), `__btn` (every button), `__small` (small print)

## Customise
| Token | Controls |
|---|---|
| `--ik-deep` | page and inset background |
| `--ik-panel` | box background |
| `--ik-edge` | borders and box shadows |
| `--ik-ink` | main text colour |
| `--ik-muted` | small print colour |
| `--ik-accent` | links, buttons and counter digits |
| `--ik-hot` | headings, dates and highlights |
| `--ik-lilac` | kicker, avatar and art accents |
| `--ik-font-body`, `--ik-font-head`, `--ik-font-mono` | the three font stacks |
| `--ik-gap` | space between columns and boxes |
| `--ik-speed` | bubble and mascot loop speed |

Slots: header title, kicker and tagline; nav links; about me; status; visitor counter; site button and link-back code; neighbours call; update log; latest diary page; creations gallery; music player songs (the `SONGS` list in script.js); microblog posts; chatbox; footer. Every section is a self-contained `__box`, so any one can be removed or moved to another column.

## Behaviour
- Counter: adds one per visit to `data-ik-start` and remembers the count in `localStorage` under `ik:tidepool-dream-three-column:visits`. A real site would ask a counter service instead.
- Button: "copy code" selects the snippet and copies it to the clipboard when allowed.
- Microblog: "older bubbles" reveals the hidden older posts.
- Chatbox: new lines appear at once and the last 20 are kept on this device under `ik:tidepool-dream-three-column:chat`. Swap the form handler for a real chat service on a live site.
- Player: three short tunes synthesized with WebAudio; nothing sounds until play is pressed; previous and next move through the list; the bar shows progress.
- Reduced motion: the bubbles and the mascot stop, and the progress bar fills at once instead of moving.

## Accessibility
Landmarks for nav, sidebars and footer; every control is a real button, link or labelled input with a dashed focus ring; the player's title, the counter and the chat announce changes politely; decorative art is `aria-hidden`. Text colours sit at well over 4.5:1 on the dark panels, and nothing flashes.

## Remix ideas
- Turn it into a pastel cotton-candy sky: swap the deep blues for lilac and cream, the mascot for a cloud, and the bubbles for drifting stars.
- A gothic tide-pool: black panels, crimson headings, a moon-eyed anglerfish mascot and a candlelit player.
- Make it a sunny beach-hut page with sand-coloured boxes, striped awning nav tabs and a shell-shaped counter.
