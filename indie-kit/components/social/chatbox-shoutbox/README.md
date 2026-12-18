# Shoutbox
A tiny green-screen chat log with a nickname field and a resident bot, saved in your browser.

## What it is
The little "leave a shout" box found in sidebars: a scrolling log of short messages, a nickname and a message field. This one looks like a chat terminal and has a gull-shaped bot that sometimes answers.

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - Chatbox section with an apologetic note that it may not show in browsers with tracking disabled.
- [avenue.neocities.org](https://avenue.neocities.org/) - Comment? section with an external chatbox.
- [kelprot.neocities.org](https://kelprot.neocities.org/home.html) - Chatbox panel next to a visitors counter label.
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/) - External chat box embedded in a chat section.
- [nyaa.neocities.org](https://nyaa.neocities.org/) - Comment box embedded from a chatbox service at page bottom.
- [stupied.neocities.org](https://stupied.neocities.org/) - Chatbox section.

## Anatomy
- `.ik-chatbox-shoutbox` - root
- `__bar` (`__lamp`, `__title`, `__topic`) - the header strip
- `__log` and `__line` (`__time`, `__nick`) - the messages
- `__form` with `__nickinput`, `__msg`, `__btn` - the sender

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-bg`, `--ik-text`, `--ik-dim` | screen and text colours |
| `--ik-bar`, `--ik-line` | header, form and borders |
| `--ik-nick-1` to `--ik-nick-4` | nickname colours (picked per name) |
| `--ik-height` | log height |

Slots: channel name, topic, seed lines, `data-ik-max` (lines kept).

## Behaviour
Sending appends a line (plain text only), scrolls to the bottom, and saves nickname and lines under `ik:chatbox-shoutbox` in `localStorage`. Half the time the bot replies after a short pause. A real site would post to a server and poll. Reduced motion stops the lamp blinking.

## Accessibility
`role="log"` with polite announcements, a focusable scrolling area, labelled inputs, visible focus outlines. Colours are bright on near-black.

## Remix ideas
- A bubblegum messenger-window look with a buddy list.
- A pixel-font tavern notice board with parchment lines.
- Black-and-amber monochrome monitor with a blinking block cursor.
