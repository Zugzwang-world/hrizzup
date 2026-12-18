# Visits milestone starburst
A big starburst sticker with ribbon tails and spinning rays that celebrates a visit milestone, with a thank-you card and the date.

## What it is
The "we hit 100K!!" brag that long-running personal sites pin near the top of the page: a chunky yellow starburst with a hard pink shadow, two ribbon tails, slowly turning rays behind it, and a tilted thank-you card that records the day the number was reached. Pure CSS, no images.

## Seen on
- [wackyworkbench.neocities.org](https://wackyworkbench.neocities.org): a page-view milestone graphic with a dated caption near the top of the home page. Ours is an original rebuild of the idea, with our own art and words.

## Anatomy
- `.ik-visits-milestone-starburst` - root figure, holds the tokens
- `__badge` - square stage for the art
- `__rays` - spinning conic rays behind the burst (decorative)
- `__ribbon` - two notched ribbon tails drawn with `::before` and `::after`
- `__burst` - the clipped starburst, holding `__number` and `__unit`
- `__caption` - the thank-you card, with `__headline` and `__date`

## Customise
| Token | Controls |
|---|---|
| `--ik-burst` | starburst fill |
| `--ik-burst-edge` | hard shadow and caption border |
| `--ik-ray` | spinning ray colour |
| `--ik-ribbon` | ribbon tails and caption shadow |
| `--ik-ink` | number, outlines and date tag |
| `--ik-caption-bg`, `--ik-caption-ink` | the thank-you card |
| `--ik-font-head`, `--ik-font` | number/headline font, small text font |
| `--ik-size` | size of the badge |
| `--ik-spin-speed` | one full turn of the rays |

Slots: the milestone number, the unit line, the headline, the thank-you text and the date reached.

## Behaviour
No script. The rays turn once every 40 seconds and the burst bobs gently; nothing flashes. With reduced motion both stop and the badge sits still.

## Accessibility
The number and thanks are real text inside a `figure` with a `figcaption`, so screen readers read them in order; the rays and ribbons are hidden decoration; the date uses a `time` element. Text contrast stays above 4.5:1.

## Remix ideas
- "Make it a gothic 666 visits seal: black burst, red wax drips, silver ribbon."
- "Turn it into a kawaii cake: pastel layers with candles for the number."
- "Make it an arcade high-score banner: pixel stepped burst, scanlines and a blinking NEW RECORD tag."
