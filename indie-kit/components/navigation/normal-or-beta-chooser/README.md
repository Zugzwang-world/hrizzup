# Normal or beta chooser
A two-card version chooser: Normal and Beta, each with a stability gauge, a plain-words description and a Use link.

## What it is
A navigation block for sites that run two versions side by side. Each card says how stable it is (a five-pip gauge plus a sentence of honest warning) and ends in one clear link. The demo remembers which one you last used.

## Seen on
Observed on [use.iframe.chat](https://use.iframe.chat/), which offers two options, Normal and Beta, each with a stability description and a Use link. This component is an original rebuild of the idea, with its own copy, gauges and riso-print look.

## Anatomy
- `.ik-normal-or-beta-chooser` - root `nav`
- `__title`, `__lede` - heading and intro
- `__options` and `__option` - the two cards (`--normal`, `--beta`, plus `--last` for the remembered one)
- `__tag`, `__name`, `__desc` - card text
- `__gauge` and `__pip` - five-pip stability meter (`__pip--on` for lit)
- `__use` - the link
- `__bird` (`--beta` hops unless reduced motion is on) - inline SVG pigeon mascots in each card corner, and `__note` - a one-line caption naming them
- `__status` - polite message

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | panel and outlines |
| `--ik-normal`, `--ik-normal-soft` | Normal card colours |
| `--ik-beta`, `--ik-beta-soft` | Beta card colours |
| `--ik-pip-off` | unlit gauge pips |
| `--ik-font`, `--ik-display` | body and heading fonts |

Slots: titles, descriptions, `data-ik-name`, and the lit pip count in each gauge. Change each `href="#"` to the real address.

## Behaviour
Cards lift on hover and focus. The demo intercepts the Use links, stores the choice in `localStorage` under `ik:normal-or-beta-chooser`, tags that card "last used" and announces the choice. On a real site, remove the click handler so the links navigate. With reduced motion, lifting and the beta pips' wobble stop.

## Accessibility
A `nav` with real links, each gauge labelled in words ("Stability: 2 out of 5"), the status in a polite live region, strong focus outlines, and the stability also given as text rather than colour alone.

## Remix ideas
- A three-way chooser (Stable, Preview, Nightly) with a lava lamp that bubbles more at each step.
- A terminal-green release channel picker with ASCII gauges.
- A cottagecore seed packet pair: "Sure thing" and "Wild gamble".
