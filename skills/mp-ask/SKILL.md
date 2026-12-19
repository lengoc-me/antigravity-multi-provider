---
name: mp-ask
description: Send a single prompt, architectural question, or debugging query to a specific external LLM model configured in antigravity-multi-provider (CLIProxyAPI, OpenRouter, Anthropic, Gemini, DeepSeek, Groq, Ollama).
---

# Query an External Model (`/mp-ask`)

1. If no target model was specified by the user, check `amp_list_models` first or omit `model` to use `defaultModel`.
2. Call `amp_chat` with `model`, `prompt`, optional `system`, and `effort` (`low` | `medium` | `high` | `xhigh`).
3. Present the external model's answer clearly alongside its model ID, provider name, and latency.
