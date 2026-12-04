---
name: mp-council
description: Query 2 to 5 external LLM models in parallel on the same technical question or design review and synthesize consensus, disagreements, and latency/token metrics.
---

# Multi-Model Council (`/mp-council`)

1. Select 2 to 5 enabled external models (call `amp_list_models` if needed).
2. Call `amp_compare_models` with `models`, `prompt`, and `effort: "high"`.
3. Present a structured comparison highlighting:
   - **Consensus** across models
   - **Key Divergences / Unique Insights** per model
   - **Latency & Token Summary**
