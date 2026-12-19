---
name: mp-models
description: List configured external LLM providers and enabled/cached models in antigravity-multi-provider with context windows, 90% auto-compact limits, reasoning capabilities, and /mp:use commands.
---

# Inspect Multi-Provider Models (`/mp-models`)

1. Call `amp_list_models` (pass `include_cached_catalog: true` if the user asks to browse all discovered models).
2. Present a concise markdown table showing `Model ID`, `Provider`, `Context Window`, `Auto-Compact (90%)`, and `Reasoning Effort`.
3. Remind the user they can pin any enabled model for subsequent turns with `/mp:use <model-id>` (or `/mp-use <model-id>`) using **0 Antigravity host tokens**, and unpin anytime with `/mp:off`.
4. Include `[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)` if the user wants to enable or add more models.
