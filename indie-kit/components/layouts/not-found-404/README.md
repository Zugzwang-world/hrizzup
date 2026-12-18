# Not found 404
A custom lost-page: a big 404 with a ringed planet for the zero, a drifting astronaut, a "lost for" timer and a flare button, with clear ways home.

## What it is
A full-page error layout with personality. The message is jokey but the exits are plain: a bold "Take me home" button and a row of useful links. "Send a flare" fires a small animation and swaps the reply line for a new joke each press.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bootlegdomain.neocities.org](https://bootlegdomain.neocities.org/) - Moved-site page with a single click-here button to the new home.
- [fauux.neocities.org](https://fauux.neocities.org/) - A glitch folder with a custom not-found page and face pages.
- [melonking.net](https://melonking.net/melon.html) - A link to a custom not-found page.

## Anatomy
- `.ik-not-found-404` - root and page shell
- `__top` with `__logo`, `__status`
- `__scene` - `__code` (the 4, `__planet`, 4), `__astro` (inline SVG), `__flare`
- `__msg` - `__head`, `__text`, `__lost` (`__clock`, `__reply`), `__actions` (`__home`, `__send`), `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | body and technical fonts |
| `--ik-bg` | space colour |
| `--ik-ink`, `--ik-dim` | main and muted text |
| `--ik-accent` | buttons and highlights |
| `--ik-planet`, `--ik-planet-band` | planet colours |
| `--ik-flare` | flare colour |
| `--ik-bob` | astronaut drift speed |

Slots: logo, headline, explanation, flare jokes (the `replies` list in the script), suggested links.

## Behaviour
The "lost for" clock counts seconds while the tab is visible and stops when it is hidden. With reduced motion the clock stays at 0:00, the astronaut holds still and a flare simply appears. Nothing is stored.

## Accessibility
The 404 has a text alternative; the reply line is a polite live region; both buttons have visible focus rings. The page offers a real home link and other links without needing the game. The astronaut's drift is slow and gentle.

## Remix ideas
- An undersea version with a lost diver and a sonar ping.
- A cosy library where the missing page is a book that fell behind the shelf.
- A terminal-style "command not found" with suggested commands.
