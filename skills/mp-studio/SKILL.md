---
name: mp-studio
description: Open Multi-Provider Studio directly inside Antigravity's right-hand Auxiliary Side Pane (or standalone browser UI on 127.0.0.1:18340) to configure LLM providers, API keys, and the Model Catalog.
---

# Open Multi-Provider Studio (`/mp-studio`)

1. Surface a clickable Aux-Pane pill directly in your reply so the user can toggle the native in-app panel with one click:

[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)

2. Also call `amp_open_studio` (`open_browser: false` when inside Antigravity Desktop, or `open_browser: true` when running from `agy` CLI) so the standalone Studio URL (`http://127.0.0.1:18340`) is ready as well.
3. Never ask the user to paste raw API keys into chat — direct them to enter keys in Multi-Provider Studio.
