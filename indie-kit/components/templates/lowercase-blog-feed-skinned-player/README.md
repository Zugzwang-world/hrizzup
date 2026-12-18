# Lowercase blog feed with player
A casual lowercase personal blog with rotating header lines, a long dated feed and a compact skinned player.

## What it is
A single-column personal blog template: a title with a line that rotates, a row of text links, a friendly intro with contact links, sixteen short dated posts (some with italic edit notes) and a small gunmetal music player with a 13-track playlist near the bottom.

## Seen on
[midifreak.online](https://midifreak.online): borrows the single column, the rotating header lines, the text nav row, the intro with links and a guestbook invitation, the stack of dated lowercase posts with edit notes and the compact skinned player near the bottom. All content, code and art here are original.

## Anatomy
1. `__header` - title and `__rotor` rotating line (`rotating-header-lines`)
2. `__nav` - text link row (`navbar-button-row`)
3. `__intro` - blurb and `__contact` links (`contact-links-card`)
4. `__feed` - `__posts` with `__post`, `__post-title` and `__edit` notes (`blog-post-list`)
5. `__player` - `__display`, `__buttons`, `__playlist` (`player-skinned-compact`)
6. `__footer` - last touched line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-ink` | page, panel and text colours |
| `--ik-accent`, `--ik-border` | links and rules |
| `--ik-lcd`, `--ik-lcd-bg` | player display colours |
| `--ik-heading-font`, `--ik-font` | font stacks |

Slots: header lines (`LINES` in script.js), nav, intro, posts, playlist (`TRACKS`: title, tempo, root note, scale, seed, waveform).

## Behaviour
The header line changes every 5 seconds (or on the arrow button). The player makes up 13 short tunes with WebAudio, only after Play is pressed: play, pause, stop, previous, next, volume, click-to-play playlist, auto-advance, elapsed time and a tiny bar display. To use real files, replace the scheduler with an `<audio>` element and point each playlist button at a file. Nothing is stored. Reduced motion stops line rotation, the title scroll and the bars.

## Accessibility
All player controls are labelled buttons; the playlist marks the current track; the volume is a native range; no audio starts on load; focus rings are visible.

## Remix ideas
- Pastel skin for the player and a rounded handwriting font for a cosy diary.
- Turn the post feed into release notes for a game.
- Move the player to a sticky bar at the bottom of the screen.
