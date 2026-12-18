# Phone pass brief

Every component in indie-kit (see README.md and SPEC.md) must work on a phone. Machines
have already checked that nothing scrolls sideways at 360px; nobody has yet LOOKED at the
phone layouts. That is your job for one slice. Your prompt gives a slice id such as `P-03`.

1. First run: `echo "$(date -u +%T) START <id>" >> /home/user/indie-kit/logs/run.log`
2. Read `/home/user/indie-kit/SPEC.md` (with its Clarifications). Work from
   `/home/user/indie-kit`.
3. Your slice is `assignments/<id>.txt`: one component id per line. Touch only those.

## Look

Make phone sheets, ten components each, and read every sheet with the Read tool:
`bash tools/phone-queued.sh /tmp/<id>-1.jpg <10 ids>`. Each cell is the demo at 360x740.
The caption notes when a page is taller than the screen (fine) or scrolls sideways (not
fine).

For each component decide: does it look right on a phone?

- Nothing overlaps, and nothing is cut off at the right edge or pushed out of its box.
- Text is readable: not shrunk to specks, not one word per line in a squeezed column.
- The component uses the width sensibly: not a tiny desktop layout floating in a big empty
  screen, and not a fixed-width block that was simply clipped.
- Controls can be tapped: not overlapping, not hidden off-screen.
- Side-by-side columns stack, tables stay readable (they may scroll inside their own box),
  fixed-size art scales down.

Tall pages that scroll down are fine. A dark or animated demo caught mid-motion is fine.

## Fix

Fix what fails, in `style.css` (and `index.html` only when the markup forces it), with
flexible rules: `max-width: 100%`, `min()`, `clamp()`, wrapping, a media query for narrow
screens. Do not change how the component looks on a wide screen, and do not change its
folder, slug, id, pattern, provenance, sources or tokens. Most components will need
nothing: leave those alone, and do not restyle for taste.

## Verify what you changed

- `node tools/validate.mjs <changed ids>`: 0 errors, 0 warnings.
- `bash tools/shots-queued.sh <changed ids>`: 0 problems (this also refreshes the wide
  preview), then `node tools/contact-sheet.cjs /tmp/<id>-wide.jpg <changed ids>` and Read
  it: the wide layout must still look right.
- A new phone sheet of the changed ones, and Read it.
- `bash tools/smoke-queued.sh <changed ids>`: 0 problems.

Last: `echo "$(date -u +%T) END <id>" >> /home/user/indie-kit/logs/run.log`

Reply in at most 5 lines: how many you looked at, which ones you fixed and what was wrong,
the check results, and any you could not fix.
