"""The sample pages' seed in the Staging workflow (step 2d), offline: run by Quick checks.

    python3 -m unittest discover -s .github/scripts

docs/design/pages.md, section 5.2 and test T15. It reads `staging.yml` and `seed_pages.py` as text and runs
`seed_pages.py`'s decisions with stand-ins for git, the database and the seed, and it asks Turborepo itself (a dry run in a
temporary worktree, as `test_tests_follow_packages.py` does) whether a change to a page file moves the database tests' hash.
It proves:

  - the step seeds on a run started by hand, on a `before` that isn't a commit of the checkout, on a push that
    changed a seed file and on a missing page (or a check that can't be made), and otherwise says the pages are up to date;
  - a failed seed fails the job only when the push changed a seed file; any other failure writes a `::warning::` and a
    line to the job summary (names and outcome only) and exits 0;
  - what the push changed is read from real `git diff`, and a `before` that is no commit is refused before git sees it;
  - the step takes `BEFORE` and `EVENT` only through `env:`, its `run:` holds no expression, and the script reads
    nothing else of the outside (`test_public_repo.py` still holds for the whole workflow);
  - the install before any key is loaded holds the website and what it uses;
  - the step comes after 2c and before the staging branch moves, and is neither conditional nor allowed to fail alone;
  - asked in a dry run, a change to a page file, to the seed or to its script moves the database tests' hash, and a change
    to something outside them (and the root `turbo.json`'s inputs, once removed) doesn't, so a page-file change can't get a
    Remote Cache pass for the Database check's seed test (T14).

Python's standard library only.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest

import seed_pages
from test_tests_follow_packages import ROOT, TURBO, run

STAGING = os.path.join(ROOT, ".github", "workflows", "staging.yml")
SCRIPT = os.path.join(ROOT, ".github", "scripts", "seed_pages.py")
PAGES = ["pim", "roundabout_radio", "elements_250"]


def staging_text():
    with open(STAGING, encoding="utf-8") as handle:
        return handle.read()


def steps(text):
    """[(name, the step's text)] of the staging job: a step starts at a line `      - ` and runs to the next one."""
    found = []
    for line in text.splitlines():
        if line.startswith("      - "):
            found.append([line, [line]])
        elif found:
            found[-1][1].append(line)
    return [(first[len("      - name: "):] if first.startswith("      - name: ") else first.strip(),
             "\n".join(body)) for first, body in found]


class Decisions(unittest.TestCase):
    def decide(self, event="push", before="a" * 40, files=(), missing=(), pages=PAGES):
        changed = (lambda _b: None) if files is None else (lambda _b: list(files))
        absent = (lambda _p: None) if missing is None else (lambda _p: list(missing))
        return seed_pages.decide(event, before, pages, changed=changed, missing=absent)

    def test_a_run_started_by_hand_seeds(self):
        why, seed_files = self.decide(event="workflow_dispatch", before="")
        self.assertIn("by hand", why)
        self.assertFalse(seed_files)

    def test_a_before_that_is_not_a_commit_here_seeds(self):
        why, seed_files = self.decide(files=None)
        self.assertIn("isn't known", why)
        self.assertFalse(seed_files)

    def test_a_changed_seed_file_seeds_and_is_remembered(self):
        for path in ("product/web/scripts/pages/pim.ts", "product/web/scripts/pages/usernames.txt",
                     "product/web/scripts/seed/core.ts", "product/web/scripts/seed/plan.ts",
                     "product/web/scripts/seed-pages.ts"):
            why, seed_files = self.decide(files=["README.md", path])
            self.assertEqual(why, "the push changed a seed file", path)
            self.assertTrue(seed_files, path)

    def test_what_is_not_a_seed_file_is_not(self):
        for path in ("product/web/scripts/test-accounts.ts", "product/web/scripts/seed-pages.ts.bak",
                     "product/web/scripts/seed-pagesX.ts", "product/web/scripts/pagesX/pim.ts",
                     "product/web/scripts/seedling/core.ts", "product/web/lib/identity/calls.ts",
                     "infra/supabase/tests/identity/seed_pages.test.ts"):
            self.assertFalse(seed_pages.is_seed_file(path), path)

    def test_a_missing_page_seeds_and_names_it(self):
        why, seed_files = self.decide(files=["README.md"], missing=["elements_250"])
        self.assertEqual(why, "a sample page isn't on staging: elements_250")
        self.assertFalse(seed_files)

    def test_a_check_that_cannot_be_made_counts_as_a_missing_page(self):
        why, _ = self.decide(files=["README.md"], missing=None)
        self.assertIn("couldn't be checked", why)

    def test_nothing_to_do_when_the_pages_are_there_and_no_seed_file_changed(self):
        self.assertEqual(self.decide(files=["README.md", "product/web/lib/env.ts"], missing=[]), (None, False))

    def test_a_seed_file_wins_over_the_page_check(self):
        calls = []

        def absent(_pages):
            calls.append(1)
            return []

        why, _ = seed_pages.decide("push", "a" * 40, PAGES, changed=lambda _b: ["product/web/scripts/pages/pim.ts"],
                                   missing=absent)
        self.assertEqual(why, "the push changed a seed file")
        self.assertEqual(calls, [], "the database isn't asked when a seed file changed")


class Outcomes(unittest.TestCase):
    def setUp(self):
        self.summary = tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md")
        self.summary.close()
        self.addCleanup(os.unlink, self.summary.name)

    def main(self, seeded, files=(), missing=(), event="push"):
        """(exit code, whether the seed ran, the summary, what was printed) of one run with stand-ins."""
        import contextlib
        import io
        env = {"EVENT": event, "BEFORE": "a" * 40, "GITHUB_STEP_SUMMARY": self.summary.name}
        ran = []

        def seed():
            ran.append(1)
            return seeded

        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = seed_pages.main(env, seed=seed, changed=lambda _b: list(files),
                                   missing=lambda _p: None if missing is None else list(missing))
        with open(self.summary.name, encoding="utf-8") as handle:
            return code, ran, handle.read(), out.getvalue()

    def test_up_to_date_prints_it_and_never_runs_the_seed(self):
        code, ran, summary, out = self.main(True)
        self.assertEqual((code, ran, summary), (0, [], ""))
        self.assertIn("The sample pages are up to date", out)

    def test_a_good_seed_exits_0_and_writes_no_warning(self):
        code, ran, summary, out = self.main(True, missing=["pim"])
        self.assertEqual((code, ran, summary), (0, [1], ""))
        self.assertNotIn("::warning::", out)
        self.assertNotIn("::error::", out)

    def test_a_failed_seed_after_a_seed_file_changed_fails_the_job(self):
        code, ran, summary, out = self.main(False, files=["product/web/scripts/pages/pim.ts"])
        self.assertEqual((code, ran), (1, [1]))
        self.assertIn("::error::", out)
        self.assertIn("seed file", out)
        self.assertNotIn("::warning::", out)
        self.assertIn("staging was not updated", summary)

    def test_any_other_failed_seed_warns_and_exits_0(self):
        for event, files, missing in (("push", ["README.md"], ["pim"]),
                                      ("workflow_dispatch", [], []),
                                      ("push", ["README.md"], None)):
            code, ran, summary, out = self.main(False, files=files, missing=missing, event=event)
            self.assertEqual((code, ran), (0, [1]), (event, files, missing))
            self.assertIn("::warning::", out)
            self.assertNotIn("::error::", out)
            self.assertIn("staging was updated all the same", summary)
            with open(self.summary.name, "w", encoding="utf-8"):
                pass

    def test_the_summary_line_holds_the_page_names_and_the_outcome_only(self):
        _, _, summary, _ = self.main(False, files=["README.md"], missing=["pim"])
        self.assertEqual(
            summary,
            "Sample pages (pim, roundabout_radio, elements_250): the seed failed; staging was updated all the same\n")

    def test_no_summary_file_is_no_problem(self):
        import contextlib
        import io
        env = {"EVENT": "push", "BEFORE": "a" * 40}
        with contextlib.redirect_stdout(io.StringIO()):
            code = seed_pages.main(env, seed=lambda: False, changed=lambda _b: ["README.md"],
                                   missing=lambda _p: ["pim"])
        self.assertEqual(code, 0)


class Git(unittest.TestCase):
    """`changed_files` against real git, in a throwaway repository."""

    def setUp(self):
        self.dir = tempfile.mkdtemp(prefix="seed-pages-git-")
        self.addCleanup(shutil.rmtree, self.dir, True)
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.com")
        self.git("config", "commit.gpgsign", "false")
        self.write("README.md", "one")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "one")
        self.first = self.git("rev-parse", "HEAD").strip()
        self.write("product/web/scripts/pages/pim.ts", "two")
        self.write("docs/x.md", "two")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "two")
        original = seed_pages.ROOT
        seed_pages.ROOT = self.dir
        self.addCleanup(setattr, seed_pages, "ROOT", original)

    def git(self, *args):
        return subprocess.run(["git", *args], cwd=self.dir, capture_output=True, text=True, check=True).stdout

    def write(self, path, text):
        full = os.path.join(self.dir, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as handle:
            handle.write(text)

    def test_lists_what_the_push_changed(self):
        self.assertEqual(sorted(seed_pages.changed_files(self.first)), ["docs/x.md", "product/web/scripts/pages/pim.ts"])
        self.assertEqual(seed_pages.changed_files(self.git("rev-parse", "HEAD").strip()), [])

    def test_an_unknown_or_malformed_before_is_none_and_git_never_sees_it(self):
        for before in ("", None, "0" * 40, "f" * 40, "main", "--output=/tmp/x", "HEAD~1", "A" * 40, self.first[:12]):
            self.assertIsNone(seed_pages.changed_files(before), before)


class Workflow(unittest.TestCase):
    def setUp(self):
        self.text = staging_text()
        self.steps = steps(self.text)
        self.names = [name for name, _ in self.steps]

    def step(self, prefix):
        found = [body for name, body in self.steps if name.startswith(prefix)]
        self.assertEqual(len(found), 1, f"{prefix!r}: {self.names}")
        return found[0]

    def test_step_2d_comes_after_2c_and_before_the_staging_branch_moves(self):
        two_c = next(i for i, name in enumerate(self.names) if name.startswith("2c. "))
        self.assertTrue(self.names[two_c + 1].startswith("2d. Seed the sample pages"), self.names[two_c + 1])
        self.assertTrue(self.names[two_c + 2].startswith("3. "), self.names[two_c + 2])
        self.assertIn("#   2d.", self.text.split("name: Staging")[0])

    def test_the_step_takes_before_and_event_only_through_env(self):
        step = self.step("2d. ")
        self.assertIn("BEFORE: ${{ github.event.before }}", step)
        self.assertIn("EVENT: ${{ github.event_name }}", step)
        run_lines = [line for line in step.splitlines() if line.strip().startswith("run:")]
        self.assertEqual([line.strip() for line in run_lines], ["run: python3 .github/scripts/seed_pages.py"])
        self.assertNotIn("${{", "\n".join(run_lines))
        self.assertEqual(len(re.findall(r"\$\{\{", step)), 2, "only the two values, through env")

    def test_the_step_is_neither_conditional_nor_allowed_to_fail_alone(self):
        step = self.step("2d. ")
        self.assertNotIn("if:", step, "the script decides, and says so")
        self.assertNotIn("continue-on-error", step, "the script's own exit code decides whether the job fails")
        self.assertIn("PGSSLMODE: verify-full", step)
        self.assertIn("PGSSLROOTCERT: infra/supabase/supabase-root-2021-ca.crt", step)

    def test_the_install_before_any_key_holds_the_website_and_what_it_uses(self):
        keys = next(i for i, name in enumerate(self.names) if name.startswith("Staging's keys"))
        installs = [(i, body) for i, (_, body) in enumerate(self.steps)
                    if re.search(r"^\s+- run: pnpm install", body, re.MULTILINE)]
        self.assertEqual(len(installs), 1, "one install, and none beside staging's keys")
        index, body = installs[0]
        self.assertLess(index, keys)
        self.assertIn("--frozen-lockfile", body)
        self.assertIn("--filter @hrizzup/database", body)
        self.assertIn('--filter "@hrizzup/web..."', body)
        self.assertNotIn("continue-on-error", body)

    def test_the_script_reads_only_the_values_the_step_gives_it(self):
        with open(SCRIPT, encoding="utf-8") as handle:
            code = handle.read()
        self.assertEqual(sorted(set(re.findall(r'env\.get\("([A-Z_]+)"', code))), ["BEFORE", "EVENT", "GITHUB_STEP_SUMMARY"])
        self.assertNotIn("shell=True", code)
        self.assertNotIn("os.system", code)
        # The only environment it hands on is its own query, never a value it was given.
        self.assertEqual(re.findall(r"os\.environ", code), ["os.environ", "os.environ"])

    def test_usernames_are_the_three_pages(self):
        self.assertEqual(seed_pages.names(), PAGES)


class Hashes(unittest.TestCase):
    """Turborepo's own answer: which files move the database tests' hash. Never a stand-in, never a cache."""

    def setUp(self):
        self.assertTrue(
            os.access(TURBO, os.X_OK),
            f"Turborepo isn't installed at {TURBO}: run `pnpm install` first. This check never skips.")
        parent = os.path.realpath(tempfile.mkdtemp(prefix="seed-pages-hash-"))
        self.tree = os.path.join(parent, "tree")
        self.addCleanup(shutil.rmtree, parent, True)
        self.addCleanup(self.remove_worktree)
        run(["git", "worktree", "add", "--detach", "--quiet", self.tree, "HEAD"], cwd=ROOT)
        # This checkout's own uncommitted change to a turbo.json (none in CI), tried before it is committed.
        changes = run(["git", "diff", "HEAD", "--binary", "--no-ext-diff", "--no-color",
                       "--src-prefix=a/", "--dst-prefix=b/", "--", "*turbo.json"], cwd=ROOT).stdout
        if changes:
            run(["git", "apply", "-"], cwd=self.tree, stdin=changes)

    def remove_worktree(self):
        subprocess.run(["git", "worktree", "remove", "--force", self.tree], cwd=ROOT, capture_output=True)

    def hash(self):
        env = {key: value for key, value in os.environ.items() if not key.startswith("TURBO_")}
        env.update(TURBO_TELEMETRY_DISABLED="1", DO_NOT_TRACK="1")
        done = run([TURBO, "run", "test:db", "--filter=@hrizzup/database", "--dry=json", "--cache=local:,remote:",
                    "--no-update-notifier"], cwd=self.tree, env=env)
        try:
            tasks = {task["taskId"]: task["hash"] for task in json.loads(done.stdout)["tasks"]}
        except (ValueError, KeyError) as error:
            raise AssertionError(f"turbo's dry run didn't print its tasks as JSON ({error}):\n{done.stdout[:500]}") from error
        self.assertIn("@hrizzup/database#test:db", tasks, "the database tests have no `test:db` task")
        return tasks["@hrizzup/database#test:db"]

    def change(self, path):
        full = os.path.join(self.tree, path)
        self.assertTrue(os.path.exists(full), f"{path} isn't in HEAD: commit it before this check can try it")
        with open(full, "a", encoding="utf-8") as handle:
            handle.write("\n// seed-pages: a change to this file\n")

    def test_a_change_to_a_page_file_or_the_seed_moves_the_database_tests_hash(self):
        before = self.hash()
        for path in ("product/web/scripts/pages/pim.ts", "product/web/scripts/pages/elements-250.ts",
                     "product/web/scripts/seed/core.ts", "product/web/scripts/seed/plan.ts",
                     "product/web/scripts/seed-pages.ts"):
            self.change(path)
            after = self.hash()
            self.assertNotEqual(before, after, f"a change to {path} must re-run the database tests (T14 imports it)")
            before = after

    def test_a_change_outside_the_seed_leaves_the_hash_alone(self):
        before = self.hash()
        self.change("product/web/lib/env.ts")
        self.assertEqual(before, self.hash(), "the database tests don't read the website's own files")

    def test_it_can_fail_without_the_inputs_the_root_turbo_json_lists(self):
        path = os.path.join(self.tree, "turbo.json")
        with open(path, encoding="utf-8") as handle:
            config = json.load(handle)
        inputs = config["tasks"]["test:db"]["inputs"]
        kept = [item for item in inputs if "product/web/scripts" not in item]
        self.assertLess(len(kept), len(inputs), "the root turbo.json lists no input under product/web/scripts")
        config["tasks"]["test:db"]["inputs"] = kept
        with open(path, "w", encoding="utf-8") as handle:
            json.dump(config, handle, indent=2)
        before = self.hash()
        self.change("product/web/scripts/pages/pim.ts")
        self.assertEqual(before, self.hash(),
                         "without the inputs a page-file change doesn't move the hash: it is those lines that carry it")


if __name__ == "__main__":
    unittest.main()
