---
name: mp-code
description: Draft, refactor, or generate code slices using an external coding model configured in antigravity-multi-provider before applying verified edits to the workspace.
---

# External Model Coding Workflow (`/mp-code`)

1. Gather relevant file context concisely from the workspace.
2. Call `amp_chat` against the requested external coding model (e.g. `swe-2`, `gpt-4.1`, `gemini-2.5-pro`, `deepseek-v3`) with clear contract requirements.
3. Verify the proposed changes locally, apply clean edits, and run tests before reporting completion.
