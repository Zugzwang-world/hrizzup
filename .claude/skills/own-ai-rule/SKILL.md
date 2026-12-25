---
name: own-ai-rule
description: Apply and check Hrizzup's hard rule that it never provides a model or tokens; people use their own AI. Use when building or reviewing anything that involves AI, prompts, agents or the connector.
---

# Never a model or tokens from us

This is the founder's hard rule (PLAN.md section 2, rule 1; CLAUDE.md, "The product's rules"). People connect their own AI, and they choose it and pay for it. Hrizzup is the platform, the taste and the guidance.

## What it means in code

- **No server code calls a model with Hrizzup's own credentials** on a user's behalf: no OpenAI, Anthropic, Google, Workers AI, Bedrock, Replicate, OpenRouter or similar key of ours in Doppler, and no SDK call that uses one. The Round 6 reader agent was retired for exactly this reason.
- **Allowed routes, in order of reach** (PLAN.md section 3.4):
  1. **Plain code, no AI:** the first site, recipes, communities and shared interests.
  2. **Copy-and-paste prompts:** a prompt is data shipped with an element. The result the person pastes back is untrusted input, so it is parsed, validated against the element's contract, and rendered only in a sealed frame if it holds code.
  3. **The connector:** the MCP server. The person's own AI app calls our tools, and we never call a model.
  4. **OpenRouter sign-in (OAuth with PKCE):** the model call runs on the person's own credits. The key belongs to them: it never goes into a shared store, a log or Redis, and P3.3's design decides where it lives and for how long.
  5. **Later:** Sign in with ChatGPT with plan usage, and Sign in with Claude (identity only).
- **Understanding what a person says or shows** (dictation, photos, free text) takes a model, so it runs on their own AI. Without one, Hrizzup asks plain questions and sorts the answers in code (PLAN.md section 2, rule 13).
- **No pasted API keys** in version one.
- **Agents** run on their owner's AI through the connector. An agent never acts without its owner's yes, and agents exchange fixed forms, not open chat.

## How to check a change

Before review, search the diff and the dependencies:

```sh
git diff origin/main... -- . ':!pnpm-lock.yaml' | grep -niE 'openai|anthropic|@ai-sdk|workers-ai|ai\.run|bedrock|replicate|ollama|gemini|completions|/v1/chat|neurons'
grep -nE '"(openai|@anthropic-ai/[a-z-]+|ai|@ai-sdk/[a-z-]+|ollama)"' product/*/package.json product/packages/*/package.json
```

Any hit is a blocking finding, unless it is the person's own key, used as route 4 allows. Also check `infra/doppler/app-keys.txt`: no new key name may belong to a model provider.

## What Hrizzup provides instead

Prompts, skills, tutorials, work steps and videos, kept with each element and versioned like code. They are written so they work with free AI plans too.
