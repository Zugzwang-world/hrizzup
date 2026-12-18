# Pet-portal icon toolbar home page
A virtual-pet world portal home page: dripping jelly logo, a toolbar of nine icon links with tooltips, a path line, world clock, pet card and news.

## What it is
A complete starter home page for a small fan-made pet world, in the spirit of early-2000s pet portals. A grape logo band with jelly drips sits on top, a toolbar of round jelly-bubble icons leads to the world's areas (two of them taped "closed"), a thin "you are here" line follows, and below it a featured pet you can poke, the town news, a live in-world clock with a slowly growing population, and a once-a-day wishing well. Every name, drawing and line of text is invented.

## Seen on
- [jellyworld.neocities.org](https://jellyworld.neocities.org): the logo graphic over a row of icon links with tooltips (some leading nowhere yet), the location line, the in-world clock and the population stat. Ours is an original rebuild of that structure and mood.

## Anatomy
Root `.ik-pet-portal-icon-toolbar` (logo band, toolbar, path line, two-column body, footer). Sections in order:
1. `__header` (`__logo-blob`, `__sitename`, `__tagline`, drips on `::after`): kit pattern `header-logo-graphic`.
2. `__nav` (`__nav-list`, `__icon`, `__bubble`, `__label`, `__tip`, `__icon--closed`): kit pattern `icon-button-nav`.
3. `__path` (`__crumbs`): kit pattern `breadcrumb-trail`.
4. `__welcome` (`__pet-card`, `__pet`, `__mood`, `__poke`, `__intro`): featured pet, after kit pattern `pet-profile`.
5. `__news` (`__news-list`, `__new`): town news, after kit pattern `changelog-update-log`.
6. `__status` (`__stats`, `__clock`, `__pop-count`): kit patterns `world-clock-widget` and `visitor-stats-box`.
7. `__daily` (`__well-btn`, `__well-out`): a once-a-day freebie.
8. `__footer`: small print and links.

The body wraps sections in `__main` and `__side`; every section uses the shared `__panel` and `__panel-title` look.

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page and panel background |
| `--ik-ink` | outlines, hard shadows, text |
| `--ik-grape` | logo band, panel titles, footer, links |
| `--ik-lime`, `--ik-berry`, `--ik-gold` | the three jelly colours of bubbles, pet, badges and buttons |
| `--ik-sky` | toolbar band and soft boxes |
| `--ik-font-head`, `--ik-font-body` | the two font stacks |
| `--ik-radius` | corner rounding |
| `--ik-border` | outline thickness |
| `--ik-speed` | hover and tooltip speed |

Slots: logo drawing, site name and tagline; the nine icons (each an inline SVG, a label and a tooltip; add `__icon--closed` to tape one shut); path crumbs; pet drawing, name, `data-ik-moods` (moods separated by `|`) and intro; news items; `data-ik-offset` (the world clock's hours from UTC), `data-ik-population` and the weather line; `data-ik-gifts` (well prizes separated by `|`); footer text.

## Behaviour
The script runs a once-a-second clock in the world's own time zone and nudges the population up now and then; both pause while the tab is hidden. "Poke" cycles the pet's mood and plays a squash-and-stretch wobble. The well hands out one random prize a day and remembers the day and prize in `localStorage` under `ik:pet-portal-icon-toolbar:well`; a second visit that day reminds you what you caught. No sound.

## Accessibility
Icons are real links with visible labels; the tooltip appears on hover and on keyboard focus; the current page and location use `aria-current`. Buttons are real buttons with a dashed focus ring, and the mood line and well result sit in polite live regions; the clock is not announced every second. Drawings carry `role="img"` labels. With reduced motion the pet's bob and wobble, the counter bump and the hover lifts are off. Below 640px the body becomes one column and the toolbar wraps.

## Remix ideas
- "Make it a haunted pet world: dusk-purple band, ghost-jelly pets, a graveyard instead of the well."
- "Turn the icon bubbles into chunky pixel tiles and the clock into a seven-segment display."
- "Use it for a fish-tank club: sea-glass colours, bubbles in the logo band, a tide clock and a population of fish."
