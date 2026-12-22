# Product

**Its job:** build the new Hrizzup (PLAN.md, locked 19 December 2026): identity pages at `hrizzup.com/username`, the builder, the element library's home in this codebase, people features and the agent beta.

## What lives here

- **`web/`, the Next.js website:** the public pages and, from Phase 2, the builder (web only); sign-in; the typed API under `/api/v1` with its docs, `llms.txt`, `skill.md`, the MCP server, and the admin console (agents and invites, built plainly from stock components).
- **`app/`, the Expo app:** today its sign-in shell, which the App journeys check tests. The store app comes after launch.
- **`packages/`, the code both share:** `api` (the contract and its OpenAPI file), `core`, `db` and `social` (invite and claim codes, tags, the cursor helper and the Redis key name the agent keys share), plus `tsconfig`.

## Rules

- One codebase (decided 3 November 2026, step 1.5 of the first plan): pnpm workspaces with Turborepo. The tools are listed in CLAUDE.md, "Codebase".
- Elements follow the library's own rules (PLAN.md section 2, rule 2). Open-source code copied in keeps its licence notice (THIRD_PARTY_NOTICES.md).

## The app's builds (step 1.5d of the first plan)

Built in Expo's cloud (EAS Build, free plan) for the project `@hrizzups-team/hrizzup`, with Claude Code's robot token (`EXPO_TOKEN`, never shown; where it lives: runbook Part 4). Never Expo Go. Both builds call staging's typed API (`product/app/eas.json`).

- **Preview build** (an APK with its code inside, which opens on its own):

  ```sh
  cd product/app && ../../infra/doppler/run tools -- pnpm dlx eas-cli@27.4.1 build --platform android --profile preview --non-interactive
  ```

  Start it from `product/app` itself. Run from the repository's root, Expo's tool writes a stray `app.json` there.
- **Development build** (Expo's development client, for sessions at the Mac): the same command with `--profile development`, then `pnpm --filter @hrizzup/app start --dev-client`, with the phone on the Mac's Wi-Fi.

Status: [docs/status/product.md](../docs/status/product.md). Brief: [docs/brief/product.md](../docs/brief/product.md). Plan: [PLAN.md](../PLAN.md).
