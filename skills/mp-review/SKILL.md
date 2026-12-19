---
name: mp-review
description: Run an independent second-opinion code, security, and regression review on current workspace changes using an external reasoning model in antigravity-multi-provider.
---

# External Second-Opinion Code Review (`/mp-review`)

1. Inspect `git status` and `git diff` for the target changes.
2. Call `amp_chat` with `effort: "high"` on a configured external reasoning model, asking for severity-ranked findings (`Critical`, `High`, `Medium`, `Low`) covering correctness, security, edge cases, and missing tests.
3. Cross-check every reported finding against actual repository lines before presenting actionable recommendations.
