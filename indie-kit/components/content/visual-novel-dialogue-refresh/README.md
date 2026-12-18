# Visual novel dialogue refresh
A game-style dialogue box where a drawn webmaster speaks typed lines with changing faces, a next button and a refresh for a new chat.

## What it is
A character who talks to your visitors. The room is a small painted scene, the webmaster is an inline SVG with three moods (happy, wow, sleepy) and the words appear letter by letter in a dialogue box with a name plate, like a visual novel. "Next" moves through the lines; "Refresh" swaps to a different conversation.

## Seen on
- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/): a dialogue box for an original character, with an avatar, lines of speech and a Refresh button.

Ours is an original rebuild of the idea, with our own character, room and lines.

## Anatomy
- `.ik-visual-novel-dialogue-refresh` - root and tokens
- `__scene`, `__window`, `__sun`, `__shelf`, `__plant` - the room, drawn in CSS
- `__avatar` - the SVG character; `data-ik-mood` picks the face (`__eyes--*`, `__mouth--*`)
- `__box`, `__name`, `__line`, `__count` - the dialogue box
- `__next`, `__refresh` - the buttons
- `__data` - a JSON script holding the conversations

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-sky-top`, `--ik-sky-bottom` | the window sky |
| `--ik-wall`, `--ik-floor` | the room |
| `--ik-box`, `--ik-box-line`, `--ik-text` | dialogue box |
| `--ik-name-bg`, `--ik-accent` | name plate, button, counter |

Slots: the name text, the JSON conversations (each a list of `[mood, line]`), `data-ik-speed` (milliseconds per letter) and the avatar SVG. New moods need an eyes group and a mouth group with the same suffix.

## Behaviour
Letters type in at the chosen speed. Pressing next while a line is typing completes it; pressing it again moves on; after the last line the button says "again" and loops. Refresh picks a different conversation at random and starts it. Nothing is stored. Reduced motion shows each line whole and stops the avatar bobbing; hiding the tab completes the line and stops the timer.

## Accessibility
Real buttons with visible focus; the line text sits in a polite live region and is plain text, readable at any speed; faces are decorative and hidden; contrast is cream on dark plum.

## Remix ideas
- A pixel-art sprite in a dark RPG dungeon with a stone-textured dialogue box.
- A talking pet in a pastel sticker frame with rounded speech bubbles.
- A retro computer helper in a window frame that answers FAQs instead of chatting.
