# Shouting dialogue block link
A long run of all-caps comic dialogue that is, all of it, one big link to the next page of the story.

## What it is
Instead of a small "read more", the teaser itself is the target: two characters trade loud, capitalised lines in a speech-style block, and anywhere you hover, focus or tap, the whole block lights up and takes you onward. It works as a webcomic or story entry point.

## Seen on
[ourpleguy.neocities.org](https://ourpleguy.neocities.org/): a long block of all-caps dialogue that is itself the link to a story page. Ours is an original rebuild of the idea with invented characters and lines.

## Anatomy
- `.ik-shouting-dialogue-block-link` - root, the page card
- `__head`, `__kicker`, `__title` - heading
- `__block` - the single `<a>` that holds everything (`data-ik-story`)
- `__line` with `--a` / `--b` - one line of dialogue per speaker; `b` is the speaker tag
- `__more` - the "continue" footer inside the link
- `__status`, `__note` - demo feedback and caption

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the loud display font |
| `--ik-body-font` | surrounding small text |
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-a`, `--ik-b` | the two speakers' tag colours |
| `--ik-hover-bg` | highlight colour on hover and focus |
| `--ik-shake-time` | speed of the footer's shake |

Slots: the lines of dialogue, speaker names, the `href` and the continue text. Keep the text in capitals in the markup or add `text-transform: uppercase`.

## Behaviour
Pure CSS styling: hover or focus fills the block and the footer shakes. The small script only stops the demo's `#` link from jumping and prints a status line; delete it and set a real `href`. Reduced motion removes the shake.

## Accessibility
One link with a long accessible name (the dialogue itself), plus a short hint through `aria-describedby`. Because shouting text is hard to read aloud, consider a shorter `aria-label` in real use. Focus has a thick outline; contrast is high.

## Remix ideas
- Pastel speech bubbles with tails, each line a different colour, still one link.
- A terminal "chat log" where each line is timestamped and the cursor blinks at the end.
- A vertical stack of three episode blocks, each a separate big link.
