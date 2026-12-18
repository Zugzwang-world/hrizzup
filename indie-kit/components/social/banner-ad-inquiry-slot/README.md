# Banner ad inquiry slot
A classifieds-style empty banner slot that invites visitors to advertise, with size previews and a ready-to-send message.
## What it is
Instead of a bare "contact me for ads" line, this shows the empty slot itself in three common banner sizes, then helps the would-be advertiser write a polite message with their name filled in.
## Seen on
- [tofokyo.com](https://tofokyo.com/): a text invitation to contact the owner about banner ads. Ours is an original rebuild of the idea, with an interactive slot and message helper.
## Anatomy
- `.ik-banner-ad-inquiry-slot` - root, `data-ik-size` holds the chosen size
- `__label`, `__title`, `__text` - the invitation
- `__sizes` with `__size` buttons
- `__stage` and `__slot` (`__slot-text`, `__slot-size`) - the dashed preview
- `__form` (`__field`, `__input`, `__make`) and `__draft` (`__textarea`, `__copy`, `__copied`)
## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | paper and text |
| `--ik-accent` | slot outline and primary button |
| `--ik-slot-bg` | empty slot fill |
| `--ik-border` | rules and boxes |
| `--ik-font`, `--ik-sans`, `--ik-mono` | fonts |

Slots: the headline, intro text, sizes (add another button with a `data-size` and a CSS rule) and the message in `script.js`.
## Behaviour
Choosing a size resizes the dashed slot to that proportion. "Write my message" fills a draft from the name field; "Copy message" copies it where the browser allows, otherwise selects it. Nothing is stored or sent. Reduced motion stops the slot's pulse.
## Accessibility
Native form controls with labels and focus rings; pressed state on the size buttons; status text for copying.
## Remix ideas
- A neon arcade marquee with a "insert coin" slot.
- A sticker-sheet version where banners are peel-off labels.
- A terminal version that replies with a fake ad-rate table.
