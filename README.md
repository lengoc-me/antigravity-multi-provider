<p align="center">
  <img src="./assets/cover-banner.png" alt="Antigravity Multi-Provider" width="100%" />
</p>

<h1 align="center">Antigravity Multi-Provider</h1>

<p align="center">
  <a href="https://github.com/lengoc-me/antigravity-multi-provider/releases"><img src="https://img.shields.io/github/v/release/lengoc-me/antigravity-multi-provider?style=flat-square&color=1a73e8" alt="Latest Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Elastic_2.0_(ELv2)-202124?style=flat-square" alt="Elastic License 2.0 (ELv2)" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D18.0.0-0d3f6e?style=flat-square" alt="Node >= 18" />
  <img src="https://img.shields.io/badge/dependencies-0-188038?style=flat-square" alt="Zero Dependencies" />
</p>

<p align="center">
  Use your own external AI models—<strong>CLIProxyAPI (CPA)</strong>, <strong>OpenRouter</strong>, <strong>Anthropic</strong>, <strong>Google Gemini</strong>, <strong>DeepSeek</strong>, <strong>Groq</strong>, <strong>LiteLLM</strong>, <strong>Ollama</strong>, and <strong>vLLM</strong>—directly inside <strong>Google Antigravity CLI, IDE &amp; Desktop</strong> without patching any app binaries.
</p>

---

## What You Get

- **Your Models Right in Antigravity's Model Picker**: Sync enabled models across Antigravity CLI, IDE, and Desktop with one click while keeping your native Google account working normally.
- **Built-In Visual Studio Inside Antigravity**: Configure providers, API keys, context windows, and reasoning effort directly inside Antigravity's Side Panel / Sidebar tabs—or open the standalone web Studio in your browser.
- **Works Standalone (No External Router Required)**: Includes a built-in local gateway and a lightweight **Windows System Tray** (`tray`) to start/stop the gateway, open Studio, sync settings, and launch Antigravity. If you already run a compatible local router, it auto-detects it seamlessly.
- **Direct Zero-Host-Token Turns (`/mp:use`)**: Send an explicit prompt straight to any configured external model without spending Antigravity host tokens, or compare 2–5 models in parallel with `/mp-council`.
- **Zero Setup Friction**: Pure Node.js (`>= 18`) with zero external npm dependencies.

---

## Screenshots

*Real screenshots captured from Multi-Provider Studio:*

| LLM Providers & 1-Click Presets | Model Catalog (Context, Auto-Compact & Roles) |
| :---: | :---: |
| <img src="./assets/ui-providers.png" alt="Multi-Provider Studio — LLM Providers" width="100%" /> | <img src="./assets/ui-catalog.png" alt="Multi-Provider Studio — Model Catalog" width="100%" /> |

| Antigravity Sync & Live Telemetry | In-App Auxiliary Side Pane View |
| :---: | :---: |
| <img src="./assets/ui-integration.png" alt="Multi-Provider Studio — Antigravity Integration" width="100%" /> | <img src="./assets/ui-auxpane.png" alt="Multi-Provider Studio — Side Pane Layout" width="62%" /> |

### Native Model Picker & Orchestrator Example

*Synced external models appear directly inside Antigravity's native Model Picker and Orchestrator submenu (background chat blurred for privacy):*

<p align="center">
  <img src="./assets/ui-model-picker.png" alt="Antigravity Native Model Picker & Orchestrator Submenu" width="68%" />
</p>

### Multi-Model Swarm Assignment Example

*Assign different external models per agent role alongside Antigravity's orchestrator (sensitive project/task details blurred):*

<p align="center">
  <img src="./assets/ui-swarm-models.png" alt="Multi-Provider Swarm — Per-Agent External Model Assignments" width="64%" />
</p>

---

## Quick Start

> **Prerequisite**: [Node.js 18+](https://nodejs.org/) and **Google Antigravity 2.0** (`agy >= 1.5.0`).

### 1. Install the Plugin

Clone into your Antigravity plugins folder and move into the directory:

```bash
# macOS / Linux
mkdir -p ~/.gemini/config/plugins
git clone https://github.com/lengoc-me/antigravity-multi-provider.git \
  ~/.gemini/config/plugins/antigravity-multi-provider
cd ~/.gemini/config/plugins/antigravity-multi-provider

# Windows (PowerShell)
New-Item -ItemType Directory -Force "$HOME\.gemini\config\plugins" | Out-Null
git clone https://github.com/lengoc-me/antigravity-multi-provider.git `
  "$HOME\.gemini\config\plugins\antigravity-multi-provider"
Set-Location "$HOME\.gemini\config\plugins\antigravity-multi-provider"
```

Enable **Multi-Provider Studio** in **Antigravity → Skills & Customizations → Plugins**.

### 2. Add Your Providers & Enable Models

Open **Multi-Provider Studio** using whichever surface you prefer:
- Inside Antigravity: open the **LLM Providers** / **Model Catalog** tabs under Plugins, or type `/mp-studio` in chat.
- From terminal (inside the cloned plugin directory): run `node ./bin/cli.mjs serve` to launch Studio in your browser.

Pick a preset (**CLIProxyAPI**, **OpenRouter**, **LiteLLM**, **Google Gemini**, **Anthropic**, **DeepSeek**, **Groq**, **Ollama**), save your API key, click **Fetch Models**, and check the models you want to use.

### 3. Sync Antigravity & Start Chatting

Click **Sync All Surfaces** in Studio (or run `node ./bin/cli.mjs sync-agy`), then restart Antigravity:
- **Antigravity CLI & IDE**: Pick your synced external models directly from the native model selector.
- **Antigravity Desktop (Windows)**: Automatically configures update-proof User Environment routing and a silent login gateway (or routes through your detected external router) so normal desktop shortcuts keep BYOM active even after Antigravity auto-updates.
- **Antigravity Desktop (macOS / Linux)**: Source the generated `env-amp.sh` in the shell that starts Antigravity.

### Standalone Server & Windows System Tray *(If You Don't Use an External Router)*

```powershell
# Windows — launch lightweight system tray (Start/Stop Gateway, Open Studio, Sync & Launch Antigravity)
node ./bin/cli.mjs tray

# macOS / Linux / Windows — run Studio + local gateway from terminal
node ./bin/cli.mjs serve
```

To cleanly revert all Antigravity settings back to stock anytime, run `node ./bin/cli.mjs unsync-agy`.

---

## Everyday Usage

| What You Want to Do | How |
| :--- | :--- |
| Use external models normally | Pick any synced model from Antigravity's native Model Picker |
| Open Studio inside Antigravity | Type `/mp-studio` or click **LLM Providers** / **Model Catalog** in Plugins |
| Send a direct prompt (`0` host tokens) | `/mp:use <model> <your prompt>` *(supports `--effort high` and `@path/to/file`)* |
| Continue a direct conversation | `/mp:use -- <follow-up prompt>` |
| Clear direct history / unpin | `/mp:reset` or `/mp:off` |
| Compare 2–5 external models in parallel | `/mp-council <question>` |
| Auto-discover local LLM servers | `node ./bin/cli.mjs detect-local` |
| Verify a model's tool-calling support | `node ./bin/cli.mjs test-tools <model>` |

---

## Security & Privacy

- **Local Gateway & Zero Plugin Telemetry**: The plugin, Studio UI, and local gateway run strictly on your machine with zero plugin telemetry; prompts are sent only to the providers you configure (including offline local models such as Ollama, vLLM, or LM Studio).
- **Protected Credentials**: API keys are saved locally in `~/.gemini/antigravity-multi-provider.json` (with `0600` permissions on POSIX systems) and masked (`sk-••••1234`) across UI views, logs, and tool outputs.
- **Safe File Attachments**: `@file` mentions in `/mp:use` stay strictly inside your workspace and automatically block `.env`, `.pem`, `.key`, and credential files.
- **Non-Destructive Sync**: Creates a backup before editing IDE settings and supports one-command rollback (`unsync-agy`).

---

<details>
<summary><strong>Advanced &amp; Developer Reference</strong> (Architecture, CLI Flags, Default Ports, MCP Tools &amp; Tests)</summary>

### Architecture

<p align="center">
  <img src="./assets/architecture-diagram.png" alt="Antigravity Multi-Provider Architecture" width="100%" />
</p>

### Default Local Endpoints
- **Standalone Studio UI**: `http://127.0.0.1:18340` *(strictly loopback, `Host`/`Origin` + `X-AMP-Token` CSRF protection)*
- **Universal BYOM Gateway**: `http://127.0.0.1:18349` *(CloudCode/AICode catalog injection, OpenAI `/v1/chat/completions` & `/v1/responses`, Anthropic `/v1/messages`, Gemini `/v1beta/models`)*
- **External Router Auto-Detect**: Probes `http://127.0.0.1:18317` by default during `sync-agy`; override via `routing.externalRouterUrl`, disable via `routing.autoDetectExternalRouter: false`, or bypass with `sync-agy --standalone` / `tray --force`.

### Complete CLI Reference

```bash
node ./bin/cli.mjs serve                             # Start Studio UI + BYOM Gateway
node ./bin/cli.mjs studio [--port N] [--no-open]     # Start Standalone Studio UI only
node ./bin/cli.mjs gateway [--port N]                # Start BYOM Gateway only
node ./bin/cli.mjs tray [--force] [--print-script]   # Launch Windows system tray
node ./bin/cli.mjs sync-agy [--cli-only] [--standalone] # Sync Antigravity CLI, IDE & Desktop
node ./bin/cli.mjs unsync-agy [--cli-only]           # Remove AMP-managed Antigravity settings
node ./bin/cli.mjs detect-local                      # Probe supported local provider presets
node ./bin/cli.mjs test-tools <model> [--json]       # Verify structured JSON tool calling
node ./bin/cli.mjs export-config <file> [--redact]   # Export config bundle (--redact strips keys)
node ./bin/cli.mjs import-config <file> [--fetch] [--replace] # Import config bundle
node ./bin/cli.mjs status                            # Print redacted status summary
node ./bin/cli.mjs mcp                               # Run MCP stdio server
```

### Bundled Skills, Subagents & MCP Tools
- **Slash Skills (`skills/*/SKILL.md`)**: `/mp-studio`, `/mp-use`, `/mp-off`, `/mp-models`, `/mp-ask`, `/mp-code`, `/mp-review`, `/mp-council`
- **Subagents (`agents/*.md`)**: `amp-coder`, `amp-reviewer`, `amp-council`
- **MCP Tools (`10`)**: `amp_list_models`, `amp_chat`, `amp_compare_models`, `amp_fetch_catalog`, `amp_configure_provider`, `amp_open_studio`, `amp_gateway_status`, `amp_providers_panel`, `amp_catalog_panel`, `amp_ui_rpc`

### Verification & Testing

In the distributed plugin package, verify manifests and bundled entrypoints with:

```bash
agy plugin validate . --strict
node ./bin/cli.mjs --version
node ./bin/cli.mjs status
```

Source repository verification scripts (when developing from the private source tree):

```bash
npm run validate:plugin   # agy plugin validate . --strict
npm test                  # 58 unit & E2E tests
npm run test:scorecard    # Live Headless Chromium QA scorecard & screenshots
npm run security:audit    # Secret & private-endpoint audit across tree & git history
```

</details>

---

## License

Copyright © 2026 [lengoc-me](https://github.com/lengoc-me).

Licensed under the [Elastic License 2.0 (ELv2)](./LICENSE). Free to use, copy, modify, and distribute for local or internal use; you may not provide the software to third parties as a hosted or managed service. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for third-party notices.
