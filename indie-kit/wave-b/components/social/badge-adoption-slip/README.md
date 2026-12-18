# Badge adoption slip
A tear-off paper slip offering an 88x31 site button with its link code, a copy button and a red ADOPTED stamp that thunks on.

## What it is
A "take my button" box dressed as an old adoption form: the site's own 88x31 button (drawn in CSS, with a little glowing lantern), three house rules for taking it, a read-only code box, a copy button and a tear-off stub. Copying the code stamps the slip ADOPTED and counts how many times it was taken from this computer.

## Seen on
- [spiritcellar.neocities.org](https://spiritcellar.neocities.org): a heading for the site's own badge with a note inviting visitors to take it and link back. Ours is an original rebuild of that idea, with our own art and words.

## Anatomy
- `.ik-badge-adoption-slip`: the paper slip (root).
- `__kicker`, `__title`: form number line and heading.
- `__body`: wraps `__figure` (the `__badge` link with its `__lamp` and `__badge-text`, plus `__caption`) and the `__terms` list.
- `__label`, `__code`: the labelled, read-only code box.
- `__actions`: `__copy` button and `__status` line.
- `__stamp`: the ADOPTED stamp; `__stub`: the dashed tear-off line.
- `.ik-badge-adoption-slip--taken`: added after a copy; plays the stamp.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | slip paper colour |
| `--ik-paper-edge` | dashed edges and rules |
| `--ik-ink` | main text colour |
| `--ik-accent` | copy button face |
| `--ik-accent-ink` | copy button text and code box background |
| `--ik-badge-bg` | button art background |
| `--ik-badge-ink` | button art lettering and lamp frame |
| `--ik-stamp` | ADOPTED stamp and focus ring colour |
| `--ik-shadow` | hard drop shadow and bevel dark edge |
| `--ik-font` | body font |
| `--ik-mono` | code, kicker and stub font |
| `--ik-speed` | stamp and button press speed |

Slots: kicker line, heading, button art text, caption, terms list, code snippet (point the `img src` at your own saved button), stub line, and the copied label in `data-ik-done-label`.

## Behaviour
Clicking the code box selects it. The copy button uses the clipboard API, falling back to selecting the text and the older copy command; if both fail, the status line asks for Ctrl+C. On success the status line counts adoptions (stored in `localStorage` under `ik:badge-adoption-slip:count`, inside try/catch), the button reads the copied label for two seconds, and the stamp thunks onto the slip. Reduced motion stops the lamp glow and shows the stamp at once.

## Accessibility
Real `<button>`, labelled `<textarea>` and a focusable badge link, each with a visible focus ring. Results are announced by a `role="status"` line; the stamp and the lamp art are hidden from screen readers. Text meets 4.5:1 on the paper and on the button.

## Remix ideas
- "Make it a library checkout card with a due-date stamp and a typewriter font."
- "Turn it into a pastel kawaii adoption certificate with a heart-shaped stamp."
- "Restyle it as a green-on-black terminal printout where the stamp reads COPIED OK."
