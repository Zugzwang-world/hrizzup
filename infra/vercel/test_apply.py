"""Tests for apply.py's `--staging-only` firewall guard: offline, with no token and no calls.

    python3 -m unittest discover -s infra/vercel

The guard may change only firewall rules limited to staging's own domains, and nothing that
reaches production (CLAUDE.md, "Production is off-limits to Claude Code").
"""
import contextlib
import copy
import io
import pathlib
import re
import sys
import unittest
from unittest import mock

import apply

HOSTS = {"staging.hrizzup.com"}
WANT = apply.load("firewall.json")


def is_staging(rule):
    return apply.staging_only_rule(rule, HOSTS)


def live_config(with_staging=False):
    """Vercel's live firewall as its API reports it: the repo's production rules with ids, and
    the fields Vercel adds."""
    rules = [dict(copy.deepcopy(r), id=f"rule_{i}", valid=True, validationErrors=None)
             for i, r in enumerate(WANT["rules"]) if with_staging or not is_staging(r)]
    return {
        "id": "waf_1", "version": 7, "changes": [], "projectKey": "key", "ownerId": "team", "updatedAt": "then",
        "firewallEnabled": True,
        "ips": [],
        "managedRules": {name: dict(copy.deepcopy(rule), ruleGroups={}, updatedAt="then")
                         for name, rule in WANT["managedRules"].items()},
        "crs": {"sd": {"active": False, "action": "log"}, "xss": {"active": False, "action": "log"}},
        "rules": rules,
    }


def want(change=None):
    w = copy.deepcopy(WANT)
    if change:
        change(w)
    return w


def staging_rule(w, name="Staging's typed API: no bot challenge"):
    return next(r for r in w["rules"] if r["name"] == name)


class FakeVercel:
    """Answers GETs from a list, in order, records each PUT, and answers PUTs from a list
    (an empty answer is a success)."""

    def __init__(self, gets, put_answers=()):
        self.gets, self.puts, self.put_answers = list(gets), [], list(put_answers)

    def call(self, method, path, body=None, query=None, ok=(200, 201, 204)):
        if method == "GET":
            return 200, self.gets.pop(0)
        if method == "PUT":
            self.puts.append(body)
            return 200, (self.put_answers.pop(0) if self.put_answers else {})
        raise AssertionError(f"unexpected {method} {path}")


class TheRepoRules(unittest.TestCase):
    def test_staging_rules_are_limited_to_staging(self):
        names = [r["name"] for r in WANT["rules"] if is_staging(r)]
        self.assertEqual(names, [
            "Rate limit: staging's typed API calls that send email",
            "Rate limit: staging's typed API",
            "Rate limit: staging's perp jobs",
            "Rate limit: staging's social jobs",
            "Rate limit: staging's API docs",
            "Rate limit: staging's door for people's own AIs",
            "Rate limit: staging's well-known addresses",
            "Rate limit: staging's pages for chat apps",
            "Rate limit: staging's element files and people's files",
            "Rate limit: staging's private addresses",
            "Staging's typed API: no bot challenge",
            "Staging's typed API: the app's writes, no bot challenge",
            "Staging's perp jobs: no bot challenge",
            "Staging's social jobs: no bot challenge",
            "Staging's API docs: no bot challenge",
            "Staging's well-known addresses: no bot challenge",
            "Staging's pages for chat apps: no bot challenge",
            "Staging's element files and people's files: no bot challenge",
        ])

    def test_the_bypasses_come_last_and_after_their_rate_limits(self):
        actions = [r["action"]["mitigate"]["action"] for r in WANT["rules"]]
        self.assertEqual(actions, ["rate_limit"] * 3 + ["bypass"] + ["rate_limit"] * 10 + ["bypass"] * 8)

    def test_every_description_fits_vercels_limit(self):
        # Vercel refuses a rule whose description is longer than 256 characters (HTTP 400).
        for r in WANT["rules"]:
            self.assertLessEqual(len(r.get("description", "")), 256, r["name"])

    def test_the_staging_bypass_covers_reads_only(self):
        conditions = staging_rule(WANT)["conditionGroup"][0]["conditions"]
        self.assertIn({"type": "method", "op": "eq", "value": "GET"}, conditions)

    def test_the_writes_bypass_covers_only_posts_to_stagings_typed_api(self):
        # PLAN.md step 1.6b: the app's writes skip the bot challenge on staging's typed API alone,
        # by POST (every write the contract has), behind the same per-visitor limit as its reads.
        [group] = staging_rule(WANT, "Staging's typed API: the app's writes, no bot challenge")["conditionGroup"]
        self.assertEqual(group["conditions"], [
            {"type": "host", "op": "eq", "value": "staging.hrizzup.com"},
            {"type": "path", "op": "pre", "value": "/api/v1/"},
            {"type": "method", "op": "eq", "value": "POST"},
        ])

    def test_the_perp_jobs_bypass_covers_only_posts_to_stagings_jobs_address(self):
        # PLAN.md step 3.4a: Supabase Cron calls the jobs address from the database, so it skips the
        # bot challenge there alone, by POST, behind its own per-IP limit (the address itself needs
        # the jobs' secret: product/web/app/api/jobs/perps).
        address = {"type": "path", "op": "eq", "value": "/api/jobs/perps"}
        [group] = staging_rule(WANT, "Staging's perp jobs: no bot challenge")["conditionGroup"]
        self.assertEqual(group["conditions"], [
            {"type": "host", "op": "eq", "value": "staging.hrizzup.com"},
            address,
            {"type": "method", "op": "eq", "value": "POST"},
        ])
        limit = staging_rule(WANT, "Rate limit: staging's perp jobs")
        self.assertIn(address, limit["conditionGroup"][0]["conditions"])
        self.assertEqual(limit["action"]["mitigate"]["rateLimit"]["limit"], 30)
        names = [r["name"] for r in WANT["rules"]]
        self.assertLess(names.index("Rate limit: staging's perp jobs"),
                        names.index("Staging's perp jobs: no bot challenge"))

    def test_the_social_jobs_bypass_covers_only_posts_to_stagings_social_jobs_address(self):
        # docs/social/build.md, D7: Supabase Cron calls the social jobs address from the database once a
        # minute, so it skips the bot challenge there alone, by POST, behind its own per-IP limit (the
        # address itself needs the jobs' secret: product/web/app/api/jobs/social). It copies the perp
        # jobs' two rules, with a limit sized for one call a minute.
        address = {"type": "path", "op": "eq", "value": "/api/jobs/social"}
        [group] = staging_rule(WANT, "Staging's social jobs: no bot challenge")["conditionGroup"]
        self.assertEqual(group["conditions"], [
            {"type": "host", "op": "eq", "value": "staging.hrizzup.com"},
            address,
            {"type": "method", "op": "eq", "value": "POST"},
        ])
        limit = staging_rule(WANT, "Rate limit: staging's social jobs")
        self.assertEqual([g["conditions"] for g in limit["conditionGroup"]],
                         [[{"type": "host", "op": "eq", "value": "staging.hrizzup.com"}, address]])
        self.assertEqual(limit["action"]["mitigate"]["rateLimit"]["limit"], 10)
        self.assertEqual(limit["action"]["mitigate"]["rateLimit"]["keys"], ["ip"])
        self.assertEqual(limit["action"]["mitigate"]["rateLimit"]["window"], 60)
        names = [r["name"] for r in WANT["rules"]]
        self.assertLess(names.index("Rate limit: staging's social jobs"),
                        names.index("Staging's social jobs: no bot challenge"))
        # Its own rules, never the perp jobs' address.
        self.assertNotIn({"type": "path", "op": "eq", "value": "/api/jobs/perps"}, group["conditions"])

    def test_the_docs_bypass_covers_only_reads_of_stagings_api_docs(self):
        # PLAN.md step 3.5a: AI tools and bots read the API's docs, llms.txt and llms-full.txt, and
        # (docs/social/build.md, section 7.14) the agents' skill file /skill.md, without a browser, so
        # those skip the bot challenge on staging alone, by GET, behind their own per-IP limit.
        paths = [{"type": "path", "op": "pre", "value": "/docs"},
                 {"type": "path", "op": "eq", "value": "/llms.txt"},
                 {"type": "path", "op": "eq", "value": "/llms-full.txt"},
                 {"type": "path", "op": "eq", "value": "/skill.md"}]
        host = {"type": "host", "op": "eq", "value": "staging.hrizzup.com"}
        bypass = staging_rule(WANT, "Staging's API docs: no bot challenge")["conditionGroup"]
        self.assertEqual([g["conditions"] for g in bypass],
                         [[host, path, {"type": "method", "op": "eq", "value": "GET"}] for path in paths])
        limit = staging_rule(WANT, "Rate limit: staging's API docs")
        self.assertEqual([g["conditions"] for g in limit["conditionGroup"]], [[host, path] for path in paths])
        self.assertEqual(limit["action"]["mitigate"]["rateLimit"]["limit"], 60)
        names = [r["name"] for r in WANT["rules"]]
        self.assertLess(names.index("Rate limit: staging's API docs"),
                        names.index("Staging's API docs: no bot challenge"))

    def limited(self, name, most):
        """The rule is on, and answers 429 to one address after `most` requests in a minute."""
        rule = staging_rule(WANT, name)
        self.assertIs(rule["active"], True)
        self.assertEqual(rule["action"], {"mitigate": {"action": "rate_limit", "rateLimit": {
            "algo": "fixed_window", "window": 60, "limit": most, "keys": ["ip"], "action": "rate_limit"}}})
        return rule

    def limited_and_let_through(self, limit, bypass, most):
        """The conditions of a limit and of the bypass after it, one list for each group."""
        names = [r["name"] for r in WANT["rules"]]
        self.assertLess(names.index(limit), names.index(bypass))
        self.limited(limit, most)
        return [[g["conditions"] for g in staging_rule(WANT, name)["conditionGroup"]] for name in (limit, bypass)]

    def test_the_door_for_peoples_own_ais_has_one_limit_of_its_own(self):
        # Everybody's Claude comes from the same few addresses, so the typed API's 60 a minute would
        # shut them out together. Every other typed call keeps that limit.
        host = {"type": "host", "op": "eq", "value": "staging.hrizzup.com"}
        door = self.limited("Rate limit: staging's door for people's own AIs", 600)
        self.assertEqual([g["conditions"] for g in door["conditionGroup"]],
                         [[host, {"type": "path", "op": "eq", "value": "/api/v1/connect"}]])
        others = self.limited("Rate limit: staging's typed API", 60)
        self.assertEqual([g["conditions"] for g in others["conditionGroup"]],
                         [[host, {"type": "path", "op": "pre", "value": "/api/v1/"},
                           {"type": "path", "op": "neq", "value": "/api/v1/connect"}]])

    def test_the_well_known_bypass_covers_only_reads(self):
        limit, bypass = self.limited_and_let_through(
            "Rate limit: staging's well-known addresses", "Staging's well-known addresses: no bot challenge", 60)
        [group] = limit
        # Vercel's own challenge lives under /.well-known/vercel/, and stays as it is.
        self.assertEqual(group[1:], [{"type": "path", "op": "pre", "value": "/.well-known/"},
                                     {"type": "path", "op": "pre", "neg": True, "value": "/.well-known/vercel/"}])
        self.assertEqual(bypass, [group + [{"type": "method", "op": "eq", "value": "GET"}]])

    def test_chat_apps_get_peoples_pages_and_nothing_else(self):
        # They read a page once to draw its preview. Anybody can claim their name, so it opens only
        # what any visitor with the link sees anyway: never the studio, a call, sign-in or a file.
        [limit], [bypass] = self.limited_and_let_through(
            "Rate limit: staging's pages for chat apps", "Staging's pages for chat apps: no bot challenge", 300)
        self.assertEqual(bypass, limit + [{"type": "method", "op": "inc", "value": ["GET", "HEAD"]}])
        _, agent, path = limit
        # Word for word: one name more, or one word less, lets somebody else in.
        self.assertEqual(agent, {"type": "user_agent", "op": "re", "value": (
            "WhatsApp|facebookexternalhit|TelegramBot|Twitterbot|Slackbot|Slack-ImgProxy|Discordbot|LinkedInBot"
            "|SkypeUriPreview|Viber")})
        self.assertEqual(path, {"type": "path", "op": "re", "value": (
            "^/(?!(?:api|auth|connect|console|studio|sandbox|docs|embed|files|print|sign-in-test)(?:/|$))"
            "[A-Za-z0-9][A-Za-z0-9_-]*(?:/[A-Za-z0-9_-]+){0,2}(?:/share\\.jpg)?/?$")})
        for name in ("WhatsApp/2.24.6 A", "TelegramBot (like TwitterBot)", "facebookexternalhit/1.1;line-poker/1.0",
                     "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) "
                     "Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
                     "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
                     "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)"):
            self.assertRegex(name, re.compile(agent["value"], re.I))
        for name in ("Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
                     "curl/8.5.0", "python-requests/2.32", "GPTBot/1.2", "Googlebot/2.1", ""):
            self.assertNotRegex(name, re.compile(agent["value"], re.I))
        for open_to_them in ("/mali", "/mali/", "/mali/recipes", "/mali/share.jpg", "/link/3fQ", "/link/3fQ/recipes",
                             "/link/3fQ/share.jpg", "/gift/3fQ/share.jpg", "/apiary", "/studio_nine", "/filesystem"):
            self.assertRegex(open_to_them, re.compile(path["value"], re.I))
        for shut in ("/", "/api", "/api/v1/connect", "/api/studio/pages", "/auth/callback", "/console/social", "/studio",
                     "/studio/try/sheet", "/sandbox/remix", "/docs/rules", "/embed/small/a/1/index.html", "/files/f_a/760",
                     "/print/stage", "/print/flyer", "/connect",
                     "/sign-in-test", "/API/v1/social", "/mali/../api/v1/x", "/.well-known/x", "/mali/a.json", "//api/v1",
                     "/_next/image", "/_vercel/image", "/%61pi/v1/x", "/api;/v1"):
            self.assertNotRegex(shut, re.compile(path["value"], re.I))
        # A new folder of the site isn't a person's page: whoever adds one decides here whether chat apps may read it.
        app = pathlib.Path(__file__).parents[2] / "product/web/app"
        routes = {f.name for f in app.iterdir() if f.is_dir() and not f.name.startswith(("(", "[", "_", "."))}
        routes |= {f.name for group in app.glob("(*)") for f in group.iterdir() if f.is_dir()}
        read = {name for name in routes if re.search(path["value"], f"/{name}", re.I)}
        self.assertLessEqual(read, {"home", "start", "market", "privacy", "terms", "link", "gift", "meet"})

    def test_files_open_to_everybody_need_no_pass(self):
        # A sealed element sends no cookies, so it can't show the pass its visitor got from a challenge; and
        # an iPhone's reader for sound and film can't get one. Two folders of files, and only to be read.
        limit, bypass = self.limited_and_let_through(
            "Rate limit: staging's element files and people's files",
            "Staging's element files and people's files: no bot challenge", 3000)
        host = {"type": "host", "op": "eq", "value": "staging.hrizzup.com"}
        self.assertEqual(limit, [[host, {"type": "path", "op": "pre", "value": path}] for path in ("/embed/", "/files/")])
        self.assertEqual(bypass, [group + [{"type": "method", "op": "inc", "value": ["GET", "HEAD"]}] for group in limit])

    def test_private_addresses_are_limited_for_everybody(self):
        limit = self.limited("Rate limit: staging's private addresses", 1200)
        self.assertEqual([g["conditions"][1:] for g in limit["conditionGroup"]],
                         [[{"type": "path", "op": "pre", "value": path}] for path in ("/link/", "/gift/", "/meet/")])

    def test_stagings_typed_api_keeps_its_limits_ahead_of_its_bypasses(self):
        names = [r["name"] for r in WANT["rules"]]
        for limit in ("Rate limit: staging's typed API calls that send email", "Rate limit: staging's typed API"):
            for bypass in ("Staging's typed API: no bot challenge",
                           "Staging's typed API: the app's writes, no bot challenge"):
                self.assertLess(names.index(limit), names.index(bypass), f"{limit} before {bypass}")

    def test_typed_api_calls_that_send_email_have_the_email_routes_limit(self):
        # Blueprint section 9: every route that sends email is limited to 5 requests a minute per IP.
        email = staging_rule(WANT, "Rate limit: routes that send email")["action"]["mitigate"]["rateLimit"]
        rule = staging_rule(WANT, "Rate limit: staging's typed API calls that send email")
        self.assertEqual(rule["action"]["mitigate"]["rateLimit"], email)
        self.assertIn({"type": "path", "op": "pre", "value": "/api/v1/auth/email/"},
                      rule["conditionGroup"][0]["conditions"])


class TheChange(unittest.TestCase):
    def test_keeps_everything_that_reaches_production_as_it_is(self):
        live = live_config()
        body = apply.staging_firewall(want(), live, HOSTS)
        self.assertEqual([r["name"] for r in body["rules"]], [r["name"] for r in WANT["rules"]])
        for sent, kept in zip(body["rules"], live["rules"]):
            self.assertEqual(sent, {k: v for k, v in kept.items() if k in apply.RULE_FIELDS})
        self.assertNotIn("id", body["rules"][4])
        self.assertEqual(body["crs"], live["crs"])
        self.assertEqual(body["ips"], live["ips"])
        self.assertIs(body["firewallEnabled"], True)
        self.assertEqual(body["managedRules"], {n: {"active": r["active"], "action": r["action"], "ruleGroups": {}}
                                                for n, r in live["managedRules"].items()})
        self.assertEqual(set(body), {"firewallEnabled", "managedRules", "crs", "ips", "rules"})

    def test_sends_nothing_when_already_applied(self):
        self.assertIsNone(apply.staging_firewall(want(), live_config(with_staging=True), HOSTS))

    def test_empty_fields_in_vercels_report_still_count_as_staging(self):
        live = live_config(with_staging=True)
        for name in ("Staging's typed API: no bot challenge", "Staging's typed API: the app's writes, no bot challenge",
                     "Staging's perp jobs: no bot challenge", "Staging's social jobs: no bot challenge",
                     "Staging's API docs: no bot challenge"):
            staging_rule(live, name)["action"]["mitigate"].update(redirect={}, actionDuration="", bypassSystem=None)
        for name in ("Rate limit: staging's typed API calls that send email", "Rate limit: staging's typed API",
                     "Rate limit: staging's perp jobs", "Rate limit: staging's social jobs",
                     "Rate limit: staging's API docs"):
            staging_rule(live, name)["action"]["mitigate"]["rateLimit"]["action"] = None
        self.assertEqual([r["name"] for r in live["rules"] if is_staging(r)],
                         [r["name"] for r in WANT["rules"] if is_staging(r)])
        self.assertEqual(len([r for r in live["rules"] if is_staging(r)]), 18)

    def test_empty_fields_in_vercels_report_are_not_a_change(self):
        live = live_config(with_staging=True)
        for name in ("Staging's typed API: no bot challenge", "Staging's typed API: the app's writes, no bot challenge",
                     "Staging's perp jobs: no bot challenge"):
            staging_rule(live, name)["action"]["mitigate"].update(redirect={}, actionDuration="", bypassSystem=None)
        self.assertIsNone(apply.staging_firewall(want(), live, HOSTS))

    def test_an_updated_staging_rule_keeps_its_id(self):
        def raise_limit(w):
            w["rules"][4]["action"]["mitigate"]["rateLimit"]["limit"] = 90
        body = apply.staging_firewall(want(raise_limit), live_config(with_staging=True), HOSTS)
        self.assertEqual(body["rules"][4]["id"], "rule_4")
        self.assertEqual(body["rules"][4]["action"]["mitigate"]["rateLimit"]["limit"], 90)


class RefusedBecauseItReachesProduction(unittest.TestCase):
    def refused(self, w, live=None):
        with self.assertRaises(SystemExit) as caught:
            apply.staging_firewall(w, live or live_config(), HOSTS)
        return str(caught.exception.code)

    def test_a_production_rule_changed(self):
        def change(w):
            w["rules"][2]["action"]["mitigate"]["rateLimit"]["limit"] = 61
        self.assertIn("reaches production", self.refused(want(change)))

    def test_a_production_rule_removed(self):
        self.refused(want(lambda w: w["rules"].pop(3)))

    def test_production_rules_reordered(self):
        def swap(w):
            w["rules"][2], w["rules"][3] = w["rules"][3], w["rules"][2]
        self.refused(want(swap))

    def test_a_managed_rule_changed(self):
        def change(w):
            w["managedRules"]["bot_protection"]["action"] = "log"
        self.refused(want(change))

    def test_a_condition_group_without_staging_host(self):
        def change(w):
            staging_rule(w)["conditionGroup"].append({"conditions": [{"type": "path", "op": "pre", "value": "/api/v1/"}]})
        self.refused(want(change))

    def test_a_negated_host(self):
        self.refused(want(lambda w: staging_rule(w)["conditionGroup"][0]["conditions"][0].update(neg=True)))

    def test_productions_host(self):
        self.refused(want(lambda w: staging_rule(w)["conditionGroup"][0]["conditions"][0].update(value="hrizzup.com")))

    def test_a_host_matched_by_prefix(self):
        self.refused(want(lambda w: staging_rule(w)["conditionGroup"][0]["conditions"][0].update(op="pre")))

    def test_a_persistent_action(self):
        self.refused(want(lambda w: staging_rule(w)["action"]["mitigate"].update(action="deny", actionDuration="1h")))

    def test_a_bypass_of_the_ddos_mitigations(self):
        self.refused(want(lambda w: staging_rule(w)["action"]["mitigate"].update(bypassSystem=True)))

    def test_a_redirect(self):
        def change(w):
            staging_rule(w)["action"]["mitigate"] = {"action": "redirect", "redirect": {"location": "/", "permanent": False}}
        self.refused(want(change))

    def test_the_firewall_off(self):
        live = live_config()
        live["firewallEnabled"] = False
        self.refused(want(), live)

    def test_a_field_apply_py_does_not_know(self):
        live = live_config()
        live["newSetting"] = True
        self.assertIn("newSetting", self.refused(want(), live))

    def test_a_rule_without_a_name(self):
        self.assertIn("without a name", self.refused(want(lambda w: w["rules"][5].pop("name"))))

    def test_two_rules_with_one_name(self):
        def change(w):
            w["rules"][4]["name"] = w["rules"][5]["name"]
        self.assertIn("more than one rule", self.refused(want(change)))


class TheReadBack(unittest.TestCase):
    def test_ids_and_bookkeeping_do_not_count_as_changes(self):
        before, after = live_config(), live_config(with_staging=True)
        for r in after["rules"]:
            r["id"] = "new_" + r["id"]
            for group in r["conditionGroup"]:
                for c in group["conditions"]:
                    c["neg"] = False
        for r in after["managedRules"].values():
            r["updatedAt"] = "now"
        self.assertEqual(apply.production_parts(after, HOSTS), apply.production_parts(before, HOSTS))

    def test_a_null_neg_and_nested_bookkeeping_do_not_count_as_changes(self):
        before, after = live_config(), live_config(with_staging=True)
        for config, when in ((before, "then"), (after, "now")):
            for r in config["managedRules"].values():
                r["ruleGroups"] = {"group": {"active": True, "updatedAt": when}}
        for r in after["rules"]:
            for group in r["conditionGroup"]:
                for c in group["conditions"]:
                    c["neg"] = None
        self.assertEqual(apply.production_parts(after, HOSTS), apply.production_parts(before, HOSTS))

    def test_a_changed_setting_counts(self):
        after = live_config(with_staging=True)
        after["crs"]["sd"]["active"] = True
        self.assertNotEqual(apply.production_parts(after, HOSTS), apply.production_parts(live_config(), HOSTS))

    def test_the_change_applies_then_checks(self):
        v = FakeVercel([live_config(), live_config(with_staging=True), live_config(with_staging=True)])
        printed = io.StringIO()
        with contextlib.redirect_stdout(printed):
            self.assertEqual(apply.firewall(v, {"id": "prj"}, check_only=True, staging_hosts=HOSTS), [])
        self.assertEqual(len(v.puts), 1)
        self.assertIn("applied the firewall rules limited to staging's domains", printed.getvalue())

    def test_a_production_part_changed_by_vercel_is_put_back(self):
        before, after = live_config(), live_config(with_staging=True)
        after["crs"]["sd"]["active"] = True
        v = FakeVercel([before, after, live_config()])
        with self.assertRaises(SystemExit) as caught:
            apply.firewall(v, {"id": "prj"}, check_only=True, staging_hosts=HOSTS)
        self.assertIn("put back as it was, and reads back so", str(caught.exception.code))
        self.assertEqual(len(v.puts), 2)
        self.assertEqual(v.puts[1]["crs"], before["crs"])
        self.assertEqual([r["name"] for r in v.puts[1]["rules"]], [r["name"] for r in before["rules"]])
        self.assertEqual([r["id"] for r in v.puts[1]["rules"]], [r["id"] for r in before["rules"]])

    def test_a_put_back_that_fails_says_so(self):
        after = live_config(with_staging=True)
        after["crs"]["sd"]["active"] = True
        v = FakeVercel([live_config(), after, after], put_answers=[{}, {"_error": "HTTP 500"}])
        with self.assertRaises(SystemExit) as caught:
            apply.firewall(v, {"id": "prj"}, check_only=True, staging_hosts=HOSTS)
        self.assertIn("did NOT work (HTTP 500)", str(caught.exception.code))

    def test_a_put_back_that_reads_back_wrong_says_so(self):
        after = live_config(with_staging=True)
        after["crs"]["sd"]["active"] = True
        v = FakeVercel([live_config(), after, after])
        with self.assertRaises(SystemExit) as caught:
            apply.firewall(v, {"id": "prj"}, check_only=True, staging_hosts=HOSTS)
        self.assertIn("did NOT work (it reads back differently)", str(caught.exception.code))


class TheDomains(unittest.TestCase):
    def test_a_staging_domain_that_is_productions_stops_before_any_call(self):
        real = apply.load

        def load(name):
            data = real(name)
            if name == "project.json":
                data["customEnvironments"]["staging"]["domains"].append("hrizzup.com")
            return data

        with mock.patch.object(apply, "load", load), \
                mock.patch.object(apply, "Vercel", side_effect=AssertionError("no call may be made")), \
                mock.patch.object(sys, "argv", ["apply.py", "--staging-only"]):
            with self.assertRaises(SystemExit) as caught:
                apply.main()
        self.assertIn("may not be production's", str(caught.exception.code))


if __name__ == "__main__":
    unittest.main()
