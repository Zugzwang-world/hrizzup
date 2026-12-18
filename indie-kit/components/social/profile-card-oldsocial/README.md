# Profile card (old social network)
A mid-2000s social profile block: portrait, mood, add-friend button, a details table, about me and a Top 4.

## What it is
The profile page of an early social network, boiled down to one liftable card. It has the loud display name, a portrait with an "online now" light, action buttons, a "Details" table, a short about-me and a Top 4 friends grid.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Profile block with name, quote, details key/value table (status, hometown, sign) and a view more pics button.
- [avenue.neocities.org](https://avenue.neocities.org/) - Webmistress profile block under the intro.
- [frills.dev](https://frills.dev/) - Bio card with avatar, details with icons: pronouns, star sign, location, local time.
- [pirahxcx.neocities.org](https://pirahxcx.neocities.org/) - About block with four captioned avatar images, the first clickable.

## Anatomy
- `.ik-profile-card-oldsocial` - root and tokens
- `__bar` - the site's top navigation (`__logo` inside)
- `__name` - the display name banner
- `__left` column: `__photo`, `__online`, `__mood`, `__actions`, `__compose`, `__note`
- `__right` column: `__headline`, `__table`, `__h3` headings, `__about`, `__top` with `__face` avatars

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole card |
| `--ik-bar`, `--ik-bar-text` | top bar |
| `--ik-page`, `--ik-text`, `--ik-link` | page colours |
| `--ik-box-head`, `--ik-box-bg`, `--ik-box-border` | the boxes |
| `--ik-button-bg` | button face |

Slots: name, portrait, headline, table rows, about text and the four friends.

## Behaviour
"Add to friends" toggles a sent state, "Send a message" opens a small form, and the mood select changes. The friend state and mood are kept in `localStorage` under `ik:profile-card-oldsocial`. Nothing is really sent; replace the submit handler with your own form post.

## Accessibility
The details are a table with `th scope="row"`. Buttons use `aria-pressed` and `aria-expanded`. The note under the buttons is a status region. Focus rings are thick and pink. Colours pass 4.5:1.

## Remix ideas
- A dark goth profile: black page, blood-red bar, gothic serif headings.
- A tiny "now playing" strip with an animated equaliser in the details table.
- A shop-keeper card: swap Top 4 for "Best sellers" with price tags.
