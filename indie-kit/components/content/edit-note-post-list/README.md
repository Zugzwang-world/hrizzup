# Post list with edit notes
Dated posts with short lowercase headlines and yellow edit notes appended underneath.

## What it is
A tiny blog index in the spirit of a personal hand-kept journal: date in the margin, a lowercase headline, a few lines of text and, where the author changed their mind, a dated edit note stuck on afterwards. A switch hides all edit notes, and each post has a button to append a new one.

## Seen on
- [midifreak.online](https://midifreak.online/): a plain list of dated entries with short lowercase headlines and edit notes added after the fact.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-edit-note-post-list` - root card and token holder
- `__head`, `__title`, `__toggle` - heading block and the show-edits checkbox
- `__list` / `__post` - the ordered list and one entry (date column plus body)
- `__date`, `__headline`, `__text` - the entry's parts
- `__edit`, `__edit-date` - an appended edit note
- `__add`, `__form`, `__input`, `__save` - the add-an-edit control
- `--hide-edits` - modifier set when the switch is off

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and title fonts |
| `--ik-paper`, `--ik-ink`, `--ik-dim`, `--ik-rule` | paper, text, quiet text, dividers |
| `--ik-accent` | links and buttons |
| `--ik-edit-bg`, `--ik-edit-ink` | the edit note look |
| `--ik-pad` | card padding |

Slots: blog title, subtitle, each post's date, headline and text, and any edit notes written into the HTML.

## Behaviour
The checkbox toggles `--hide-edits` on the root. The add button opens a one-line form; submitting appends a note stamped with today's date. Notes you add are kept in `localStorage` under `ik:edit-note-post-list`, by post position. Reduced motion removes the pop-in.

## Accessibility
Semantic list and `time` elements; every control is a real button, input or link with a visible focus ring; the new-note field has a label and Escape cancels. Contrast is high on the cream paper.

## Remix ideas
- A green-screen terminal skin where edits appear as `[edited]` tags in amber.
- A pastel scrapbook with washi-tape dates and handwritten edit notes.
- A newspaper "corrections" column with serif type and small caps.
