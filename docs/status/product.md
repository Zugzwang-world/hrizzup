# Product: status

The status of the new Hrizzup's build (PLAN.md, locked 19 December 2026). The first build's status file is kept as [docs/history/status-product-v1.md](../history/status-product-v1.md).

## Done

- **The first build is archived** in the repository `Zugzwang-world/hrizzup-v1` (the founder makes it private): all 214 commits of `main` and `staging`, with files identical to the original (checked 19 December 2026).
- **P0.2, the retired scheduled jobs stop** ([#220](https://github.com/Zugzwang-world/hrizzup/pull/220)): seven Supabase Cron jobs unscheduled, the five functions only they ran dropped, `private.tidy()` and the two kept daily jobs (`cron-history`, `daily-tidy`).
- **P0.3, the retired code is removed** ([#221](https://github.com/Zugzwang-world/hrizzup/pull/221)): the packages ledger, markets, perps, market-engine, content and agreement; the news, markets, perp, trading and reader code on the website and in the API; the Sourcing, News Desk and examples folders; the retired journeys and tests with the code they tested. The API keeps 28 calls (7 in the public OpenAPI file). New keys are read-only, and old trade keys still work as read keys. The 19 retired v1 calls left once, under the founder's one-time allowance in `api_breaking.py`.

## Next

- **P0.4, M2:** retire the old database once staging is green after P0.3 ([docs/reset/database.md](../reset/database.md), section 5).
- **P0.5, the build's skill files,** then **P0.6, the founder's test run 0** ([docs/testing/p0.md](../testing/p0.md)).
- **P1.1, the data model's design**, by the expert.
- **The speed allowances and test times** were measured on the first build. Refresh them from the first CI run after the reset (the Screen check's test-times artifact). The new pages fall under the pooled rule until then.

- **The app's bot-check page sits at its download budget** (the Speed check's warning on [#221](https://github.com/Zugzwang-world/hrizzup/pull/221)): `/auth/app/bot-check` measured 500.8 KB against 500 KB, up from 416.5 KB on 19 November with none of its own code changed, so Cloudflare's Turnstile widget, which makes up most of it, grew. #221 stopped preloading the display font, which that page never shows (about 15 KB). The widget can grow past that again. Fix: watch the margin in every Speed check; if it fails again, the Product chat decides between a lighter bot check for the app's web view and counting a bot-check widget apart from the page's own weight (the budget itself stays).
- **A database test that can fail by a microsecond:** `infra/supabase/tests/social_console.test.sql:273` (an invite "lasts invite_days (30)") failed once locally with 30 days plus 1 microsecond, because the invite's `expires_at` (`20261117194100_social.sql:2766`) and its `created_at` default (`:205`) read the clock separately. It predates the reset. Fix: a later migration that sets both from one clock reading; the test stays as strict.

## Open questions

- **Retired keys in Doppler:** `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` leave `stg` (a session on the Mac) and `prd` (the founder), and only then leave `infra/doppler/app-keys.txt`. Removing them from the list first would block every release. `SOCIAL_JOBS_SECRET` stays, because the visitor limits still use it. Recommendation: do it after M2.
- **The Vercel firewall's four rules for the retired jobs' addresses** (`infra/vercel/firewall.json` lines 124-131, 149-156, 247-254 and 262-269) are project-wide, so changing them touches production. Recommendation: remove them through the release pipeline at the first release.
- **Renaming the kept `social` and `agreement` database schemas:** do both at once, once P1.1 names the new data model (database.md section 7).
