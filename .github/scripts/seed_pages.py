#!/usr/bin/env python3
"""Seeds the sample pages on staging when they need it: step 2d of the Staging workflow.

    python3 .github/scripts/seed_pages.py

The three sample pages (`pim`, `roundabout_radio`, `elements_250`; docs/design/pages.md, section 5) are rebuilt
by `product/web/scripts/seed-pages.ts`, which writes only to staging. This script decides whether to run it,
runs it, and says what a failure means for the job. It reads one value from the environment, set by the
workflow step through `env:` and never put inside the script: `EVENT` (the event that started the run). Staging's
keys are in the job's environment already, masked, from the step before.

What changed is measured from `origin/staging`, the last commit this workflow fully processed: step 3 moves that
branch only after this step, so a seed file changed in a push whose run was cancelled (GitHub drops queued runs
when merges come fast) or failed here is still seen by the next run. (`github.event.before` would miss both.)
The job's checkout has the whole history, `staging` included, as `refs/remotes/origin/staging`.

It seeds when any of these holds:

  - the run was started by hand (`EVENT` is `workflow_dispatch`): the way to put the pages back after
    someone deletes them;
  - `origin/staging` is missing or isn't an ancestor of `HEAD`, so what changed can't be known;
  - a seed file changed since `origin/staging`: a path under `product/web/scripts/pages/` or
    `product/web/scripts/seed/`, or `product/web/scripts/seed-pages.ts`;
  - `identity.public_page(<name>, null)->>'found'` isn't `true` for a name in
    `product/web/scripts/pages/usernames.txt` (asked through `infra/supabase/database_url.py run session -- psql`);
    a check that can't be made counts as a page that isn't there.

Otherwise it prints "The sample pages are up to date" and exits 0.

**A failed seed fails the job when a seed file changed since `origin/staging`, or when that base is unknown** (the
strict reading: with no base, a seed file may have changed, and the job can't say it didn't). The merge broke what its
files describe, and that merge isn't built on staging. This holds for a run started by hand too. Any other failure
writes a `::warning::` and a line to the job summary (the pages' names and the outcome, nothing else) and exits 0, so
one broken sample page never blocks every later merge.

It prints only names, counts and outcomes. Python's standard library only.
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
USERNAMES = os.path.join(ROOT, "product", "web", "scripts", "pages", "usernames.txt")
DATABASE_URL = os.path.join(ROOT, "infra", "supabase", "database_url.py")

# What counts as a seed file: a change to any of these makes the run seed, and a failure then fails the job.
SEED_FOLDERS = ("product/web/scripts/pages/", "product/web/scripts/seed/")
SEED_FILES = ("product/web/scripts/seed-pages.ts",)

# The last commit this workflow fully processed: step 3 moves the `staging` branch only after this step. The full name,
# so a tag or a branch called `staging` can't stand in for it. The job's checkout fetches every branch (`fetch-depth: 0`).
BASE = "refs/remotes/origin/staging"

NAME = re.compile(r"^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$")


def is_seed_file(path):
    return path.startswith(SEED_FOLDERS) or path in SEED_FILES


def names():
    """The sample pages' usernames, one a line; each checked, since they are put inside a query."""
    with open(USERNAMES, encoding="utf-8") as handle:
        found = [line.strip() for line in handle if line.strip()]
    for name in found:
        if not NAME.match(name):
            raise SystemExit(f"usernames.txt holds {name!r}, which isn't a username's shape")
    return found


def changed_files(base=BASE):
    """The paths changed from `base` to HEAD, or None when that can't be told: `base` isn't a commit of this checkout, or
    it isn't an ancestor of HEAD (a run of an older commit, or a staging branch that went another way)."""
    known = subprocess.run(["git", "rev-parse", "--verify", "--quiet", f"{base}^{{commit}}"], cwd=ROOT,
                           capture_output=True, text=True)
    commit = known.stdout.strip()
    if known.returncode or not commit:
        return None
    behind = subprocess.run(["git", "merge-base", "--is-ancestor", commit, "HEAD"], cwd=ROOT,
                            capture_output=True)
    if behind.returncode:
        return None
    # No rename detection, so a file moved out of a seed folder lists its old path too.
    done = subprocess.run(["git", "diff", "--name-only", "--no-renames", commit, "HEAD", "--"], cwd=ROOT,
                          capture_output=True, text=True)
    if done.returncode:
        return None
    return [line for line in done.stdout.splitlines() if line]


def missing_pages(pages):
    """The sample pages staging doesn't serve, or None when the question couldn't be asked."""
    listed = ", ".join(f"'{name}'" for name in pages)
    query = (f"select n from unnest(array[{listed}]) as n "
             "where coalesce(identity.public_page(n, null) ->> 'found', 'false') <> 'true' order by n")
    command = [sys.executable, DATABASE_URL, "run", "session", "--", "sh", "-c",
               'psql "$DATABASE_ADDRESS" -X -q -A -t -v ON_ERROR_STOP=1 -c "$SEED_PAGES_QUERY"']
    done = subprocess.run(command, cwd=ROOT, capture_output=True, text=True,
                          env=dict(os.environ, SEED_PAGES_QUERY=query))
    if done.returncode:
        return None
    return [line.strip() for line in done.stdout.splitlines() if line.strip()]


def run_seed():
    """The seed itself: True when it finished. Its own output (names, versions, counts) goes to the log."""
    return subprocess.run(["pnpm", "--filter", "@hrizzup/web", "seed-pages"], cwd=ROOT).returncode == 0


def decide(event, pages, changed=changed_files, missing=missing_pages):
    """(why, strict): why is the reason to seed, or None when the pages are up to date; strict is True when a failed seed
    must fail the job: a seed file changed since `origin/staging`, or that base is unknown (the strict reading)."""
    files = changed()
    strict = files is None or any(is_seed_file(path) for path in files)
    if event == "workflow_dispatch":
        return "the run was started by hand", strict
    if files is None:
        return "the last commit staging was updated to isn't known here, so what changed can't be told", True
    if strict:
        return "a seed file changed since the last commit staging was updated to", True
    absent = missing(pages)
    if absent is None:
        return "whether the pages exist couldn't be checked", False
    if absent:
        return "a sample page isn't on staging: " + ", ".join(absent), False
    return None, False


def summary(line, path):
    """One line for the job's summary page, when there is one (GitHub sets `GITHUB_STEP_SUMMARY`)."""
    if path:
        with open(path, "a", encoding="utf-8") as handle:
            handle.write(line + "\n")


def main(env=None, seed=run_seed, **hooks):
    env = os.environ if env is None else env
    event = env.get("EVENT", "")
    pages = names()
    why, strict = decide(event, pages, **hooks)
    if why is None:
        print("The sample pages are up to date")
        return 0
    print(f"Seeding the sample pages: {why}")
    if seed():
        return 0
    outcome = "the seed failed"
    if strict:
        print(f"::error::The sample pages could not be seeded: a seed file changed since staging was last updated "
              f"(or that can't be told) and {outcome}")
        summary(f"Sample pages ({', '.join(pages)}): {outcome}; a seed file changed since staging was last updated "
                "(or that can't be told), so staging was not updated", env.get("GITHUB_STEP_SUMMARY"))
        return 1
    print(f"::warning::The sample pages could not be seeded ({outcome}); staging is still updated")
    summary(f"Sample pages ({', '.join(pages)}): {outcome}; staging was updated all the same",
            env.get("GITHUB_STEP_SUMMARY"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
