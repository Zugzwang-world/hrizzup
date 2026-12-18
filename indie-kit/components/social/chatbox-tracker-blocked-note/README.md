# Chatbox with tracker-blocked note
A lined-paper shoutbox that works locally and carries an apologetic note for browsers whose tracking protection hides it.

## What it is
A small chat box with a name field, a message field and a log. Under it sits the polite little disclaimer many hand-made sites add: if the box looks blank, your tracker blocker probably ate it, sorry. A toggle lets visitors preview the apology state.

## Seen on
Observed on [14-4ml.net](https://14-4ml.net/home.html): a chatbox section with an apologetic note that it may not show in browsers with tracking disabled. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-chatbox-tracker-blocked-note` - root and tokens
- `__bar`, `__title`, `__lamp` - title strip with a blinking "online" lamp
- `__body`, `__log`, `__msg` - the lined log and its messages (`__time`, `__who`)
- `__sorry` - the apology overlay shown in the blocked state
- `__form`, `__field`, `__send` - name, message and send button
- `__note`, `__toggle` - the footer disclaimer and the preview switch

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | headings and chat text fonts |
| `--ik-paper`, `--ik-ink` | page colour and text |
| `--ik-bar`, `--ik-bar-text` | title strip |
| `--ik-accent` | names and send button |
| `--ik-line` | ruled lines |
| `--ik-frame` | borders and hard shadow |
| `--ik-warn-bg`, `--ik-warn-ink` | the apology overlay |
| `--ik-log-height` | height of the message area |

Slots: title, the apology text, the footer note, seed messages, `data-ik-max` (messages kept).

## Behaviour
Messages are saved in `localStorage` under `ik:chatbox-tracker-blocked-note` (last `data-ik-max`). Nothing is sent anywhere; swap the submit handler for a real host. The toggle shows or hides the apology overlay. Reduced motion stops the lamp pulse.

## Accessibility
Real form controls with visible labels and focus rings; the log is a polite live region; the toggle uses `aria-pressed`.

## Remix ideas
- A green-phosphor terminal skin with `<nick>` prefixes.
- Pastel speech bubbles with avatars for a kawaii crew.
- A dark spooky "seance" box where messages fade in.
