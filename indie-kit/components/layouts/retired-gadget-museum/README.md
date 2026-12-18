# Retired gadget museum
A centred column of retired-device exhibits, each with a drawn picture, maker line with a flag, italic dates, a description and a still-have-it status.

## What it is
A personal collection page: every gadget gets a card in one narrow column. The pictures are drawn with CSS boxes, and the flag emoji beside each maker says where it was made. A checkbox narrows the column to what the owner still has.

## Seen on
- [tabf5.com/museum](https://tabf5.com/museum): a centred column of device entries with heading, big image, maker line with flag emoji, italic date and status line, description and a still-have-it note.

Ours is an original rebuild of the idea, in our own code and art. All devices and makers here are invented.

## Anatomy
- `.ik-retired-gadget-museum` - root
- `__head` - `__title`, `__lede`, `__filter`
- `__column` - the centred column of `__entry` articles (`data-ik-kept="yes|no"`)
- per entry: `__name`, `__pic` (with a `--console`, `--tape` or `--flip` modifier), `__maker`, `__when`, `__desc`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | body and title fonts |
| `--ik-case`, `--ik-case-dark` | page plastic and shadow tones |
| `--ik-ink` | text |
| `--ik-label` | entry headings |
| `--ik-yes`, `--ik-no` | status colours |
| `--ik-card` | exhibit card background |

Slots: all the copy, the flags, and the entry pictures (replace a `__pic` with an `img`).

## Behaviour
The checkbox hides entries whose `data-ik-kept` is not `yes`. Nothing is stored and nothing moves.

## Accessibility
Real headings and paragraphs, each drawing has an `aria-label` description, visible focus. Status uses a tick or cross as well as colour.

## Remix ideas
- Glass display-case look with brass plaques and dark velvet.
- A thrift-shop price-tag version where each status is a sticker.
- A lab notebook version with graph paper and handwritten condition notes.
