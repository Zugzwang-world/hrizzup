# Streamer page with status, chat and unfinished-pages list
A block-based dark personal page for someone who streams.

## What it is
A grid of titled blocks: welcome, an offline stream screen next to a working chat box, about, a "currently" list with a mood picker, honest lists of what is in progress and which pages are unfinished, and an EMBED ME block with copyable button code.

## Seen on
[hisahito.neocities.org](https://hisahito.neocities.org) - borrows its structure and mood (status block, stream and chat panels, work-in-progress lists, embed-me item, best-viewed note). Ours is an original rebuild.

## Anatomy
1. `__welcome` - title, greeting and best-viewed badge (`badge-best-viewed`)
2. `__stream` - placeholder screen
3. `__chat` - message list and form (`chatbox-shoutbox`)
4. `__about` - short bio
5. `__currently` - feeling, status, playing, watching, reading and mood buttons (`currently-widget`)
6. `__wip` - working-on bars and unfinished pages (`new:working-on-and-unfinished-pages`)
7. `__embed` - copyable code (`link-back-button-code`)
8. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-surface-2` | page, blocks, insets |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text and accents |
| `--ik-border`, `--ik-live` | borders, live dot |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: any block; change grid areas to reorder.

## Behaviour
Chat messages are added to the list on this page only (nothing is sent). The mood choice is remembered in `localStorage` (`ik:streamer-status-chat-wip-blocks:mood`). The copy button copies the code or selects it. Reduced motion stops the soft zzz.

## Accessibility
Labelled form fields, polite live region for chat, `aria-pressed` mood buttons, visible focus.

## Remix ideas
- Light pastel palette for a cosy artist stream.
- Make the stream block a podcast player.
- Turn the unfinished list into a roadmap with dates.
