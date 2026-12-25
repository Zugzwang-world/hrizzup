---
name: phase-milestone
description: Run one milestone of the new Hrizzup's phases (PLAN.md section 4, TRACKER.md) from brief to merge, with the role team, its records and the founder's test run. Use at the start of any build session.
---

# Running a milestone

CLAUDE.md holds every rule this skill uses. This is the order of work for one milestone of TRACKER.md.

1. **Have the founder's go.** Nothing is built before he has discussed this work and said go for it, in his own words (CLAUDE.md, "Nothing is built before the founder's go"). Without it: read the code, write the plan, discuss it with him, and stop there. The evening talk is where he usually gives it (CLAUDE.md, "How a day runs").
2. **Start from main.** Fetch and rebase on `origin/main`. Read PLAN.md's section for the phase, the milestone's row in TRACKER.md, and the Product brief's open questions.
3. **Size it:** `[small]`, `[normal]` or `[risky]` (CLAUDE.md, "Checks sized to the change"). Anything touching sign-in, keys, the database's structure, sealed frames or another person's data is risky.
4. **Roles, in order** (CLAUDE.md, "The coordinator's playbook"):
   - the scout maps what the milestone touches;
   - the expert designs the hard parts, under `docs/`;
   - the builder builds and runs the checks;
   - the reviewer reviews with fresh eyes, from the diff, the done-test and the design.
   
   Fix the blocking findings and the cheap should-fix ones.
5. **Database first.** A migration goes in its own pull request, adding only, and merges before the code that uses it.
6. **The pull request:**
   - The title starts with its size.
   - It is attached to the phase's GitHub milestone, named in TRACKER.md's heading.
   - The description gives the done-test and its result, says which rule or decision of the founder's it serves (never his journal's words), and notes anything left for him.
   - Risky work opens as a draft and is marked ready after the AI review. Then turn on auto-merge.
7. **The records go in the same pull request:**
   - the milestone's TRACKER.md row moves, with the pull request's link;
   - `docs/status/product.md` (Done, Next, Open questions);
   - the Product brief is rewritten, with its "Phase <n> progress" line.
   
   Open the pull request before its last commit, so the records can link it.
8. **The rules the product sets:**
   - The own-ai-rule skill applies to anything involving AI.
   - The element-intake skill applies to elements.
   - Design comes only from the founder's references, except admin-only tools.
   - Every screen fits every device.
9. **At the end of a phase,** write its test sheet with the founder-test-sheet skill, and put it under "For the founder" in the brief.
