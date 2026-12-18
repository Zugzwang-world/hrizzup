# Frog pet parlour page
A bright 90s tool page: hopping frog header, button nav, wandering pocket pets and a pet builder that writes embed code.

## What it is
A fixed-width, maximalist home page for a little web toy. Three pets wander inside map boxes and can be poked. The builder form changes a live pet (name, gender, element, type, map, three colours) and writes a one-line embed code that carries every choice in its address. The footer holds an opt-in synthesized music toggle.

## Seen on
[gify.pet](https://gify.pet): borrows the structure and mood of a chatty pet-tool page (animated header, vertical image-button nav, frog divider bars, sample pets, customise form, badge row, footer music link). Text, art and code here are invented.

## Anatomy
1. `__header` - frog scene, title and marquee
2. `__nav` - vertical `__navbutton` list with `__new` badges: `icon-button-nav`, `badge-new-hot`
3. `__intro` - welcome text
4. `__divider` - `divider-animated`
5. `__pets` with `__petcard`s, `__stage`, `__pet` - `virtual-pet`
6. `__builder` (`__form`, `__fields`, `__preview`, `__code`, `__copy`) - `pet-builder-form`
7. `__badges` - `buttons-88x31-set`
8. `__footer` with `__music` - `bgm-toggle-corner`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-page-dot` | the polka-dot page |
| `--ik-surface` | panel colour |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-2` | green and pink accents |
| `--ik-border` | dark outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: title, marquee text, nav labels, pet names and kinds, badge text.

## Behaviour
Pets pick a new spot every 2.4 seconds (paused when the tab is hidden, off with reduced motion) and react to a click or Enter. The form rebuilds the live pet and the code on every input. Copy uses the clipboard with a select-all fallback. The music button starts a looping square-wave tune only after being pressed. Nothing is stored.

## Accessibility
Labels on every field, pets are real buttons with names, the mood line is a polite live region. Marquee, hopping, bobbing, blinking and wandering stop under reduced motion.

## Remix ideas
- A moonlit swamp version: indigo page, firefly dots, glowing frogs.
- Swap the frogs for tiny robots and the maps for circuit boards.
- Make the builder a sticker-pack maker that writes a `<img>` snippet instead.
