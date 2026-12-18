# Notice and warning boxes
Four callout boxes in a system-dialog style: info, hazard-striped warning, foldaway content note and stop notice, each collapsible.

## What it is
A family of callouts for the things you want visitors to see first: general info, safety warnings, content notes that hide the detail until asked, and hard "please don't" rules.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [eggramen.neocities.org](https://eggramen.neocities.org/) - Beware of lingering construction sign with handwritten marker note.
- [ne0nbandit.art](https://ne0nbandit.art/) - Warning box with heading and bulleted list of site features: chromatic aberration, autoplay music, decorative gifs, hidden achievements.
- [aacil.neocities.org](https://aacil.neocities.org/) - Warning pages before sensitive topics.
- [bisha.neocities.org](https://bisha.neocities.org/) - Tiny note recommending desktop and mobile browsers.
- [blamensir.neocities.org](https://blamensir.neocities.org/) - Notes on screen size, aligning the window to a dotted border frame, and autoplay sound.
- [bluemoonfalls.com](https://bluemoonfalls.com/) - Notices: JavaScript-needed note, hard-refresh tip, and a lost-media call for help.

## Anatomy
- `.ik-notice-warning-boxes` plus a variant (`--info` is the default look, `--warning`, `--content`, `--stop`)
- `__icon` - the round glyph
- `__body` holding `__title`, `__text` and optionally `__more` (a details element)
- `__close` - the hide button
- `--hidden` - added by script when collapsed

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-bg`, `--ik-text` | box colours |
| `--ik-border` | frame and shadow |
| `--ik-icon-bg`, `--ik-icon-text` | icon disc |
| `--ik-stripe-a`, `--ik-stripe-b` | hazard stripes |
| `--ik-speed` | a hook for your own transitions |

Slots: titles, messages, glyphs.

## Behaviour
The close button folds a box down to one thin line ("Hidden: ...") and the same button, now labelled "show", brings it back. Nothing is stored.

## Accessibility
`role="note"`, labelled buttons, native details for content notes, no colour-only meaning (each box carries a title and an icon).

## Remix ideas
- Pastel kawaii speech bubbles with a mascot face.
- Terminal-style `[WARN]` and `[INFO]` log lines.
- Handwritten sticky warnings with tape and a red pen underline.
