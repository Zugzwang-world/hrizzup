# CRT café home page (two columns)
A cosy bilingual night-café home page under homemade scanlines: banner, mystery nav, notice, music, log, webmaster, calendar, poem and chat box.

## What it is
A complete starter home page for a quiet personal archive that pretends to be a little café down a side alley at night. Lamp-amber headings with Japanese and English labels sit on dark roast panels, a scanline-and-vignette CRT layer lies over everything (switchable), and the sections run in the order a visitor would wander: sign over the door, the alley, the doors you can and can't open, a notice, the in-store music, a welcome, the log, the owner, a calendar, a poem and a place to leave a note. Everything (the café "ほしあかり堂", ren the night baker, Kibo the teapot, the poem) is invented.

## Seen on
- [rottenware.neocities.org](https://rottenware.neocities.org): borrowed the structure and mood (a quiet bilingual café-themed archive with a CRT filter, mystery nav links, a notice, background music, an update log, a webmaster card, a calendar with a link-me button, a poem corner and a chat box). All text, art and code here are new.

## Anatomy
Root `.ik-crt-cafe-two-column` is the page shell; `--crt` turns the overlay on, `--playing` is set while music plays. Sections in order, with the kit pattern each one corresponds to:

1. `__header` (`__kana`, `__title`, `__sub`): bilingual title, pattern `decorated-unicode-headings`.
2. `__banner`: inline SVG alley with a lit café window, pattern `header-banner-image`.
3. `__nav` (`__nav-note`): link list with three ？？？ doors that answer with a message, pattern `hidden-secret-link`.
4. `__art`: two small framed SVG pictures with captions, pattern `photo-frames-set`.
5. `__notice`: intro notice with the scanlines toggle, pattern `notice-warning-boxes`.
6. `__radio` (`__track`, `__eq`): click-to-play synthesized music, pattern `bgm-toggle-corner`.
7. `__divider`: Unicode divider, pattern `divider-pixel-set`.
8. `__welcome` (`__sign`): welcome note with a sign-off, pattern `welcome-note`.
9. `__log`: scrolling star-bulleted update log, pattern `changelog-update-log`.
10. `__webmaster` (`__icons`, `__icon--cup`, `__icon--moth`, `__name`, `__tagline`, `__mini`): owner card with box-shadow pixel icons and an 88x31 button, pattern `profile-card-oldsocial`.
11. `__calendar` (`__cal-head`, `__month`, `__grid`, `__note`, `__linkme`, `__mascot`, `__status`): month calendar with 日月火水木金土 headers, marked days and a copyable link-me code, pattern `calendar-month`.
12. `__poem`: dated original poem, pattern `poem-lyrics-block`.
13. `__chat` (`__chat-body`, `__teapot`, `__form`, `__notes`): chat box with a mascot and local notes, pattern `chatbox-shoutbox`.
14. The CRT layer is the root's `::after`, pattern `scanlines-crt-overlay`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | page background behind the panels |
| `--ik-panel` | section panel background |
| `--ik-ink` | main text colour |
| `--ik-muted` | quiet text: subtitles, captions, taglines |
| `--ik-accent` | lamp colour: headings, buttons, stars |
| `--ik-accent-2` | second accent: links, dates, pressed buttons |
| `--ik-line` | borders and dotted rules |
| `--ik-font` | body and heading font stack |
| `--ik-font-mono` | labels, dates, nav and buttons |
| `--ik-gap` | space between sections |
| `--ik-scan` | scanline darkness |
| `--ik-speed` | base speed for steam, equaliser and teapot bob |

Slots: the header lines, banner art, nav links and the three mystery messages (in `script.js`), the two pictures and captions, notice text, track name, divider symbols, welcome text, log entries, webmaster icons, name line, tagline and mini button, marked calendar days (`data-ik-marked="5,12,19,26"` on the root), link-me code, the poem, and the chat mascot and starter notes. Add `data-ik-crt="off"` to the root to start with the scanlines off.

## Behaviour
- The scanlines button toggles the CRT layer and remembers the choice in `localStorage` (`ik:crt-cafe-two-column:crt`).
- The ？？？ links don't navigate; each click shows the next little "door is locked" message.
- The music button builds a soft triangle-wave tune with WebAudio only after a click, loops it with a timer, and pauses (suspending the audio) on the second click; the equaliser only moves while it plays.
- The calendar draws the current month locally, marks today and the listed days, and pages back and forward.
- "copy code" copies the link-me snippet, or selects it if the clipboard is unavailable.
- The chat box adds notes to the top of the list and keeps the last 20 in `localStorage` (`ik:crt-cafe-two-column:notes`); they stay in this browser only.
- Reduced motion stops the steam, the teapot bob and the equaliser; nothing flashes.

## Accessibility
Every control is a real button, link or labelled input with a visible amber focus ring. The nav note, month label and copy status are polite live regions; the scrolling log can take focus. Toggle buttons expose `aria-pressed`; weekday headers carry English `abbr` names and Japanese text is marked `lang="ja"`. Sound never starts by itself. Text meets 4.5:1 on the dark panels; the overlay ignores the pointer.

## Remix ideas
- "Make it a seaside tea hut at dawn: pale sand panels, sea-glass accents, gulls instead of the moth and a tide table instead of the calendar."
- "Turn it into a haunted bakery: deeper scanlines, candle flicker kept slow, a ghost loaf as the chat mascot and a recipe card in place of the poem."
- "Make it a daytime greenhouse café: cream and moss green, no CRT layer, pressed-flower dividers and a watering log as the update log."
