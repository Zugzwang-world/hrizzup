# Viewing caveats spec sheet
A site-info notice styled as an appliance label: fixed display size, browser, slow loading and bright layouts, each with a live check of the visitor's setup.

## What it is
Instead of a block of apologies, the viewing caveats are a numbered spec label. The first two rows measure the visitor's window and browser features, the third can demo a slow page load, and the fourth dims the sheet for bright-layout sufferers.

## Seen on
[olliveen.neocities.org](https://olliveen.neocities.org/): a Site Info section listing caveats about display size, browser, slow loading and bright layouts. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-viewing-caveats-spec-sheet` - root, `data-ik-fixed-w`, `.is-dim` state
- `__head`, `__model`, `__title` - label heading
- `__table`, `__cap`, `__n` - the four numbered rows
- `__live`, `__btn`, `__bar`, `__fill` - live results and controls; `data-ik-check` and `data-ik-out` hooks
- `__foot` - small print line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-sheet`, `--ik-ink` | paper and text |
| `--ik-orange` | accent |
| `--ik-rule` | table lines |
| `--ik-good`, `--ik-btn` | live result and button colours |

Slots: the caveat text, the fixed width, the footer line.

## Behaviour
Measures the window on load and resize; feature-tests grid and custom properties; the slow-page button fills a bar in steps (instant with reduced motion); dim toggles a brightness filter. Nothing is stored.

## Accessibility
Real table with `th scope`, labelled caption, polite live regions, `aria-pressed` on the dimmer, high-contrast text. The table becomes stacked blocks on narrow screens.

## Remix ideas
- Dark terminal `--help` style output.
- Cereal-box nutrition facts layout.
- Cosy handwritten notice taped to a door.
