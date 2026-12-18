# Weighted tag cloud
A tag cloud on lined notebook paper where size and colour follow how often each tag is used, filtering a list of entries.

## What it is
Tags are scattered in a cloud. The bigger and warmer the word, the heavier its weight. Press a tag to show only the entries with that tag (press it again, or Clear, to see everything). The status line says what is on show.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aacil.neocities.org](https://aacil.neocities.org/) - About 45 topic links, some via warning pages first.

## Anatomy
- `.ik-tag-cloud-nav` - root, drawn as a ruled notebook page
- `__title` - heading
- `__cloud` and `__tag` - the cloud; each button has `data-ik-weight`
- `__bar`, `__status`, `__clear` - result line and reset
- `__posts`, `__post`, `__date`, `__link` - entries; `data-ik-tags` on each `__post` lists its tags, space separated

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-margin` | the notebook page |
| `--ik-ink`, `--ik-ink-soft` | text |
| `--ik-hue` | where the tag colour range starts |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-min-size`, `--ik-max-size` | smallest and largest tag |

Slots: tags and weights (any positive numbers; the script scales them to the min and max), entries and their tags.

## Behaviour
On load the script turns weights into a 0 to 1 `--ik-w` per tag (size and hue follow it) and sets each tag's tooltip to its entry count. Clicking toggles a filter by hiding entries with `hidden`. Nothing is stored. To link tags to real pages, turn each button into a link to `/tags/<name>` and drop the filter part. Reduced motion removes the hover tilt.

## Accessibility
Tag state is `aria-pressed`, shown with a highlighter background and a shadow rather than colour alone. The result count is in a `role="status"` line. Everything works from the keyboard.

## Remix ideas
- A chalkboard cloud with white chalk letters that smudge when pressed.
- A seaside postcard with tags as coloured pebbles whose size is their weight.
- A terminal word-frequency list where bars grow behind each tag.
