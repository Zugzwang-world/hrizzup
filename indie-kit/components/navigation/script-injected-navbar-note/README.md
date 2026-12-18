# Script-injected navbar note
A navbar built by script, with a rule-separated small-print note and a status line that explain what you see if JavaScript is off.

## What it is
Some small sites build their navigation with a script so one file can change every page. The cost is that visitors without scripts get no nav. This piece is the honest version: the nav is injected on load, and a note between two rules says what is going on and points to a plain list of pages. A demo button pretends scripts are off so you can see both states.

## Seen on
- [freckleskies.neocities.org](https://freckleskies.neocities.org/home): a rule-separated note saying navigation bars may be missing without JavaScript, since nav is injected by script.

Ours is an original rebuild of the idea, with our own newspaper, links and copy.

## Anatomy
- `.ik-script-injected-navbar-note` - root, carries `data-ik-links` and `data-ik-current`
- `__masthead`, `__kicker`, `__title` - the paper's head
- `__nav` - starts with a `__missing` placeholder; the script replaces it with `__list`
- `__article` - sample page content
- `__rule` and `__rule--double` - the horizontal rules around the note
- `__note`, `__status` - the small print and the live status
- `__toggle` - demo-only button (remove it in real use)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and masthead fonts |
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-accent` | current link and warning colour |
| `--ik-rule` | rule colour |
| `--ik-note-bg` | note background |
| `--ik-nav-bg`, `--ik-nav-text` | the bar |

Slots: `data-ik-links` as `label|href;label|href`, `data-ik-current` (index), the note wording and the plain-list link.

## Behaviour
On load the script builds the link list from `data-ik-links` and sets the status line. The demo button swaps between the injected nav and the empty placeholder, nudging the note once. Clicking a link only moves the current marker. Nothing is stored. Reduced motion removes the nudge.

## Accessibility
The nav is a labelled landmark; the current link has `aria-current="page"`; the status is a polite live region; the placeholder and the note are plain text, so they read well without styles.

## Remix ideas
- Make the note a boxed "construction" warning with a yellow and black hazard border.
- Move the nav to a vertical sidebar and keep the same small print under it.
- A terminal version where the missing nav prints as `ERR: nav.js not loaded`.
