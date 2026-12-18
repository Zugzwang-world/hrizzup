# Scene profile with pocket player
Old-social scene profile page: banner, icon nav, details table, top friends, pocket playlist player with a key strip, blinkies, blog list and a chat window.

## What it is
A loud, loving profile page in hot pink, black and neon green, laid out like the social profiles of the late 2000s. The playlist lives in an invented pocket player: a see-through grape-purple shell with leaf-cut corners, a mint LCD on the left and a strip of neon-green keys (MENU, previous, next, play) above a pink round select key on the right, with twenty invented tracks. All people and songs are invented ("Rosie Velvetine").

## Seen on
[combatbaby.neocities.org](https://combatbaby.neocities.org): borrows the structure and mood (centred profile with a banner and icon row, profile column, click-wheel playlist, blinkies, interests table, blog list, friends grid, chat widget). Original rebuild.

## Anatomy
1. `__banner` - logo and search
2. `__nav` - eight icon buttons (icon-button-nav)
3. `__profile` - name, portrait, quote, details table, action buttons (profile-card-oldsocial)
4. `__friends` - Top 8 grid (top-friends-grid)
5. `__clickwheel` - pocket player with 20 tracks and a key strip (`__wheel`, class name kept) (player-clickwheel)
6. `__blinkies` - blinkie rows and emoticon strip (blinkies-150x20-set)
7. `__interests` - General, Music, Movies, TV, Games (stats-table-retro)
8. `__blog` - four dated entries with flower bullets (blog-post-list)
9. `__im` - working fake chat (instant-messenger-window)
10. `__partners` - small table of partner sites (table-era-grid)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | pink and green accents |
| `--ik-border` | heavy outlines and shadow |
| `--ik-clickwheel` | player shell |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: `TITLES` and `LENGTHS` in script.js, all profile text.

## Behaviour
Press a track or a key to play. Each track has its own short synthesised tune made from its number; nothing starts before a press, and playback pauses when the tab is hidden. The chat answers with canned replies. Mood cell changes on click. Nothing is stored.

## Accessibility
Tables use `th scope="row"`. The player is a list of buttons plus a labelled key group; the current track is marked with `aria-current`. Chat log and toasts are polite live regions. Reduced motion stops the blinkie flashes.

## Remix ideas
- Soft-grunge: dark purple page, torn paper edges, handwriting headings.
- Cottage profile: cream and sage, pressed flowers as bullets, a cassette instead of the player.
- Pixel arcade profile: 8-bit avatars, scoreboard as the details table.
