#!/usr/bin/env python3
"""Fails a pull request that breaks a call of the public API's v1 (PLAN.md step 3.5a).

    python3 .github/scripts/api_breaking.py --main origin/main

The public API's OpenAPI file (product/packages/api/openapi.json) is made from the contract and
kept in the repository; the contract's own tests fail when it's stale. This compares main's file
with the pull request's using oasdiff (pinned in tools.py), and fails on anything oasdiff counts
as breaking, warnings included: a call, field or value removed or renamed, a type changed, a new
required input, an answer's field made optional. Within v1, only additions: new calls, new
optional inputs, new fields (docs/research/public-api.md, section 2.6). Anything else is v2,
served beside v1.

A call in beta (`x-stability-level: beta`, which the contract's own code writes; social's calls
while it's built, docs/social/build.md sections 2 (D9) and 7.12) may change within v1. The order:
refuse a call that main has without the mark and the pull request marks (it's v1 already, so it
stays v1), and any other stability level (oasdiff skips draft and alpha calls), then leave beta
operations out of both files, then oasdiff as before, then its verdict.
A call new to the file may be beta from the start; removing the mark makes the call v1, which only
adds.

One allowance, once: the founder's decision of 19 December 2026 (the decision card in the reset's
project thread) lets the v1 calls of the retired product leave the public API, since the API never
had an outside user. RETIRED_V1_CALLS names them, exactly: main's file is read without them, and
only when the pull request's file doesn't have them either, so removing them passes, while changing
one that stays is checked as before, and removing any other call still fails. It applies only while
main's file still holds all 19: once main lacks any one of them the allowance does nothing for good,
so a later pull request that brings one of those calls back as v1 can't then remove it, and a later
pull request may delete the allowance.

On GitHub's Quick checks oasdiff must be there (the job installs it); on this Mac, without it,
the check says so and skips. Before main has a file there's nothing to compare. Python's
standard library only.
"""
import argparse
import copy
import json
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FILE = "product/packages/api/openapi.json"
BETA_MARK = "x-stability-level"
BETA = "beta"
# The keys of a path item that are operations (OpenAPI 3.1); the others (parameters, summary,
# servers) belong to the path.
METHODS = ("get", "put", "post", "delete", "options", "head", "patch", "trace")

# The one-time allowance, by (method, path) as the operations are in main's file: the founder's
# decision of 19 December 2026 (the decision card in the reset's project thread): the v1 calls of
# the retired product leave once, since the API never had an outside user. Exactly the 19 non-beta
# operations of the retired markets, perps, prices and portfolio calls that main's file had when
# the reset began (its other non-beta calls, `GET /health` and `GET /me`, stay v1). Not a pattern:
# a call that isn't named here can never be removed this way.
RETIRED_V1_CALLS = frozenset({
    # markets.*
    ("get", "/markets"),
    ("get", "/markets/{id}"),
    ("get", "/markets/{id}/history"),
    ("get", "/markets/{id}/book"),
    ("get", "/markets/{id}/trades"),
    ("get", "/markets/{id}/quote"),
    ("post", "/trades"),
    ("post", "/orders/cancel"),
    # perps.*
    ("get", "/perps"),
    ("get", "/perps/{id}"),
    ("get", "/perps/{id}/quote"),
    ("post", "/perps/open"),
    ("post", "/perps/close"),
    # prices.*
    ("get", "/prices/{feed}"),
    ("get", "/prices/{feed}/history"),
    # portfolio.*
    ("get", "/me/positions"),
    ("get", "/me/perps"),
    ("get", "/me/trades"),
    ("get", "/me/orders"),
})


def oasdiff(environ=os.environ):
    """Where oasdiff is: $OASDIFF, else on the PATH; None if neither."""
    return environ.get("OASDIFF") or shutil.which("oasdiff")


def mains_file(main, root=ROOT):
    """main's copy of the file, or None before main has one."""
    shown = subprocess.run(["git", "show", f"{main}:{FILE}"], cwd=root, capture_output=True, text=True)
    return shown.stdout if shown.returncode == 0 else None


def is_beta(operation):
    """Whether an operation carries the beta mark."""
    return isinstance(operation, dict) and operation.get(BETA_MARK) == BETA


def operations(doc):
    """Every operation of a document, by (method, path)."""
    found = {}
    paths = doc.get("paths") if isinstance(doc, dict) else None
    for path, item in (paths or {}).items():
        if not isinstance(item, dict):
            continue
        for method in METHODS:
            if method in item:
                found[(method, path)] = item[method]
    return found


def newly_beta(base, head):
    """The (method, path) pairs that are in `base` without the beta mark and in `head` with it, sorted.
    A pair that isn't in `base` is never newly beta: a new call may be beta from the start."""
    before = operations(base)
    after = operations(head)
    return sorted(pair for pair, operation in after.items()
                  if is_beta(operation) and pair in before and not is_beta(before[pair]))


def other_levels(doc):
    """The (method, path, level) of every operation that carries `x-stability-level` set to anything
    but beta, sorted. oasdiff itself skips changes to `draft` and `alpha` operations, so such a mark
    on a v1 call would let it change unchecked."""
    return sorted((method, path, operation[BETA_MARK])
                  for (method, path), operation in operations(doc).items()
                  if isinstance(operation, dict) and BETA_MARK in operation
                  and operation[BETA_MARK] != BETA)


def strip_beta(doc):
    """A copy of the document without its beta operations, and without the paths they leave with no
    operation. Never touches `components` (oasdiff 1.35.0 doesn't report a component that no
    remaining operation uses, so a beta call's own schemas may change or go: the tests hold it to
    that); the document given is left as it was."""
    out = copy.deepcopy(doc)
    paths = out.get("paths") if isinstance(out, dict) else None
    for path in list((paths or {}).keys()):
        item = paths[path]
        if not isinstance(item, dict):
            continue
        dropped = [method for method in METHODS if is_beta(item.get(method))]
        for method in dropped:
            del item[method]
        if dropped and not any(method in item for method in METHODS):
            del paths[path]
    return out


def without_retired(base, head):
    """A copy of main's document without the RETIRED_V1_CALLS that the pull request's document
    doesn't have either, and without the paths they leave with no operation; and the pairs it left
    out, sorted. A retired call the pull request still has stays in, so a change to it is compared
    as for any v1 call. The allowance is one-time: only while main's document still holds all 19 of
    them (once any one is gone from main, the reset has happened, so a call brought back as v1 is
    an ordinary v1 call), otherwise a copy of main's document as it is and nothing left out. The
    documents given are left as they were."""
    if not RETIRED_V1_CALLS <= set(operations(base)):
        return copy.deepcopy(base), []
    out = copy.deepcopy(base)
    kept = operations(head)
    left = []
    paths = out.get("paths") if isinstance(out, dict) else None
    for path in list((paths or {}).keys()):
        item = paths[path]
        if not isinstance(item, dict):
            continue
        dropped = [method for method in METHODS
                   if method in item and (method, path) in RETIRED_V1_CALLS
                   and (method, path) not in kept]
        for method in dropped:
            del item[method]
            left.append((method, path))
        if dropped and not any(method in item for method in METHODS):
            del paths[path]
    return out, sorted(left)


def breaking(tool, base_text, head_path):
    """oasdiff's verdict: (exit code, what it said). Fails on warnings as well as errors."""
    with tempfile.TemporaryDirectory() as folder:
        base = os.path.join(folder, "main.openapi.json")
        with open(base, "w", encoding="utf-8") as f:
            f.write(base_text)
        done = subprocess.run(
            [tool, "breaking", base, head_path, "--fail-on", "WARN", "--format", "text"],
            capture_output=True, text=True)
    return done.returncode, (done.stdout + done.stderr).strip()


def refusal(pairs, main_name):
    """What a pull request that gives v1 calls the beta mark is told."""
    named = "\n".join(f"  {method.upper()} {path}" for method, path in pairs)
    return (f"These calls are v1 in {main_name}'s {FILE} (no beta mark there), and this pull "
            f"request gives them the beta mark ({BETA_MARK}: {BETA}):\n{named}\n\n"
            "A call that is v1 stays v1: within v1, only additions, so it can't become beta. "
            "Remove the mark from each call (`beta: true` in the contract), or, to change the "
            "call, put the change in v2, beside v1. Only a call new to the file may be beta from "
            "the start.")


def other_levels_refusal(found):
    """What a pull request that gives calls a stability level other than beta is told."""
    named = "\n".join(f"  {method.upper()} {path}: {json.dumps(level)}" for method, path, level in found)
    return (f"These calls carry an {BETA_MARK} other than {BETA}:\n{named}\n\n"
            f"Only {BETA} is a mark here: oasdiff skips the changes to a call marked draft or alpha, so "
            "such a mark would let a v1 call change unchecked. Remove the mark (or, for a call "
            f"that isn't v1 yet, use {BETA}).")


def verdict(tool, base_text, head_text, main_name="main"):
    """The whole check on two files' texts: (exit code, what to say). Refuses a call newly marked
    beta before anything else (the tool isn't run), then leaves beta operations out of both files,
    then asks oasdiff, which fails on any break of what's left. Any other stability level on a call
    of the pull request's file is refused too, before oasdiff is asked."""
    try:
        base = json.loads(base_text)
        head = json.loads(head_text)
    except ValueError as error:
        return 1, f"{FILE} isn't JSON, in {main_name} or in this pull request: {error}"
    pairs = newly_beta(base, head)
    found = other_levels(head)
    if pairs or found:
        return 1, "\n\n".join(
            ([refusal(pairs, main_name)] if pairs else [])
            + ([other_levels_refusal(found)] if found else []))
    base, left = without_retired(base, head)
    with tempfile.TemporaryDirectory() as work:
        head_path = os.path.join(work, "head.openapi.json")
        with open(head_path, "w", encoding="utf-8") as f:
            json.dump(strip_beta(head), f)
        code, said = breaking(tool, json.dumps(strip_beta(base)), head_path)
    if code == 0 and left:
        said = (f"The one-time allowance of the founder's decision of 19 December 2026 let "
                f"{len(left)} retired v1 calls leave {main_name}'s {FILE}:\n"
                + "\n".join(f"  {method.upper()} {path}" for method, path in left)
                + (f"\n\n{said}" if said else ""))
    if code != 0:
        said = (f"This breaks a v1 call that {main_name}'s {FILE} has. Within v1, only additions: "
                "new calls, new optional inputs, new fields. Put the change in v2 instead, beside "
                f"v1.\n\n{said}")
    return code, said


def main(argv=None, environ=os.environ, root=ROOT):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--main", default="origin/main", help="main's ref to compare with")
    args = parser.parse_args(argv)
    tool = oasdiff(environ)
    if not tool:
        if environ.get("GITHUB_ACTIONS") == "true":
            print("oasdiff is missing: Quick checks install it (tools.py fetch oasdiff).")
            return 1
        print("oasdiff isn't on this Mac, so the breaking-change check is skipped here; "
              "Quick checks run it on every pull request.")
        return 0
    base = mains_file(args.main, root)
    if base is None:
        print(f"{args.main} has no {FILE} yet: nothing to compare.")
        return 0
    with open(os.path.join(root, FILE), encoding="utf-8") as f:
        head = f.read()
    code, said = verdict(tool, base, head, args.main)
    if code == 0:
        print(f"No v1 call breaks: {FILE} only adds to {args.main}'s.")
        if said:
            print(said)
        return 0
    print(said)
    return 1


if __name__ == "__main__":
    sys.exit(main())
