# Soft clubhouse (described links and button grid)
A friendly hub page whose nav links each carry a short description, with a button wall and a link-me box.

## What it is
A starter home page for a cosy personal site: one soft column, a logo, a welcome note, a described link list, buttons and a sign-off.

## Seen on
[chicagosoftcore.net](https://chicagosoftcore.net): borrows the stacked structure and soft mood. Name, copy and art here are original.

## Anatomy
- `__logo` - drawn logo and title
- `__welcome` - welcome note
- `__nav` - ten `>>` links with descriptions (`link-directory-categorized`)
- `__divider` - dotted divider (`divider-pixel-set`)
- `__linkme` - the site's button, a mirror button and copyable code (`link-back-button-code`)
- `__buttons` - sixty-button COOL SITES wall (`button-wall-88x31`), built by the script
- `__guest` - guestbook link (`guestbook-classic`)
- `__footer` - mascot and sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-border` | text, links, outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-dot` | divider dots |

Slots: the NAMES list in script.js, the link text, the code in the textarea.

## Behaviour
The script builds the button wall and makes the copy button select and copy the code. Nothing is stored. Reduced motion stops the logo wobble and hover tilt.

## Accessibility
Labelled textarea, real links and buttons, live copy message; text keeps 4.5:1 contrast.

## Remix ideas
- Mint and charcoal "terminal club" colours with a monospace font.
- Turn the wall into a webring of one hundred stamps.
- Make the nav two columns on wide screens.
