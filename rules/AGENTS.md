---
trigger: always_on
description: Guidance for BYOM routing, explicit /mp:use direct turns, and opening the Multi-Provider Studio safely.
---

# Multi-Provider Studio (`antigravity-multi-provider` v2.2.3)

- When the user asks to configure external LLM providers, API keys, or model catalogs in Antigravity, surface `[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)` so they can open the native right-hand Auxiliary Side Pane UI with one click (or call `amp_open_studio` for standalone browser mode).
- For IDE 2.5.x compatibility, register only `PreInvocation`. Only explicit direct `/mp:use <model> <prompt>` and `/mp:use -- <prompt>` turns can emit `injectSteps`; ordinary turns, agentic requests, and later invocations pass through. `/mp:off` clears the direct-mode pin.
- Use the native BYOM model picker for ordinary Antigravity turns with an external provider.
- Never ask users to paste raw API keys into chat messages; keys belong in `~/.gemini/antigravity-multi-provider.json` (`0600`) via Multi-Provider Studio.
- Use `amp_list_models`, `amp_chat`, and `amp_compare_models` to query external OpenAI-compatible and Anthropic-compatible models cleanly.
