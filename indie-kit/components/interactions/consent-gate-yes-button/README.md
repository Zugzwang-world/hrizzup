# Consent gate with one YES
An entrance where the only way in is a single big YES button, asking consent in a few gentle steps before opening the menu.

## What it is
A splash page with no menu and no skip link, just a question and a big YES. Each YES brings a funnier, softer follow-up question. After the last one the doorway opens onto the real navigation, with a small "Withdraw consent" link to shut it again.

## Seen on
- [sicksadlibrary.neocities.org](https://sicksadlibrary.neocities.org/): a single YES button as the only navigation, framing entry as consent. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-consent-gate-yes-button` - root card
- `__kicker`, `__title` - small label and heading
- `__card`, `__question`, `__fine` - the question and its small print
- `__yes` - the one button
- `__steps` - progress dots (built by the script)
- `__inside`, `__thanks` - the revealed navigation; `__withdraw` takes it back

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-wine`, `--ik-wine-dark` | button face and edge, heading |
| `--ik-gold` | rules, focus ring, link underline |
| `--ik-muted` | small print |
| `--ik-press-time` | press animation speed |

Slots: the questions live in the `ASKS` list at the top of `script.js` (question, small print); the links inside the `nav`.

## Behaviour
Every YES advances one question; the last one stores `yes` in `localStorage` under `ik:consent-gate-yes-button` and opens the menu. On the next visit the menu is already open. "Withdraw consent" clears the store and shows the first question again. With reduced motion the reveal is instant.

## Accessibility
One real button, visible gold focus ring, focus kept on the button through the questions and moved to the first link at the end. Questions are announced politely. Dark text on cream, white on wine.

## Remix ideas
- A lighthouse-keeper version: brass button, rope border, "Do you consent to the stairs?".
- A neon arcade gate where YES is a coin slot.
- A cottagecore garden gate with a wooden latch button and pressed flowers.
