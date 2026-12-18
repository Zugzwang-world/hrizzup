# Contact form
A writing-paper contact form with an airmail border, a postage stamp, a character counter and a pretend send.

## What it is
The "write to me" page of a personal site, dressed as a letter. Name, email, topic and message fields sit on ruled paper; posting shows a stamped thank-you. The demo sends nothing anywhere.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `form.ik-contact-form` - root; tokens live here; `data-ik-max` is the message limit
- `__stamp` - decorative stamp (hidden from screen readers)
- `__title`, `__sub`
- `__cols`, `__field` - field layout and labels
- `__foot` with `__count` and `__send`
- `__status` - validation message
- `__thanks` and `__again` - the success panel and a button to start over

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-line` | paper, text, ruled lines |
| `--ik-airmail-red`, `--ik-airmail-blue` | border stripes, stamp, title |
| `--ik-field` | select background |
| `--ik-accent`, `--ik-accent-text` | send button |
| `--ik-ok`, `--ik-error` | thank-you and error |
| `--ik-font`, `--ik-hand`, `--ik-size` | type |
| `--ik-speed` | fade time |

Slots: all the copy, topic options and the limit.

## Behaviour
The counter updates as you type and turns red in the last 20 characters. On submit the script checks name, email shape and message length, marks problems with `aria-invalid`, and focuses the first. When valid it reveals the thank-you panel; "Write another" resets the form. To make it real, replace the success branch with a `fetch` to your form service (or give the form a real `action`).

## Accessibility
Every control has a visible label; errors come as text in a `role="status"` region and via `aria-invalid`; focus moves sensibly; the stamp is `aria-hidden`. Reduced motion removes the fade.

## Remix ideas
- Postcard layout with an address block and a picture panel.
- Dark sci-fi "transmission" form with a signal-strength meter.
- Sticky-note form in pastel yellow with a taped corner.
