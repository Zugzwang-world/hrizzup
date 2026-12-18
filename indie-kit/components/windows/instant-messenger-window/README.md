# Instant messenger window
A buddy list and chat window pair: pick a buddy, type a message, and get a typed-out canned reply.

## What it is
Two sunny, rounded windows side by side. The buddy list has collapsible groups, online, away and offline dots, a status drop-down and unread badges. The chat window keeps a transcript per buddy, shows "is typing..." and answers with an invented reply. All buddies are made up.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Decorative AIM-style chat widget image at the footer.

## Anatomy
- `.ik-instant-messenger-window` - root and tokens
- `__list` - buddy list window: `__me`, `__status`, `__groups`, `__group-btn`, `__buddy`, `__dot`, `__unread`
- `__chat` - chat window: `__with` (title), `__log`, `__line`, `__typing`, `__form`, `__input`, `__send`
- `__win`, `__bar` - the shared window and title bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-bar-a`, `--ik-bar-b`, `--ik-bar-text` | title bars |
| `--ik-face`, `--ik-edge` | window face and outline |
| `--ik-me-color`, `--ik-you-color` | speaker name colours |
| `--ik-online`, `--ik-away` | status dots |
| `--ik-paper` | list and transcript background |

Slots: the `BUDDIES` array at the top of `script.js` (name, group, state, canned lines, optional away message) and `data-ik-me` for your own screen name.

## Behaviour
Choosing a buddy opens their conversation; sending adds your line, then after a short pause shows "is typing..." and a random canned reply. Replies from a buddy you are not looking at add an unread badge. Messages to offline buddies are not delivered. Nothing is stored or sent anywhere. Nothing animates.

## Accessibility
Real buttons and form fields, a labelled message box, a polite live log, Enter to send and Shift+Enter for a new line, and visible focus outlines.

## Remix ideas
- A pastel kawaii messenger with sticker replies and heart status icons.
- A green terminal chat with timestamps and a blinking prompt.
- A "talk to the site owner" widget whose replies are written by you in advance.
