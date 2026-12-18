# Garden beds two-column home page
A digital-garden home page: sky header with picket fence, plant-stake nav, welcome, filterable seed-packet notes and a sidebar of garden extras.

## What it is
A complete starter home page for a "web garden": a personal site where notes are planted unfinished and tended over time. Notes sit in a soil-brown bed as seed packets marked seedling, budding or evergreen, and visitors can filter by growth stage. A sidebar holds today's garden weather, a recently-watered log, a water-the-garden button and a row of neighbour buttons. Everything is invented: the site "Fern & Footnote", its gardener Wren and every note.

## Seen on
- [callieswebgarden.neocities.org](https://callieswebgarden.neocities.org): borrows only the web-garden theme its name announces. Our fetch of its home page came back empty, so the layout and sections are a common digital-garden arrangement we chose, not that page's own.

## Anatomy
`.ik-garden-beds-two-column` is the page shell and holds the tokens. Sections in order, each with the kit pattern it stands for:

1. `__header` (`cloud-header`): `__sky` with an SVG `__sun` and two `__cloud`s, `__kicker`, the `__title` sign, `__tagline` and a CSS picket `__fence`.
2. `__nav` (`section-signposts`): `__stakes` list of `__stake` plant-marker links; `aria-current="page"` marks the current one.
3. `__grounds`: the two-column grid; `__main` on the left, `__side` on the right, one column below 720px.
4. `__welcome` (`webmaster-says-box`): SVG `__avatar` plus `__speech` with a handwritten `__hand` P.S.
5. `__beds` (`index-card-grid`): `__filters` (buttons with `data-ik-stage`), live `__count`, and `__packets` of `__packet` cards (`__stage`, `__packet-title`, `__dates`).
6. `__weather` (`status-mood-widget`): `__forecast` and a `__status` list.
7. `__watered` (`changelog-update-log`): dated `__log`.
8. `__water` (`clap-highfive-counter`): `__water-btn` and live `__water-note`.
9. `__seedswap` (`button-wall-88x31`): `__buttons` of `__btn88` with colour modifiers (`--moss`, `--clay`, `--sky`, `--bloom`, `--soil`, `--mine`).
10. `__footer` (`flower-garden-footer`): `__flowers` row of CSS `__flower`s (`--tall`, `--short`) and `__smallprint`.

## Customise
| Token | Controls |
|---|---|
| `--ik-sky` | header sky, avatar backdrop, water button |
| `--ik-paper` | page, sign text, packet paper |
| `--ik-ink` | body text and outlines |
| `--ik-moss` | headings, title sign, box headers |
| `--ik-leaf` | nav strip, leaves, footer grass |
| `--ik-soil` | borders, stakes, the bed soil |
| `--ik-clay` | links, dates, focus ring |
| `--ik-bloom` | petals and pink accents |
| `--ik-sun` | sun, current stake, seedling stripes |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-hand` | the three font stacks |
| `--ik-radius` | box corner rounding |
| `--ik-speed` | hover speed |

Slots: header text, nav links, welcome speech, each note packet (set `data-ik-stage` to `seedling`, `budding` or `evergreen`), weather lines, the watered log, the starting water count (`data-ik-start` on the root), neighbour buttons and the footer small print.

## Behaviour
The stage buttons show only the notes of that stage, set `aria-pressed` and update the "beds showing" line. The water button adds one to the count, keeps the highest number in `localStorage` under `ik:garden-beds-two-column:watered`, thanks the visitor and makes the footer flowers perk up. The sun's rays turn slowly and the clouds drift. With reduced motion the sun, clouds, tilts and the perk all stay still; the count still works.

## Accessibility
Every control is a real link or button with a dashed focus ring. The filter group is labelled, buttons report their pressed state and the count line is a polite live region, as is the watering note. Decorative SVG, clouds, fence and flowers are hidden from screen readers. Text meets 4.5:1 on its background.

## Remix ideas
- "Make it an autumn allotment: rust and mustard tokens, falling leaves in the header, packets as brown paper bags."
- "Turn it into a night garden: deep blue sky with a moon instead of the sun, glowing moth-wing packets, firefly footer."
- "Make it a windowsill herb garden: terracotta pots instead of seed packets, a wooden shelf as the bed and chalkboard stakes."
