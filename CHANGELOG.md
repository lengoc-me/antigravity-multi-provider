# Changelog

## [2.3.6] - 2026-12-19
- **Auto Health Check, Auto-Repair & Diagnostics (`amp-health.mjs`)**: Added structured health inspection across Windows User Environment (`HKCU\Environment`), Desktop launchers, Startup gateway script, legacy `\LncAmpGatewayDaemon` task, CLI/IDE sync, running gateway ownership/version, provider counts, and persisted redacted model test results (`.diagnostics.json`). Added opt-in startup self-repair (never touches unsynced machines or unmanaged files, aborts on ownership conflict), Studio **Diagnostics & Health** panel, alert banner, **Auto-Repair** / **Run Health Check** actions, and `amp doctor [--repair] [--json]` CLI.
- **Gateway Version Sync & Safe Authenticated Shutdown**: Centralized `AMP_VERSION` in `src/core/version.mjs` across CLI, Studio `/health`, Gateway `/healthz`, and Studio UI (fixing stale Studio `2.3.0` version). Added replay-protected HMAC-signed `POST /__amp/admin/shutdown` (refuses cross-origin requests and returns `409` while requests are in flight) so future plugin upgrades safely replace idle stale gateways without dropping active traffic or touching unrelated listeners, while flagging legacy `2.3.4`/`2.3.5` version mismatches clearly.
- **Restart Required Detection & Fixed Port-Free Status**: Compares Antigravity's inherited process environment against the target AMP endpoint and `GEMINI_API_KEY` inside host contexts to surface clear **Restart Required** notices whenever `explorer.exe` / Antigravity holds a stale environment. Fixed `mcp-server.mjs` `getGatewayStatus()` so a cleanly stopped gateway port is no longer falsely reported as an `ownershipConflict`.

## [2.3.5] - 2026-12-19
- **Bundled `cli.mjs` Path Resolution & Silent Windows Script Host Guard**: Fixed `windowsCliScript()` in `agy-sync.mjs` and `resolveDefaultCliScript()` in `tray-launcher.mjs` to resolve `./cli.mjs`, `../bin/cli.mjs`, and `../../bin/cli.mjs` across all esbuild output locations (`bin/`, `dist/`, `sidecars/studio/`) so `sync-agy` reliably recreates `Startup\antigravity-multi-provider-gateway.vbs` from bundled plugin installs. Added automatic healing of legacy `\LncAmpGatewayDaemon` Windows Scheduled Tasks (`wscript.exe //B //NoLogo` silent batch mode when active, or automatic cleanup when `unsync-agy` / external router removes the `.vbs` file) to prevent recurring Windows Script Host modal popups.

## [2.3.2] - 2026-12-18
- **Antigravity Desktop v2.36+ Model Picker Compatibility (`Main / Hide`)**: Antigravity Desktop v2.36+ renders only the primary `agentModelSorts[0].groups[0]` list and ignores any secondary `"More models"` group. Migrated legacy `placement: "overflow"` custom models and explicit user Sub placements automatically back into `"main"`, kept unrecommended internal CloudCode helper models (`tab_*`, `gemini-nano-banana-*`) defaulted to `"hidden"` without deleting them from `doc.models`, and updated Multi-Provider Studio's placement controls to clean 2-state `Main / Hide`.
- **Persistent Windows User Env `GEMINI_API_KEY=amp-local`**: `syncAgyDesktopHook` (`sync-agy`) now persists `GEMINI_API_KEY=amp-local` into `HKCU\Environment` alongside `GOOGLE_GEMINI_BASE_URL`, `CLOUD_CODE_URL`, and `AICODE_ENDPOINT_URL` (preserving any pre-existing user-owned `GEMINI_API_KEY`, and removing `GEMINI_API_KEY` on `unsync-agy` only when its value is `amp-local`), preventing `failed to create Gemini client: api key is required for Google AI backend` when Antigravity launches from Taskbar or Start Menu.
- **Qwen4 Context Window Inference**: Defaulted `qwen4` and `qwen3.6` models to `262,144` (`262k`) tokens in `inferContextAndCompactSpec`.

## [2.2.3] - 2026-12-04
- **Studio UI Alignment & Uniform Busy States**: Grouped `+ Add Provider` and `Detect Local / CPA` cleanly on the right of `.tab-bar` (`.tab-bar-actions`), fixed `.btn-exp` (`Configure` / `Hide`) minimum width (`78px`) so model row action buttons stay vertically aligned, and extended zero-jitter `setButtonBusy` loading feedback to all remaining async action buttons (`Fetch Models`, `Detect Local / CPA`, `Sync All Surfaces`, `Unsync Managed`, `Refresh Usage`).

## [2.2.2] - 2026-12-04
- **Zero-Shift Tab Switching**: Added `html { overflow-y: scroll; scrollbar-gutter: stable; }` and unified `.tab-btn` weight (`font-weight: 600` for both active and inactive tabs) so switching between tall and short tabs never shifts the layout horizontally.

## [2.2.1] - 2026-12-04
- **Zero-Jitter Action Buttons (`setButtonBusy`)**: Locked rendered button width (`minWidth`) while buttons transition to loading labels (`Save Changes` → `Saving...`, `Fetch Models` → `Fetching...`, `Test` → `Testing...`) so header and card action buttons never shrink or shift neighboring controls.

## [2.2.0] - 2026-12-04
- **Update-Proof Desktop BYOM Sync (Windows Persistent User Env + Auto-Start Gateway)**: `sync-agy` and Studio's **Sync All Surfaces** now write `CLOUD_CODE_URL`, `GOOGLE_GEMINI_BASE_URL`, and `AICODE_ENDPOINT_URL` to Windows User Environment (`HKCU\Environment`, without touching global `GEMINI_API_KEY`) and install a silent login auto-start gateway (`antigravity-multi-provider-gateway.vbs` in Windows Startup when standalone; automatically skipped/removed when routed via an external router). Antigravity auto-updates and normal desktop shortcuts now keep BYOM active automatically without re-patching shortcuts.
- **Clean 1-Command Rollback (`unsync-agy`)**: Removes AMP-owned User Environment variables (only when values still match AMP's recorded endpoint), ownership marker `amp-user-env.json`, and the Windows Startup gateway script cleanly.

## [2.1.10] - 2026-12-03
- **Frozen Sticky Studio Header & Tab Bar**: Wrapped `.studio-header` and `.tab-bar` inside a sticky top bar (`.studio-sticky`) with a subtle scroll divider shadow so **Save Changes**, **Fetch Models**, **Gateway status**, tab switching, and **+ Add Provider / Detect Local** remain pinned at the top while scrolling long provider or model lists across Desktop, Aux-Pane, and mobile viewports.
- **Visible App Version Badge**: Added a clean `v2.1.10` version pill (`#appVersionPill`) beside the **Multi-Provider Studio** title so users can verify the active plugin UI version at a glance.

## [2.1.9] - 2026-12-03
- **Per-Model Circuit Breaker Isolation**: Scoped gateway cooldowns to `(providerId, modelId)` instead of `providerId` alone so a rate-limited or failing model behind a shared proxy (CPA, OpenRouter, LiteLLM) never blocks healthy sibling models on the same provider.
- **Canonical `429 RESOURCE_EXHAUSTED` Error Mapping**: Mapped HTTP status codes in Gemini/CloudCode responses to proper Google RPC statuses (`429 -> RESOURCE_EXHAUSTED` with `google.rpc.ErrorInfo`, `401 -> UNAUTHENTICATED`, `403 -> PERMISSION_DENIED`, `503 -> UNAVAILABLE`), and preserved `429 RESOURCE_EXHAUSTED` during quota cooldown instead of converting it to `503 UNAVAILABLE`.

## [2.1.8] - 2026-12-03
- **Deduplicate Aux-Pane Plugins Menu**: Scoped MCP App UI tools (`amp_providers_panel`, `amp_catalog_panel`) to `global` Left Sidebar entrypoints while `sidecars/studio/sidecar.json` owns the Aux-Pane Sidecar tabs, removing the duplicate pair of `LLM Providers` / `Model Catalog` entries in Antigravity's Plugins switcher.
- **Studio UI & Routing Controls Polish**: Removed internal `0600`/config-path clutter labels, standardized `10px` rounded styling across all input boxes and checkbox tiles, and replaced native `<datalist>` inputs (`Background Model`, `Multimodal Model`) with custom rounded `.lite-combo` dropdown menus.
- **Consistent Save Action Across Surfaces**: Shared validated Save + automatic CLI sync (`saveStudioConfigAndSyncCli`) across Standalone Studio, Aux-Pane Sidecar, and MCP App RPC, and fixed the Save Changes button loading state (`btnSaveAll`).

## [2.1.7] - 2026-12-03
- **Optional `max` Reasoning Effort**: Added `max` as an opt-in effort chip in Studio Model Catalog (OFF by default unless returned by provider metadata or manually enabled), ordered after `xhigh` (`Low → Medium → High → Extra High → Max`), and parsed via `byom/<alias>-max`.
- **Graceful Effort Step-Down Fallback**: On OpenAI-compatible HTTP 400 errors for unsupported `reasoning_effort`, gateway now steps down `max → xhigh → high` before dropping `reasoning_effort` instead of immediately stripping it.

## [2.1.6] - 2026-12-03
- **Studio UX — Concise Save Toast**: Shortened the Save Changes toast notification to `"Saved."` / `"Saved & synced CLI."` to keep the UI clean and uncluttered.

## [2.1.5] - 2026-12-03
- **Auto-Compact Accuracy (CloudCode `maxTokens`)**: Removed the `+40000` inflation on BYOM `maxTokens` in CloudCode catalog injection; gateway now advertises `Math.min(contextWindow, autoCompactLimit)` so Antigravity Desktop compacts at the configured 90% threshold instead of overshooting external model limits.
- **Usage Token Floor (`promptTokenCount`)**: Added a fallback floor using `estimateInputTokens(body)` in `chatResponseToGeminiObject` whenever an upstream provider omits `usage` (`prompt_tokens <= 0`) or severely under-reports (`< 50%` of estimated input on prompts `>= 4096` tokens), preventing silent context overflows.
- **Studio Save & Reload**: Clicking **Save Changes** now disables the button while saving, auto-syncs Antigravity CLI settings when already configured, reloads fresh state from disk, and clearly notes that Orchestrator role updates require **Reload Window** (since Antigravity only fetches `AICode FetchConfig` once at `language_server` startup).

## [2.1.4] - 2026-12-03
- **Studio UX — Automatic `#1` Default Model**: Removed the redundant `Default External Model` dropdown from Model Catalog; saving automatically assigns `defaultModel` from the `#1` enabled model in **Selected Models**.
- **Studio UX — Clearer Role Labels**: Renamed `Configure` role checkboxes to `Orchestrator (Planner)` and `Executor (Worker)` with descriptive hover tooltips explaining how `Orchestrator` controls Antigravity's Orchestrator picker submenu.
- **Save Toast Clarification**: Updated Save confirmation toast to note that Antigravity Desktop polls available models every ~5 minutes (or **Reload Window** for immediate picker refresh).

## [2.1.3] - 2026-12-03

- **Rounded Custom Studio Dropdowns (`lite-select`):** Upgrade all native OS `<select>` menus across Multi-Provider Studio (`Default External Model`, `Provider & Add`, `All Providers`, `All Discovered Models`, and provider `Protocol`) to custom rounded `lite-select` dropdown menus (`12px` card radius, rounded option pills, active checkmark, viewport auto-flip, click-outside & keyboard navigation).

## [2.1.2] - 2026-12-03

- **Antigravity Left Sidebar Plugin Registration Fix:** Rename the plugin MCP server key in `mcp_config.json` from `antigravity-multi-provider` to `amp` so Antigravity-qualified tool identifiers (`mcp_antigravity-multi-provider_amp_<tool>`) stay within the 64-character limit (fixing `amp_providers_panel` / `amp_catalog_panel` / `amp_ui_rpc` registration in Sidebar **Plugins**) and resolve bundled `assets/` and `mcp-app-sdk.min.js` paths reliably from `dist/` and `bin/`.
- **Studio Model Catalog Row Layout Polish:** Pin action buttons (`Use in Chat ↗`, `Test`, `Test tools`, `Configure`) to the right edge, eliminate duplicate `name` / `id` text when identical, and stack compact title + badge rows cleanly across wide and narrow viewports.

## [2.1.1] - 2026-12-03

- **BYOM Tool-Turn Reliability:** Fix `geminiRequestToChatPayload` dropping `functionResponse` parts that omit `name`, carry `parts` payloads instead of `response`, follow thought-only turns, or split parallel responses across turns (preventing blind agent loops and stale token-count growth).
- **Ascending Thinking Effort Order:** Sort Thinking Effort levels consistently as `Low → Medium → High → Extra High` (`minimal` first when present) across catalog inference, config normalization, and CloudCode injection while keeping each model's configured `defaultEffort`.
- **Studio Catalog Grouping & Reordering:** Separate enabled models into a dedicated **Selected Models** section at the top of Model Catalog (keeping unchecked models below in **Available Models**), with drag-and-drop and `↑ / ↓` ordering that flows directly to Antigravity picker, `/v1/models`, and CLI sync.

## [2.1.0] - 2026-12-03

- Detect a healthy loopback external router for Antigravity sync, with a standalone override. Desktop launchers still start and probe AMP on its own Gateway port.
- Show external-router status in Studio and MCP. Add a Windows standalone tray that defers to the router unless launched with `--force`.

## [2.0.0] - 2026-12-03

- **AMP.1:** CloudCode/AICode catalog and role injection for enabled BYOM models, with native OAuth passthrough. Orchestrator catalog injection is opt-in.
- **AMP.2:** Translate Gemini tool calls and images through OpenAI and Anthropic providers; keep replay identifiers in a bounded in-memory cache. Only known synthetic signatures are rewritten on native requests.
- **AMP.3:** Route short utility turns and media to configured models, cool down failing providers, and report provider cache usage.
- **AMP.4:** Sync the CLI array schema, IDE JSONC settings and Desktop launcher. Studio and CLI can detect loopback providers and verify JSON tool calls.
- **AMP.5:** IDE 2.5.x compatibility target: register only `PreInvocation`. Only explicit direct `/mp:use` turns emit `injectSteps`; ordinary turns and `--agentic` requests pass through. Direct follow-ups use `/mp:use -- <prompt>`.
- Node.js 18+ ESM, with no external runtime npm dependencies. Studio exports key-free templates; use the local CLI for a private full backup.

## [1.3.0] - 2026-12-02
### Added
- **2 Official Antigravity MCP App Tabs (`LLM Providers` & `Model Catalog`)**: Implemented SEP-1865 `io.modelcontextprotocol/ui` + `com.google.antigravity/ui` (`global` Left Sidebar under **Plugins** + `aux_pane` Side Panel tabs) via self-contained `ui://multi-provider/providers.html` and `ui://multi-provider/catalog.html` resources (`text/html;profile=mcp-app`) and app-only `amp_ui_rpc` backend tool — zero runtime npm dependencies and zero binary patching.
- Split Aux-Pane Sidecar (`sidecars/studio/sidecar.json`) into 2 named views (`LLM Providers` and `Model Catalog`).

## [1.2.0] - 2026-12-02
### Added
- **Antigravity Native `customModels` Sync (`src/core/agy-sync.mjs`)**: Added `sync-agy` / `unsync-agy` CLI commands and 1-click **Sync Native Models** buttons in both the Native Aux-Pane Studio and Standalone Studio to sync enabled models into `~/.gemini/antigravity-cli/settings.json` (`customModelsConfig.customModels` with `modelFeatures`) without binary patching.
- **Google Gemini Developer API Gateway (`/v1beta/models`)**: Extended Universal Local Gateway (`127.0.0.1:18349`) to serve `GET /v1beta/models`, `POST /v1beta/models/<model>:generateContent`, and `:streamGenerateContent` translated transparently to any OpenAI-compatible or Anthropic-compatible upstream.
- **Portable Config Export & Import**: Added `export-config <file> [--redact]` and `import-config <file> [--fetch]` CLI commands plus Studio UI buttons for 1-click multi-machine setup and key-free community template sharing.
- **Generic LiteLLM Preset**: Added generic `LiteLLM Proxy` (`http://127.0.0.1:4000/v1`) preset alongside existing public presets.

## [1.1.0] - 2026-11-13
### Added
- **Zero-Host-Token Sticky External Model Pinning (`/mp:use <model>` & `/mp:off`)** via official Antigravity 2.0 `PreInvocation` lifecycle hook (`hooks.json`, `src/hooks/pre-invocation.mjs`, `src/core/session-pin.mjs`).
  - **Direct Mode (Default)**: Intercepts turns before the host LLM runs, calls external providers directly with multi-turn session history (`~/.gemini/mp-sessions/`) and safe `@file` workspace attachments, renders Markdown inline via `metadata.user_markdown`, and sets `terminationBehavior: "terminate"` (`0` host tokens — works even at 0% Antigravity quota).
  - **Agentic Mode (`--agentic`)**: Injects a system directive delegating reasoning to `amp_chat` while preserving native workspace file and terminal tools.
- One-click **Use in Chat ↗** button in the Aux-Pane Studio now dispatches `/mp-use <model>` to pin external models immediately.
- Added `/mp-use` and `/mp-off` skills and shortened all slash skills from `/amp-*` to concise `/mp-*` (`/mp-studio`, `/mp-models`, `/mp-ask`, `/mp-code`, `/mp-review`, `/mp-council`, `/mp-use`, `/mp-off`).

## [1.0.0] - 2026-11-13
### Added
- Official Google Antigravity 2.0 Plugin (`plugin.json`, `mcp_config.json`, `skills/`, `agents/`, `rules/`).
- Native In-App **Multi-Provider Studio** Sidecar (`sidecars/studio/sidecar.json`, `SIDECAR_UI_ENTRYPOINT_AUX_PANE`) with live Antigravity theme token sync (`/preload.js`) and one-click **Send to Chat** prompt dispatch.
- Standalone Studio Web UI (`127.0.0.1:18340`) & Universal Multi-Protocol Gateway (`127.0.0.1:18349` supporting `/v1/chat/completions`, `/v1/responses`, `/v1/messages`, and `/v1/models`).
- 7 MCP tools (`amp_list_models`, `amp_chat`, `amp_compare_models`, `amp_fetch_catalog`, `amp_configure_provider`, `amp_open_studio`, `amp_gateway_status`).
