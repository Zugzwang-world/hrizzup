# Shoutbox
A green-screen chat log with a who's-here list, smiley buttons, a nickname field and a resident bot, saved in your browser.

## What it is
The little "leave a shout" box found in sidebars: a scrolling log of short messages, a nickname and a message field. This one looks like a late-night chat terminal: a who's-here list beside the log, a row of text-smiley buttons, and a gull-shaped bot that sometimes answers.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - Chatbox section with an apologetic note that it may not show in browsers with tracking disabled.
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/) - Chatbox offered as an outbound text link rather than embedded.
- [avenue.neocities.org](https://avenue.neocities.org/) - Comment? section with an external chatbox.
- [devhank.neocities.org](https://devhank.neocities.org/) - Cbox chatbox in place of a guestbook.
- [dimden.neocities.org](https://dimden.neocities.org/) - Chat widget titled in Japanese hotel wording with Send button, script-driven.
- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org/) - Embedded chat iframe.

## Anatomy
- `.ik-chatbox-shoutbox` - root
- `__bar` (`__lamp`, `__title`, `__topic`) - the header strip
- `__body` - holds the log and the side list
- `__log` and `__line` (`__time`, `__nick`; `__line--sys` for join notices) - the messages
- `__who` (`__whohead`, `__people`, `__dot`, `__dot--away`) - who's here
- `__form` with `__smilies` (`__smiley` buttons), `__row` (`__nickinput`, `__msg`, `__btn`) and `__note` - the sender

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font stack and base size |
| `--ik-bg`, `--ik-text`, `--ik-dim` | screen and text colours |
| `--ik-bar`, `--ik-line` | header, side list, form and borders |
| `--ik-lamp` | status lamp and online dots |
| `--ik-nick-1` to `--ik-nick-4` | nickname colours (picked per name) |
| `--ik-height` | log height |

Slots: channel name, topic, seed lines, the who's-here names, smiley faces (`data-ik-insert` on each button), `data-ik-max` (lines kept).

## Behaviour
Smiley buttons insert their face at the caret. Sending appends a line (plain text only), scrolls to the bottom, and saves nickname and lines under `ik:chatbox-shoutbox` in `localStorage`. Half the time the bot replies after a short pause. A real site would post to a server and poll. Reduced motion stops the lamp blinking. Below 480px the who's-here list moves under the log.

## Accessibility
`role="log"` with polite announcements, a focusable scrolling area, labelled inputs, visible focus outlines. Colours are bright on near-black.

## Remix ideas
- A bubblegum messenger-window look with a buddy list.
- A pixel-font tavern notice board with parchment lines.
- Black-and-amber monochrome monitor with a blinking block cursor.
