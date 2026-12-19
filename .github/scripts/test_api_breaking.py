"""Tests for api_breaking.py: the public API's breaking-change check (PLAN.md step 3.5a).

With oasdiff at hand ($OASDIFF, or on the PATH: Quick checks install it), they also prove the real
thing: renaming or removing a v1 field, or removing a call, fails; adding a call or an optional
field passes. Without it (this Mac, usually), those are skipped.

A call in beta (`x-stability-level: beta`; docs/social/build.md, D9 and 7.12) may change within v1:
the pure tests (`newly_beta`, `strip_beta` and the order of the check, with a stand-in for oasdiff)
run everywhere; the ones with the real oasdiff run on GitHub.
"""
import copy
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest

import api_breaking

ROOT = api_breaking.ROOT


def published():
    with open(os.path.join(ROOT, api_breaking.FILE), encoding="utf-8") as f:
        return json.load(f)


class Decisions(unittest.TestCase):
    def test_on_github_a_missing_oasdiff_fails(self):
        env = {"GITHUB_ACTIONS": "true", "PATH": ""}
        self.assertEqual(api_breaking.main([], environ=env), 1)

    def test_on_this_mac_a_missing_oasdiff_skips(self):
        self.assertEqual(api_breaking.main([], environ={"PATH": ""}), 0)

    def test_before_main_has_a_file_there_is_nothing_to_compare(self):
        env = {"OASDIFF": "/bin/false"}
        self.assertEqual(api_breaking.main(["--main", "no-such-ref-at-all"], environ=env), 0)


def small(paths, schemas=None):
    """A small OpenAPI document with these paths (and components, if any)."""
    return {"openapi": "3.1.0", "info": {"title": "T", "version": "1"}, "paths": paths,
            "components": {"schemas": schemas if schemas is not None else {"Shared": {"type": "string"}}}}


def operation(name, beta=False, level=None):
    """One operation, answering an object with its own name as a field."""
    answer = {"type": "object", "properties": {name: {"type": "string"}}, "required": [name]}
    one = {"operationId": name,
           "responses": {"200": {"description": "ok", "content": {"application/json": {"schema": answer}}}}}
    if beta:
        one["x-stability-level"] = "beta"
    elif level:
        one["x-stability-level"] = level
    return one


# A stand-in for oasdiff that says "nothing breaks" whatever it's asked (`true`): for the tests of
# what happens before oasdiff is asked, or of what it's given.
SAYS_FINE = shutil.which("true") or "/usr/bin/true"


class BetaPure(unittest.TestCase):
    """The beta rule's pure parts: no oasdiff needed."""

    def test_a_v1_call_that_gains_the_mark_is_newly_beta(self):
        base = small({"/a": {"get": operation("a")}, "/b": {"get": operation("b")}})
        head = small({"/a": {"get": operation("a", beta=True)}, "/b": {"get": operation("b")}})
        self.assertEqual(api_breaking.newly_beta(base, head), [("get", "/a")])

    def test_it_is_each_method_and_path_pair_and_is_sorted(self):
        base = small({"/b": {"get": operation("b"), "post": operation("bp")},
                      "/a": {"get": operation("a")}})
        head = small({"/b": {"get": operation("b"), "post": operation("bp", beta=True)},
                      "/a": {"get": operation("a", beta=True)}})
        self.assertEqual(api_breaking.newly_beta(base, head), [("get", "/a"), ("post", "/b")])

    def test_a_new_beta_call_that_main_does_not_have_is_never_newly_beta(self):
        base = small({"/a": {"get": operation("a")}})
        head = small({"/a": {"get": operation("a")}, "/s": {"get": operation("s", beta=True)}})
        self.assertEqual(api_breaking.newly_beta(base, head), [])
        # Nor is a second method on a path that main has: that pair is new too.
        head = small({"/a": {"get": operation("a"), "post": operation("ap", beta=True)}})
        self.assertEqual(api_breaking.newly_beta(base, head), [])

    def test_a_call_that_was_beta_and_stays_beta_or_loses_the_mark_is_not_newly_beta(self):
        base = small({"/s": {"get": operation("s", beta=True)}})
        self.assertEqual(api_breaking.newly_beta(base, base), [])
        self.assertEqual(api_breaking.newly_beta(base, small({"/s": {"get": operation("s")}})), [])
        self.assertEqual(api_breaking.newly_beta(base, small({})), [])

    def test_only_beta_is_the_mark_and_only_operations_count(self):
        base = small({"/a": {"get": operation("a")}})
        head = small({"/a": {"get": operation("a", level="stable")}})
        self.assertEqual(api_breaking.newly_beta(base, head), [])
        base = small({"/a": {"parameters": [], "get": operation("a")}})
        head = small({"/a": {"parameters": [{"x-stability-level": "beta"}], "get": operation("a")}})
        self.assertEqual(api_breaking.newly_beta(base, head), [])

    def test_the_check_refuses_a_v1_call_newly_marked_before_it_asks_oasdiff(self):
        base = small({"/a": {"get": operation("a")}})
        head = small({"/a": {"get": operation("a", beta=True)}})
        # `true` would say "fine" if it were asked: the refusal comes first.
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(head))
        self.assertEqual(code, 1)
        self.assertIn("GET /a", said)
        self.assertIn("v1", said)
        self.assertIn("v2", said)

    def test_the_refusal_names_every_call(self):
        base = small({"/a": {"get": operation("a")}, "/b": {"post": operation("b")}})
        head = small({"/a": {"get": operation("a", beta=True)}, "/b": {"post": operation("b", beta=True)}})
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(head))
        self.assertEqual(code, 1)
        self.assertIn("GET /a", said)
        self.assertIn("POST /b", said)

    def test_a_new_beta_call_passes_the_whole_check(self):
        base = small({"/a": {"get": operation("a")}})
        head = small({"/a": {"get": operation("a")}, "/s": {"get": operation("s", beta=True)}})
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(head))
        self.assertEqual((code, said), (0, ""))

    def test_any_other_stability_level_is_refused_before_oasdiff_is_asked(self):
        base = small({"/a": {"get": operation("a")}})
        for level in ("draft", "alpha", "stable", "Beta"):
            # On a v1 call, and on a call new to the file: oasdiff skips the changes to a draft or
            # alpha call, so either would change unchecked.
            heads = {"/a": small({"/a": {"get": operation("a", level=level)}}),
                     "/s": small({"/a": {"get": operation("a")}, "/s": {"get": operation("s", level=level)}})}
            for path, head in heads.items():
                with self.subTest(level=level, path=path):
                    code, said = api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(head))
                    self.assertEqual(code, 1, said)
                    self.assertIn(f"GET {path}: {json.dumps(level)}", said)
                    self.assertIn("x-stability-level", said)

    def test_other_levels_are_found_by_method_and_path_with_the_level(self):
        head = small({"/b": {"get": operation("b", level="draft"), "post": operation("bp", beta=True)},
                      "/a": {"get": operation("a", level="alpha")},
                      "/c": {"get": operation("c")}})
        self.assertEqual(api_breaking.other_levels(head),
                         [("get", "/a", "alpha"), ("get", "/b", "draft")])
        self.assertEqual(api_breaking.other_levels(small({"/a": {"get": operation("a", beta=True)}})), [])

    def test_a_value_that_is_not_text_is_another_level_too(self):
        head = small({"/a": {"get": operation("a")}})
        head["paths"]["/a"]["get"]["x-stability-level"] = None
        self.assertEqual(api_breaking.other_levels(head), [("get", "/a", None)])
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(small({"/a": {"get": operation("a")}})),
                                          json.dumps(head))
        self.assertEqual(code, 1, said)

    def test_a_newly_marked_call_and_another_level_are_both_said(self):
        base = small({"/a": {"get": operation("a")}, "/b": {"get": operation("b")}})
        head = small({"/a": {"get": operation("a", beta=True)}, "/b": {"get": operation("b", level="draft")}})
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(head))
        self.assertEqual(code, 1)
        self.assertIn("GET /a", said)
        self.assertIn('GET /b: "draft"', said)

    def test_a_file_that_is_not_json_fails(self):
        code, said = api_breaking.verdict(SAYS_FINE, "{", "{}")
        self.assertEqual(code, 1)
        self.assertIn("JSON", said)

    def test_strip_beta_removes_beta_operations_and_paths_left_with_none(self):
        doc = small({
            "/a": {"get": operation("a")},
            "/s": {"get": operation("s", beta=True)},
            "/m": {"get": operation("mg", beta=True), "post": operation("mp")},
            "/p": {"parameters": [{"name": "id"}], "get": operation("pg", beta=True)},
            "/q": {"parameters": [{"name": "id"}], "get": operation("qg"), "post": operation("qp", beta=True)},
        })
        stripped = api_breaking.strip_beta(doc)
        self.assertEqual(sorted(stripped["paths"]), ["/a", "/m", "/q"])
        self.assertEqual(list(stripped["paths"]["/m"]), ["post"])
        self.assertEqual(list(stripped["paths"]["/q"]), ["parameters", "get"])
        self.assertEqual(stripped["paths"]["/a"], doc["paths"]["/a"])
        self.assertNotIn("x-stability-level", json.dumps(stripped))

    def test_strip_beta_keeps_components_whatever_they_hold(self):
        schemas = {"Thing": {"type": "object", "properties": {"id": {"type": "string"}}},
                   "Only": {"$ref": "#/components/schemas/Thing"}}
        doc = small({"/s": {"get": operation("s", beta=True)}}, schemas)
        stripped = api_breaking.strip_beta(doc)
        self.assertEqual(stripped["paths"], {})
        self.assertEqual(stripped["components"], {"schemas": schemas})
        # Components may even hold a mark: they aren't operations, so they stay.
        doc = small({}, {"X": {"x-stability-level": "beta"}})
        self.assertEqual(api_breaking.strip_beta(doc)["components"], doc["components"])

    def test_strip_beta_leaves_the_document_it_was_given_as_it_was(self):
        doc = small({"/s": {"get": operation("s", beta=True)}, "/a": {"get": operation("a")}})
        before = copy.deepcopy(doc)
        api_breaking.strip_beta(doc)
        self.assertEqual(doc, before)

    def test_what_oasdiff_is_given_has_no_beta_operation_in_either_file(self):
        base = small({"/a": {"get": operation("a")}, "/s": {"get": operation("s", beta=True)},
                      "/gone": {"get": operation("gone", beta=True)}})
        head = small({"/a": {"get": operation("a")}, "/s": {"get": operation("s2", beta=True)},
                      "/new": {"get": operation("new", beta=True)}})
        with tempfile.TemporaryDirectory() as folder:
            tool = os.path.join(folder, "stand-in-oasdiff")
            with open(tool, "w", encoding="utf-8") as f:
                f.write(f"#!{sys.executable}\n"
                        "import json, sys\n"
                        "files = [json.load(open(path)) for path in sys.argv[2:4]]\n"
                        "print(json.dumps({'args': sys.argv[1:2] + sys.argv[4:],"
                        " 'paths': [sorted(f['paths']) for f in files],"
                        " 'marked': any('x-stability-level' in json.dumps(f['paths']) for f in files)}))\n")
            os.chmod(tool, os.stat(tool).st_mode | stat.S_IXUSR)
            code, said = api_breaking.verdict(tool, json.dumps(base), json.dumps(head))
        self.assertEqual(code, 0, said)
        given = json.loads(said)
        self.assertEqual(given["paths"], [["/a"], ["/a"]])
        self.assertFalse(given["marked"])
        # And oasdiff is asked exactly as before: to fail on warnings too.
        self.assertEqual(given["args"], ["breaking", "--fail-on", "WARN", "--format", "text"])

    def test_the_whole_run_over_a_repository_refuses_a_newly_marked_call_and_lets_a_new_one_pass(self):
        base = small({"/a": {"get": operation("a")}})
        refused = small({"/a": {"get": operation("a", beta=True)}})
        allowed = small({"/a": {"get": operation("a")}, "/s": {"get": operation("s", beta=True)}})
        with tempfile.TemporaryDirectory() as root:
            git = ["git", "-c", "user.name=Test", "-c", "user.email=test@example.test",
                   "-c", "commit.gpgsign=false"]
            target = os.path.join(root, api_breaking.FILE)
            os.makedirs(os.path.dirname(target))
            with open(target, "w", encoding="utf-8") as f:
                json.dump(base, f)
            subprocess.run(["git", "init", "-q"], cwd=root, check=True)
            subprocess.run(["git", "add", "-A"], cwd=root, check=True)
            subprocess.run(git + ["commit", "-q", "-m", "base"], cwd=root, check=True)
            env = {"OASDIFF": SAYS_FINE}
            for head, want in ((refused, 1), (allowed, 0), (base, 0)):
                with open(target, "w", encoding="utf-8") as f:
                    json.dump(head, f)
                self.assertEqual(api_breaking.main(["--main", "HEAD"], environ=env, root=root), want)


TOOL = api_breaking.oasdiff()


@unittest.skipUnless(TOOL, "oasdiff isn't here (Quick checks install it)")
class WithOasdiff(unittest.TestCase):
    """The v1 rules with the real oasdiff, on the file's own non-beta calls (`GET /health` and
    `GET /me`)."""

    def verdict(self, change, base_change=None):
        base = published()
        if base_change:
            base_change(base)
        head = copy.deepcopy(base)
        change(head)
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "head.json")
            with open(path, "w", encoding="utf-8") as f:
                json.dump(head, f)
            return api_breaking.breaking(TOOL, json.dumps(base), path)

    def me_answer(self, doc):
        return doc["paths"]["/me"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]

    def test_the_file_unchanged_passes(self):
        self.assertEqual(self.verdict(lambda doc: None)[0], 0)

    def test_renaming_an_answers_field_fails(self):
        def rename(doc):
            schema = self.me_answer(doc)
            schema["properties"]["displayName"] = schema["properties"].pop("name")
            schema["required"] = ["displayName" if r == "name" else r for r in schema["required"]]
        code, said = self.verdict(rename)
        self.assertNotEqual(code, 0, said)

    def test_removing_an_input_fails(self):
        def add_input(doc):
            doc["paths"]["/health"]["get"]["parameters"] = [
                {"name": "verbose", "in": "query", "required": False, "schema": {"type": "string"}}]

        def remove(doc):
            doc["paths"]["/health"]["get"]["parameters"] = []
        self.assertNotEqual(self.verdict(remove, add_input)[0], 0)

    def test_removing_a_call_fails(self):
        self.assertNotEqual(self.verdict(lambda doc: doc["paths"].pop("/me"))[0], 0)
        self.assertNotEqual(self.verdict(lambda doc: doc["paths"].pop("/health"))[0], 0)

    def test_adding_a_call_or_an_answers_field_passes(self):
        def add(doc):
            # A call v1 doesn't have: an addition, never a change.
            self.assertNotIn("/me/details", doc["paths"])
            doc["paths"]["/me/details"] = copy.deepcopy(doc["paths"]["/me"])
            self.me_answer(doc)["properties"]["total"] = {"type": "integer"}
        code, said = self.verdict(add)
        self.assertEqual(code, 0, said)


@unittest.skipUnless(TOOL, "oasdiff isn't here (Quick checks install it)")
class BetaWithOasdiff(unittest.TestCase):
    """The beta rule through the whole check, with the real oasdiff: the file as it is, plus a call
    in beta made from a real operation of it."""

    STORY = "/social/beta-example"

    def story(self, mark=True):
        one = copy.deepcopy(published()["paths"]["/me"]["get"])
        one["operationId"] = "social.example.get"
        if mark:
            one["x-stability-level"] = "beta"
        return one

    def with_story(self, mark=True, change=None):
        """The published file plus the beta call, which `change` may then change."""
        doc = published()
        doc["paths"][self.STORY] = {"get": self.story(mark)}
        if change:
            change(doc)
        return doc

    def verdict(self, base, head):
        return api_breaking.verdict(TOOL, json.dumps(base), json.dumps(head))

    def test_a_new_beta_call_passes(self):
        code, said = self.verdict(published(), self.with_story())
        self.assertEqual(code, 0, said)

    def test_a_beta_calls_change_passes(self):
        def change(doc):
            one = doc["paths"][self.STORY]["get"]
            one["parameters"] = []
            schema = one["responses"]["200"]["content"]["application/json"]["schema"]
            schema["properties"].pop(next(iter(schema["properties"])))
            one["responses"].pop("503", None)
        code, said = self.verdict(self.with_story(), self.with_story(change=change))
        self.assertEqual(code, 0, said)

    def test_a_beta_calls_removal_passes(self):
        code, said = self.verdict(self.with_story(), published())
        self.assertEqual(code, 0, said)

    def test_unmarking_a_beta_call_passes(self):
        code, said = self.verdict(self.with_story(), self.with_story(mark=False))
        self.assertEqual(code, 0, said)

    def test_a_v1_call_newly_marked_fails_and_names_it(self):
        head = published()
        head["paths"]["/me"]["get"]["x-stability-level"] = "beta"
        code, said = self.verdict(published(), head)
        self.assertEqual(code, 1)
        self.assertIn("GET /me", said)

    def test_a_v1_change_still_fails_with_a_beta_call_in_both_files(self):
        def rename(doc):
            schema = doc["paths"]["/me"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]
            schema["properties"]["displayName"] = schema["properties"].pop("name")
            schema["required"] = ["displayName" if r == "name" else r for r in schema["required"]]
        code, said = self.verdict(self.with_story(), self.with_story(change=rename))
        self.assertNotEqual(code, 0, said)
        self.assertIn("v1", said)
        self.assertNotIn("social/beta-example", said)

    def test_a_v1_call_removed_still_fails_with_a_beta_call_in_both_files(self):
        code, said = self.verdict(self.with_story(), self.with_story(change=lambda doc: doc["paths"].pop("/me")))
        self.assertNotEqual(code, 0, said)

    def test_a_v1_call_cannot_hide_behind_the_mark_by_being_marked_and_changed(self):
        def mark_and_change(doc):
            one = doc["paths"]["/me"]["get"]
            one["x-stability-level"] = "beta"
            one["parameters"] = []
        code, said = self.verdict(published(), self.with_story(change=mark_and_change))
        self.assertEqual(code, 1)
        self.assertIn("GET /me", said)

    # Components: a schema both a v1 call and a beta call use is v1's; one only a beta call uses is
    # the beta call's own. oasdiff 1.35.0 reports a change to a component only through a call that
    # uses it, so what's left of a beta call's own schemas is never looked at.
    SCHEMA = {"type": "object",
             "properties": {"id": {"type": "string"}, "title": {"type": "string"}, "note": {"type": "string"}},
             "required": ["id", "title", "note"]}

    def without_note(self):
        less = copy.deepcopy(self.SCHEMA)
        del less["properties"]["note"]
        less["required"] = ["id", "title"]
        return less

    def with_component(self, v1=False, beta=False, story=None):
        """The published file with a `Thing` component, answered by a v1 call and/or a beta one."""
        doc = published()
        doc["components"].setdefault("schemas", {})["Thing"] = copy.deepcopy(story or self.SCHEMA)
        for used, path, name, mark in ((v1, "/v1-example", "example.get", False),
                                       (beta, self.STORY, "social.example.get", True)):
            if used:
                one = copy.deepcopy(published()["paths"]["/me"]["get"])
                one["operationId"] = name
                one["responses"]["200"]["content"]["application/json"]["schema"] = {
                    "$ref": "#/components/schemas/Thing"}
                if mark:
                    one["x-stability-level"] = "beta"
                doc["paths"][path] = {"get": one}
        return doc

    def test_a_component_a_v1_call_and_a_beta_call_share_is_the_v1_calls_so_losing_a_property_fails(self):
        base = self.with_component(v1=True, beta=True)
        head = self.with_component(v1=True, beta=True, story=self.without_note())
        code, said = self.verdict(base, head)
        self.assertEqual(code, 1, said)
        self.assertIn("/v1-example", said)
        self.assertNotIn(self.STORY, said)

    def test_a_component_only_a_beta_call_uses_may_change(self):
        base = self.with_component(beta=True)
        for name, story in (("a property gone", self.without_note()),
                            ("a type changed", {**self.SCHEMA, "properties": {
                                **self.SCHEMA["properties"], "title": {"type": "integer"}}}),
                            ("a value gone", {**self.SCHEMA, "properties": {
                                **self.SCHEMA["properties"], "id": {"enum": ["a"]}}})):
            with self.subTest(name):
                code, said = self.verdict(base, self.with_component(beta=True, story=story))
                self.assertEqual(code, 0, said)

    def test_a_component_only_a_beta_call_uses_may_go_with_it(self):
        head = published()
        self.assertNotIn("Thing", head["components"].get("schemas", {}))
        code, said = self.verdict(self.with_component(beta=True), head)
        self.assertEqual(code, 0, said)
        # And the beta call going while its component stays.
        head = self.with_component(beta=True)
        del head["paths"][self.STORY]
        code, said = self.verdict(self.with_component(beta=True), head)
        self.assertEqual(code, 0, said)

    def test_a_v1_call_that_gains_draft_or_alpha_fails_whatever_else_it_changes(self):
        for level in ("draft", "alpha"):
            with self.subTest(level=level):
                head = published()
                head["paths"]["/me"]["get"]["x-stability-level"] = level
                head["paths"]["/me"]["get"]["parameters"] = []
                code, said = self.verdict(published(), head)
                self.assertEqual(code, 1, said)
                self.assertIn(f"GET /me: {json.dumps(level)}", said)

    def test_the_whole_run_over_a_repository_with_a_real_oasdiff(self):
        with tempfile.TemporaryDirectory() as root:
            git = ["git", "-c", "user.name=Test", "-c", "user.email=test@example.test",
                   "-c", "commit.gpgsign=false"]
            target = os.path.join(root, api_breaking.FILE)
            os.makedirs(os.path.dirname(target))
            with open(target, "w", encoding="utf-8") as f:
                json.dump(self.with_story(), f)
            subprocess.run(["git", "init", "-q"], cwd=root, check=True)
            subprocess.run(["git", "add", "-A"], cwd=root, check=True)
            subprocess.run(git + ["commit", "-q", "-m", "base"], cwd=root, check=True)
            env = {"OASDIFF": TOOL}
            removed = self.with_story()
            del removed["paths"]["/me"]
            marked = self.with_story()
            marked["paths"]["/me"]["get"]["x-stability-level"] = "beta"
            for head, want in ((published(), 0), (self.with_story(mark=False), 0), (self.with_story(), 0),
                               (removed, 1), (marked, 1)):
                with open(target, "w", encoding="utf-8") as f:
                    json.dump(head, f)
                self.assertEqual(api_breaking.main(["--main", "HEAD"], environ=env, root=root), want)


# The 19 operations the one-time allowance names, written out again here, so a call added to or
# dropped from the constant by mistake fails this test, never silently.
THE_NINETEEN = [
    ("get", "/markets"), ("get", "/markets/{id}"), ("get", "/markets/{id}/history"),
    ("get", "/markets/{id}/book"), ("get", "/markets/{id}/trades"), ("get", "/markets/{id}/quote"),
    ("post", "/trades"), ("post", "/orders/cancel"),
    ("get", "/perps"), ("get", "/perps/{id}"), ("get", "/perps/{id}/quote"),
    ("post", "/perps/open"), ("post", "/perps/close"),
    ("get", "/prices/{feed}"), ("get", "/prices/{feed}/history"),
    ("get", "/me/positions"), ("get", "/me/perps"), ("get", "/me/trades"), ("get", "/me/orders"),
]


def retired(method, path):
    """A retired call as a v1 file had it: a path parameter for each {part}, and an optional input
    on a read, so the change tests have an input to remove."""
    one = operation(f"{method}{path}".replace("/", "_").replace("{", "").replace("}", ""))
    parameters = [{"name": part, "in": "path", "required": True, "schema": {"type": "string"}}
                  for part in path.split("/") if part.startswith("{")]
    parameters = [{**p, "name": p["name"].strip("{}")} for p in parameters]
    if method == "get":
        parameters.append({"name": "cursor", "in": "query", "required": False,
                           "schema": {"type": "string"}})
    one["parameters"] = parameters
    return one


def before_the_reset(extra=None):
    """The file as it was before the reset: `GET /health`, `GET /me`, the 19 retired calls, a beta
    call, and `extra` (more paths, by path) if given."""
    paths = {"/health": {"get": operation("health")}, "/me": {"get": operation("me")},
             "/social/beta-example": {"get": operation("beta-example", beta=True)}}
    for method, path in THE_NINETEEN:
        paths.setdefault(path, {})[method] = retired(method, path)
    paths.update(extra or {})
    return small(paths)


def after_the_reset(keep=(), extra=None):
    """The same file with the 19 gone, except those named in `keep` (as (method, path)), and `extra`."""
    doc = before_the_reset(extra)
    for method, path in THE_NINETEEN:
        if (method, path) in keep:
            continue
        del doc["paths"][path][method]
        if not any(m in doc["paths"][path] for m in api_breaking.METHODS):
            del doc["paths"][path]
    return doc


class RetiredPure(unittest.TestCase):
    """The one-time allowance's pure parts: no oasdiff needed."""

    def test_it_names_exactly_the_nineteen_and_nothing_else(self):
        self.assertEqual(len(THE_NINETEEN), 19)
        self.assertEqual(api_breaking.RETIRED_V1_CALLS, frozenset(THE_NINETEEN))
        # Never the calls that stay v1.
        self.assertNotIn(("get", "/health"), api_breaking.RETIRED_V1_CALLS)
        self.assertNotIn(("get", "/me"), api_breaking.RETIRED_V1_CALLS)

    def test_the_documents_given_are_left_as_they_were(self):
        base, head = before_the_reset(), after_the_reset()
        before = (copy.deepcopy(base), copy.deepcopy(head))
        api_breaking.without_retired(base, head)
        self.assertEqual((base, head), before)

    def test_what_main_loses_is_only_the_retired_calls_the_pull_request_lacks(self):
        base = before_the_reset()
        out, left = api_breaking.without_retired(base, after_the_reset())
        self.assertEqual(left, sorted(THE_NINETEEN))
        self.assertEqual(sorted(out["paths"]), ["/health", "/me", "/social/beta-example"])
        self.assertEqual(out["components"], base["components"])
        # One the pull request keeps stays in main's file, to be compared as any v1 call is.
        keep = {("get", "/markets"), ("post", "/perps/open")}
        out, left = api_breaking.without_retired(base, after_the_reset(keep=keep))
        self.assertEqual(left, sorted(set(THE_NINETEEN) - keep))
        self.assertEqual(sorted(out["paths"]), ["/health", "/markets", "/me", "/perps/open",
                                                "/social/beta-example"])
        self.assertEqual(out["paths"]["/markets"], {"get": base["paths"]["/markets"]["get"]})

    def test_a_path_keeps_its_other_operations(self):
        # Main still holds all 19 (the allowance is one-time), and /markets also has a `put`.
        base = before_the_reset()
        base["paths"]["/markets"]["put"] = operation("other")
        out, left = api_breaking.without_retired(base, after_the_reset())
        self.assertEqual(left, sorted(THE_NINETEEN))
        self.assertEqual(list(out["paths"]["/markets"]), ["put"])

    def test_the_allowance_applies_only_while_main_holds_all_nineteen(self):
        # Main already lost one (or any) of them: the reset has happened, so nothing is left out,
        # whatever the pull request's file holds.
        for gone in THE_NINETEEN:
            with self.subTest(gone=gone):
                base = before_the_reset()
                method, path = gone
                del base["paths"][path][method]
                if not any(m in base["paths"][path] for m in api_breaking.METHODS):
                    del base["paths"][path]
                out, left = api_breaking.without_retired(base, after_the_reset())
                self.assertEqual(left, [])
                self.assertEqual(out, base)
        # And main without all of them, with one back as v1 (the later pull request's case).
        base = after_the_reset(keep={("get", "/markets")})
        out, left = api_breaking.without_retired(base, after_the_reset())
        self.assertEqual(left, [])
        self.assertEqual(out, base)
        self.assertIsNot(out, base)

    def test_a_call_that_is_not_named_is_never_left_out(self):
        for method, path in (("get", "/health"), ("get", "/me"), ("post", "/markets"),
                             ("get", "/markets/{id}/comments"), ("get", "/perps/{id}/history"),
                             ("delete", "/trades"), ("get", "/me/keys")):
            with self.subTest(method=method, path=path):
                base = small({path: {method: operation("x")}})
                out, left = api_breaking.without_retired(base, small({}))
                self.assertEqual(left, [])
                self.assertEqual(out, base)

    def test_the_check_gives_oasdiff_main_without_the_retired_calls_and_says_so(self):
        base = before_the_reset()
        head = after_the_reset()
        with tempfile.TemporaryDirectory() as folder:
            tool = os.path.join(folder, "stand-in-oasdiff")
            with open(tool, "w", encoding="utf-8") as f:
                f.write(f"#!{sys.executable}\n"
                        "import json, sys\n"
                        "files = [json.load(open(path)) for path in sys.argv[2:4]]\n"
                        "print(json.dumps([sorted(f['paths']) for f in files]))\n")
            os.chmod(tool, os.stat(tool).st_mode | stat.S_IXUSR)
            code, said = api_breaking.verdict(tool, json.dumps(base), json.dumps(head))
        self.assertEqual(code, 0, said)
        self.assertIn("one-time allowance", said)
        self.assertIn("19 retired v1 calls", said)
        self.assertIn("19 December 2026", said)
        self.assertIn("GET /markets", said)
        self.assertTrue(said.rstrip().endswith('[["/health", "/me"], ["/health", "/me"]]'), said)

    def test_it_says_nothing_of_the_allowance_when_it_was_not_used(self):
        base = small({"/a": {"get": operation("a")}})
        self.assertEqual(api_breaking.verdict(SAYS_FINE, json.dumps(base), json.dumps(base)), (0, ""))

    def test_a_retired_call_newly_marked_beta_is_still_refused(self):
        # Not removed, so not allowed: a v1 call that stays v1 can't become beta (and `true` would
        # say "fine" if the refusal didn't come first).
        head = after_the_reset(keep={("get", "/markets")})
        head["paths"]["/markets"]["get"]["x-stability-level"] = "beta"
        code, said = api_breaking.verdict(SAYS_FINE, json.dumps(before_the_reset()), json.dumps(head))
        self.assertEqual(code, 1)
        self.assertIn("GET /markets", said)


@unittest.skipUnless(TOOL, "oasdiff isn't here (Quick checks install it)")
class RetiredWithOasdiff(unittest.TestCase):
    """The one-time allowance through the whole check, with the real oasdiff."""

    def verdict(self, base, head):
        return api_breaking.verdict(TOOL, json.dumps(base), json.dumps(head))

    def test_without_the_allowance_removing_them_would_fail(self):
        # The control: what oasdiff alone says of the same two files, so the tests below prove the
        # allowance and not a file oasdiff happens to like.
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "head.json")
            with open(path, "w", encoding="utf-8") as f:
                json.dump(api_breaking.strip_beta(after_the_reset()), f)
            code, said = api_breaking.breaking(
                TOOL, json.dumps(api_breaking.strip_beta(before_the_reset())), path)
        self.assertNotEqual(code, 0, said)

    def test_removing_exactly_those_nineteen_passes(self):
        code, said = self.verdict(before_the_reset(), after_the_reset())
        self.assertEqual(code, 0, said)

    def test_removing_only_some_of_them_passes_and_the_others_staying_is_compared_as_before(self):
        keep = {("get", "/markets"), ("post", "/trades"), ("get", "/perps/{id}")}
        self.assertEqual(self.verdict(before_the_reset(), after_the_reset(keep=keep))[0], 0)

    def test_removing_any_other_non_beta_call_still_fails(self):
        for path in ("/health", "/me"):
            with self.subTest(path=path):
                head = after_the_reset()
                del head["paths"][path]
                code, said = self.verdict(before_the_reset(), head)
                self.assertNotEqual(code, 0, said)
                self.assertIn(path, said)

    def test_a_call_that_looks_like_one_of_them_but_is_not_named_still_fails(self):
        # Not one of the nineteen: another method on a named path, and a new path of the same family.
        extra = {"/markets/{id}/comments": {"get": retired("get", "/markets/{id}/comments")},
                 "/perps/{id}/history": {"get": retired("get", "/perps/{id}/history")}}
        base = before_the_reset(extra)
        base["paths"]["/markets"]["put"] = retired("put", "/markets")
        for gone in (("get", "/markets/{id}/comments"), ("get", "/perps/{id}/history"), ("put", "/markets")):
            with self.subTest(gone=gone):
                head = after_the_reset(extra=extra)
                head["paths"]["/markets"] = {"put": base["paths"]["/markets"]["put"]}
                method, path = gone
                if method == "put":
                    del head["paths"]["/markets"]
                else:
                    del head["paths"][path]
                code, said = self.verdict(base, head)
                self.assertNotEqual(code, 0, said)
                self.assertIn(path, said)

    def test_changing_one_of_the_nineteen_that_stays_still_fails(self):
        def rename(doc):
            schema = doc["paths"]["/markets"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]
            schema["properties"]["renamed"] = schema["properties"].pop("get_markets")
            schema["required"] = ["renamed"]

        def remove_an_input(doc):
            doc["paths"]["/perps"]["get"]["parameters"] = []

        def new_required_input(doc):
            doc["paths"]["/trades"]["post"]["parameters"] = [
                {"name": "must", "in": "query", "required": True, "schema": {"type": "string"}}]

        for name, path, method, change in (("a renamed answer field", "/markets", "get", rename),
                                           ("a removed input", "/perps", "get", remove_an_input),
                                           ("a new required input", "/trades", "post", new_required_input)):
            with self.subTest(name):
                head = after_the_reset(keep={(method, path)})
                change(head)
                code, said = self.verdict(before_the_reset(), head)
                self.assertNotEqual(code, 0, said)
                self.assertIn(path, said)

    def test_a_retired_call_that_stays_unchanged_passes_beside_the_ones_that_left(self):
        self.assertEqual(self.verdict(before_the_reset(), after_the_reset(keep={("get", "/markets")}))[0], 0)

    def test_removing_them_and_breaking_a_kept_call_in_the_same_change_fails(self):
        head = after_the_reset()
        schema = head["paths"]["/me"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]
        schema["properties"]["renamed"] = schema["properties"].pop("me")
        schema["required"] = ["renamed"]
        code, said = self.verdict(before_the_reset(), head)
        self.assertNotEqual(code, 0, said)
        self.assertIn("/me", said)

    def test_the_allowance_does_nothing_once_main_no_longer_has_them(self):
        # Main already without them: a pull request that brings one back is an addition; and the
        # next removal of another call still fails.
        base = after_the_reset()
        self.assertEqual(self.verdict(base, base)[0], 0)
        self.assertEqual(self.verdict(base, before_the_reset())[0], 0)
        head = copy.deepcopy(base)
        del head["paths"]["/me"]
        self.assertNotEqual(self.verdict(base, head)[0], 0)


    def test_a_retired_call_brought_back_as_v1_on_main_cannot_be_removed_by_a_later_pull_request(self):
        # The allowance is one-time. The reset removed the 19; a later pull request brought one of
        # them back as v1 (an addition, so it passed); main now holds that one, not all 19; and the
        # pull request that removes it again must fail, as the removal of any v1 call does.
        after = after_the_reset()
        main_now = after_the_reset(keep={("get", "/markets")})
        self.assertEqual(self.verdict(after, main_now)[0], 0)
        code, said = self.verdict(main_now, after)
        self.assertNotEqual(code, 0, said)
        self.assertIn("/markets", said)
        # Whichever of the 19 it was, and several of them back at once.
        for pair in THE_NINETEEN:
            with self.subTest(pair=pair):
                code, said = self.verdict(after_the_reset(keep={pair}), after)
                self.assertNotEqual(code, 0, said)
                self.assertIn(pair[1], said)
        some = {("get", "/markets"), ("post", "/trades"), ("get", "/perps/{id}")}
        self.assertNotEqual(self.verdict(after_the_reset(keep=some), after)[0], 0)


class TheFileItself(unittest.TestCase):
    def test_it_holds_no_admin_sign_in_or_key_making_call(self):
        paths = published()["paths"]
        for path in paths:
            with self.subTest(path=path):
                self.assertFalse(path.startswith(("/admin", "/auth", "/me/keys")))

    def test_it_is_in_the_repository(self):
        tracked = subprocess.run(["git", "ls-files", "--error-unmatch", api_breaking.FILE],
                                 cwd=ROOT, capture_output=True)
        self.assertEqual(tracked.returncode, 0)


if __name__ == "__main__":
    unittest.main()
