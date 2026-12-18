# Retro CV
Green-bar dot-matrix printout CV with tractor-feed holes, skill meters and a print-again button that types it out line by line.

## What it is
A personal-site resume dressed as a computer-lab printout: green-and-white striped paper, punched edges, monospaced type. Jobs and education on the left, skills and hobbies on the right.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-resume-retro` - root and tokens
- `__holes` (and `--right`) - the tractor-feed strips
- `__sheet` - the paper; `__head` with `__name`, `__role`, `__contact`
- `__cols` and `__sec` - two columns of sections; `__job` entries; `__skills` list of `<meter>`s; `__edu` paragraphs
- `__foot` with `__print` and `__ref`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-paper`, `--ik-band` | green-bar paper stripes |
| `--ik-ink`, `--ik-accent` | text and section bars |
| `--ik-edge`, `--ik-hole` | feed strips |
| `--ik-meter` | skill meter fill |
| `--ik-type-speed` | ms per line when printing |

Slots: name, role, contact, jobs, skill names and values, education, hobbies.

## Behaviour
"Print again" hides the entries then reveals them one line at a time. Reduced motion, or pressing the button while printing, shows everything at once. The interval stops if the tab is hidden. Nothing is stored.

## Accessibility
Plain headings, paragraphs and lists; each `<meter>` has an `aria-label`. The print effect never removes content for assistive tech for long, and is skipped under reduced motion.

## Remix ideas
- An amber monochrome monitor CV with a blinking cursor after the last line.
- A kawaii notebook-page resume with sticker skill badges.
- A glossy 2000s "profile page" resume with a top-eight list of past employers.
