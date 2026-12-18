# Blue musician site with splash and left nav
A calm all-blue musician site: an honest warning splash, a left menu with one-line descriptions, a latest release, chatbox and a release archive with mini players.

## What it is
A starter home page for a solo musician. It opens on the home view (set `data-ik-start="splash"` to open on the entrance page instead). The left menu gives every item an icon, a lower-case label and a one-line description. The music view lists releases under year headings, each with its own small player, so nothing autoplays and nothing is global.

## Seen on
[14-4ml.net](https://14-4ml.net/) - borrows its structure and mood: the plain splash that sets expectations, the left menu with described items, and a year-grouped release archive. This is an original rebuild with invented name, copy and art.

## Anatomy
- `.ik-blue-musician-splash-left-nav` - root and page shell
- `__splash` with `__banner`, `__logo`, `__notices`, `__enter` - the entrance page (`splash-enter-page`)
- `__topbar` with `__back` and `__crumbs` - a back link and arrow-led sub-nav (`breadcrumb-trail`)
- `__menu` with `__glyph` - ten items with icon, label and description (`sidebar-link-boxes`)
- `__welcome` and `__button` - blurb and the 88x31 link-back button (`buttons-88x31-set`)
- `__latest` with `__cover` and `__player` - the newest release (`now-playing-card`, `player-mini-bar`)
- `__chat` with `__messages` and `__chat-form` - the chatbox (`chatbox-shoutbox`)
- `__archive-title`, `__year`, `__release`, `__links` - the year-grouped archive (`album-shelf-flip`)
- `__footer` with `__follow` - a row of small icon links (`follow-feed-buttons`)
- A guestbook entry sits in the menu (`guestbook-classic`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panel colours |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-soft` | links, bars, menu background |
| `--ik-deep` | headings and the top bar |
| `--ik-border`, `--ik-visited` | rules and visited links |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-mono` | the three font stacks |

Slots: the notice list, menu labels and descriptions, release entries (`data-ik-kind` is `release`, `editorial` or `mix`; `data-ik-tune` picks a demo melody), and the follow icons.

## Behaviour
The script switches between splash, home and music views, filters the archive from the sub-nav, and runs the chatbox. Each player synthesises a short looping tune with WebAudio, only after its button is pressed; only one plays at a time and the sound stops when the tab is hidden. To use real files, replace each `[data-ik-player]` paragraph with `<audio controls src="track.mp3"></audio>`. Chat messages are kept in `localStorage` under `ik:blue-musician-splash-left-nav`; a real shoutbox would post to a server.

## Accessibility
Plain links, labelled form fields and buttons with text names. The current menu item and current filter carry `aria-current`. The only motion is a slow wave on the splash banner, which stops under reduced motion. Sound is opt-in.

## Remix ideas
- Green-on-black terminal palette for a chiptune artist, with the menu as a file listing.
- Warm paper tones and a serif for a poet who posts spoken recordings.
- Swap the archive for a gig diary with ticket stubs and a map of tour dates.
