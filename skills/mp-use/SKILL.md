---
name: mp-use
description: Choose an external LLM for explicit direct turns with /mp:use <model>, then continue with /mp:use -- <prompt>.
---

# Pin an External Model (`/mp:use` / `/mp-use`)

Normally, `/mp:use <model>` and `/mp-use <model>` are intercepted **before** the host LLM runs by the plugin's `PreInvocation` lifecycle hook (`hooks.json` -> `src/hooks/pre-invocation.mjs`), consuming **0 Antigravity host tokens** and working even when host quota is 100% exhausted.

- **Direct Mode (default — 0 Host Tokens)**: `/mp:use <model>` or `/mp-use <model> [--effort high]`
  - Supports multi-turn session history (`~/.gemini/mp-sessions/`) and `@relative/path` workspace file attachments (automatically excluding `.env` and key files).
- Continue explicitly with `/mp:use -- <prompt>`. Ordinary turns and `--agentic` requests are not intercepted.
- Clear the direct-mode pin with `/mp:off` or `/mp-off`. To keep native tools active with an external model, select it in the BYOM model picker.

If this skill is ever invoked directly when hooks are disabled, call `amp_list_models` to verify the requested model and use `amp_chat` to fulfill the user's request.
