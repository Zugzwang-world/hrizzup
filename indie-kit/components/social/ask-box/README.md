# Anonymous question box
A lined-notebook page with a red post box: write a question, drop it in, see it join the answered list.

## What it is
The "ask me anything" form on a personal site, styled as a page torn from a school notebook with a margin line and binder holes. Past answers sit underneath in the owner's voice.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-ask-box` - root; `data-ik-max` sets the character limit
- `__slot` and `__slip` - the red box and the paper slip that drops into it
- `__title`, `__sub` - heading and blurb
- `__form` with `__label`, `__field` (textarea), `__count`, `__send`, `__note`
- `__answers` / `__qa` - each has `__q` and `__a`; unanswered ones get `__qa--wait`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper`, `--ik-line` | paper and ruled lines |
| `--ik-margin` | margin line and underline |
| `--ik-ink`, `--ik-pencil` | text and accent colours |
| `--ik-box`, `--ik-box-dark` | post box |
| `--ik-note-bg` | slip colour |
| `--ik-drop-time` | slip drop time |

Slots: title, blurb, placeholder, the answered questions.

## Behaviour
The counter shows characters left and turns bold red under 20. Submitting an empty box gives a nudge; otherwise the question appears at the top of the list as "waiting for Sunday...", the slip drops into the box and the latest five waiting questions are kept in `localStorage` under `ik:ask-box`. A real site would send it to your inbox. Reduced motion skips the drop.

## Accessibility
The textarea has a visible label; the note is a `role="status"` region; focus rings are thick and the count is text, not colour alone.

## Remix ideas
- A wooden suggestion box with a padlock for a pirate-themed page.
- A tiny chat-bubble version where answers appear as replies.
- Sticky-note questions pinned on a corkboard.
