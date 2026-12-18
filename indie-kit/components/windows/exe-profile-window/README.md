# EXE profile window
A profile page framed as a PROFILE.EXE window with a menu bar that switches between bio, interests and specs on a green phosphor screen.

## What it is
An about-me box dressed as a tiny program. A grey bevelled frame holds a title bar with an icon and window buttons, a menu bar (Bio, Interests, Specs) and a user label, and a dark screen with a pixel portrait drawn in CSS. The interests are tick boxes that count what you share with the owner.

## Seen on
- [ginder.neocities.org](https://ginder.neocities.org/) - a profile panel framed as an .EXE window with a menu label, bio and interests. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-exe-profile-window` - root and tokens
- `__title`, `__icon`, `__name`, `__ctl` - title bar
- `__menu`, `__menuitem`, `__menulabel` - menu bar acting as tabs
- `__screen` and `__panel` - the dark screen and its three views
- `__portrait`, `__text`, `__h`, `__line`, `__cursor` - bio view
- `__interests`, `__specs` - the other views
- `__status` - status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | screen and chrome fonts |
| `--ik-frame`, `--ik-hi`, `--ik-lo`, `--ik-black` | window bevel |
| `--ik-title`, `--ik-title-ink` | title bar and active menu |
| `--ik-screen`, `--ik-glow`, `--ik-dim`, `--ik-pink` | the screen colours |

Slots: file name, user label, bio text, interests and spec rows.

## Behaviour
Menu clicks, arrow keys or Alt plus the underlined letter switch views. Ticking interests updates the "in common" count. Nothing is stored. Reduced motion stops the blinking cursor.

## Accessibility
The menu is a tablist with labelled panels. Checkboxes are native inputs restyled with visible focus. The cursor blinks slowly (under once a second) and stops with reduced motion.

## Remix ideas
- An amber monochrome monitor look.
- A pastel pink "diary.exe" with heart tick marks.
- Add a "Run" menu that plays a short synthesized greeting.
