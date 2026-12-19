---
name: founder-test-sheet
description: Write the founder's test sheet for a phase or milestone of the new Hrizzup (docs/testing/), with normal journeys and deliberately strange cases he runs himself.
---

# The founder's test sheet

Every phase of PLAN.md ends with the founder's own test run (PLAN.md section 4). He runs it himself on staging or on a preview, and his report is the record (CLAUDE.md, "How sessions work"). This skill writes the sheet he works from.

## Where and when

- One file per phase: `docs/testing/p<n>.md` (`p0.md` is the first; copy its shape). A milestone that needs its own run gets `docs/testing/p<n>-<slug>.md`.
- Write it in the pull request that finishes the phase's last milestone, and link it from TRACKER.md's test-run row and from the Product brief's "For the founder".

## Shape

1. **The title and "What this checks":** two or three plain sentences, the address to use (staging or the preview link), and when to do it.
2. **The normal journeys:** a table with `#`, "Do this" and "You should see". There are 8 to 12 rows, in the order a real person would go, each one action and one visible result. Never write a step that needs a terminal, a key or developer tools.
3. **The strange cases:** a table of the same shape, with 6 to 10 rows, chosen from the families below to fit what the phase built.
4. **How long it takes:** it should be about 20 minutes. If it's longer, split it.

## The families of strange cases

He speaks in examples. Cover the families, not one example:

- **Size:** empty, one, huge (a 200-element page, a 100 MB upload, a 5,000-character bio).
- **Text:** emoji, right-to-left scripts, very long words, only spaces, pasted rich text.
- **People and permissions:** a second account, signed out, a private window, the wrong person claiming, an admin page as a non-admin.
- **Twice and at once:** the same link, code or QR twice; two tabs or two people editing at once; double-tapping a button.
- **Network and devices:** a slow phone network, going offline mid-action, a phone turned sideways, the largest text size, Safari on an iPhone.
- **Undo and change of mind:** hide everything, delete then re-add, remix a remix, publish then unpublish.
- **The person's own AI:** a broken or partial AI answer pasted back, an AI that refuses, a very long AI answer.

## Rules

- Plain English, no jargon. Every expected result is something he can see on screen.
- Each row tests one thing. If a row fails, its number is enough for Claude Code to find the cause.
- Never ask him to paste a secret, use a terminal, or watch a live log.
- When his report arrives, record each failing row in the status file under "Next", with its fix queued first in the next phase. Never ask him to redo a row: his report is the record.
