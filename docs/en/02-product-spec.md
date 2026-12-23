# 02 — Product Specification

## 1. Vision and position

Evifact is a **capability aggregator and evidence registry** for any software: it exposes a single reliable interface for every agent (Hermes, OpenCode, Claude Code, Codex, Cursor, custom agents) and for user interfaces to execute real tasks on systems that don't have a clean API, with auditable confidence.

**The Three Great Jobs:**
1. **Learn / Observe** — Show or capture a task from the user's browser/API/CLI/application, and record semantic evidence.
2. **Compile / Verify / Seal** — Convert the pipeline into a deterministic capability, measure its determinism, test it, and seal it with guarantees and implications.
3. **Use / Guard / Watch** — Cheap call without LLM with enforcing privileges and receipts, deviation monitoring and reassembly achieved.

## 2. Users

| Personality | Need | What he sees |
|---|---|---|
| Developer/User Individual Agents | “Let my agent do this task in my registered application without burning tokens” | `evifact learn` Then one MCP tool; Short card |
| Automation Engineer | Convert repetitive actions in SaaS/on-premises to a reliable API | CLI + SDK + Replay + Deviation Monitoring |
| Platform/Organization | Secure reliance on capabilities in multi-million dollar systems, auditing, governance | Enforced permissions, receipts, immutable registry, internal registry, enterprise policy |
| Security/Compliance | Know what the agent read/wrote and on what evidence | Evidence Ledger, Receipts, “unproven” report, hash |
| Ability publisher | Share a verified ability with others | `publish` + scan + clean reboot + signed release |
| UI builder/agent | Using the engine from its interface/agent | REST/WS/SSE + SDK + MCP + Code Mode |

## 3. Basic concepts

| Concept | Definition |
|---|---|
| **Target** | Any programming surface: website/web application, HTTP API, CLI/TUI, desktop application, file/database, binary (later) |
| **Bridge / Adapter** | Surface access facility (CDP, Evifact Add-on, BiDi, MCP/CLI Bridge, WebMCP, OS UI, HTTP…) |
| **Session** | Authorized context: browser/tab/session HTTP/terminal file with grant specified |
| **Trajectory** | Recorded trajectory: steps, inputs, semantic case differences, network responses, optional snapshots |
| **Evidence** | An immutable record of a semantic observation on a target, which has `evidence_id` verifiable |
| **Capability** | Executable module: IR + Inputs/Outputs + Conditions + Effects + Checkers + Evidence References |
| **Manifest** | Signed Capability Statement: Measured Guarantees Only + Effects + Limits + Releases |
| **Grant** | Explicit user/policy permission to bridge or asset/action/write, retractable |
| **Receipt** | Trigger Receipt: Ability Release, Input Fingerprint, Result, Impact Events, Evidence References, Judgment |
| **Watch** | Schedule/Activate Restart Anomaly Detection Capability |
| **Pack** | `.evifact` Archive for transfer/publication: Manifest + IR + Code + Verifiers + Redacted Evidence + Signatures |

## 4. User Journeys

### Flight A — First ability to read from a recorded browser in 10 minutes
1. `evifact init` ← Creates a local vault, Ed25519 signing key, defaults (no telemetric).
2. `evifact doctor` ← Detects browsers/profiles, associated extension status, CDP, available MCP tools.
3. `evifact bridge pair --extension` or `evifact bridge use cdp` ← connects a bridge.
4. User/Skill opens the application and runs the task (or commands the agent to `learn`); Evifact records.
5. `evifact learn "read account balance" --target https://app.example.com --mode guided` ← Produces draft capacity + evidence + report unless proven.
6. `evifact verify <cap>` ← differential restart; Displays success/time/determinism percentage; It fails closed if it does not pass.
7. `evifact seal <cap>` ← He signs the manifesto and closes the issue.
8. The agent communicates via MCP; Sees card ≤ 60 tokens; calls `evifact_call`; Implementation without LLM; A receipt is issued.

### Flight B — Safe writing ability
1. During `learn` in a writing class: intercept and cancel any writing request, register the intention to write as a contract (`intent`).
2. `compile` produces capacity with `effects: [write:orders, net:api.example.com]` and `confirm` requirements according to policy.
3. `verify --dry-run` uses a test environment/transaction if one exists; No real writing.
4. The call requires `allowWrites: true` + a confirmation transaction (user confirmation via UI/CLI or authorized institutional grant + amount/number cap).
5. The sandbox prevents any undisclosed influence; The receipt records the writing and its result; Retry only for reads or according to the idempotency policy.

### Journey C — Use of separate Hermes/OpenCode/UI
- **From Hermes/any MCP agent:** Adds Evifact server (`evifact mcp`); Tools are few and stable; When needed, Code Mode (`evifact_code`) is used to write a short scenario that moderately processes the results.
- **From OpenCode/Claude Code/Codex:** The same MCP + Skill tells the agent when to search for an ability, when to learn a new one, and how to read the “Unproven” report.
- **From a separate UI:** Connects to `evifact daemon` via HTTP/WS with local code; Displays library, directories, approvals, operations, monitoring, and editing capabilities. The engine is not UI based.

### Journey D — Deviation and Reform
1. `Watch` Restarts the ability periodically/on request/on call failure.
2. On semantic difference: classifies the deviation (UI/API/auth/rate/blocked) and generates a fix proposal + new guides.
3. Repair does not automatically upgrade sealed/published abilities; Requires full revalidation and policy (automatic for draft, manual/approval for sealed).

## 5. Functional Requirements

### 5.1 Learning and Capture
- **FR-L1 (Must):** Guided or observed path recording with steps, inputs, DOM/JSON/stdout differences, grid (with or without objects depending on policy), optional snapshots.
- **FR-L2 (Must):** Classification of each step/exchange (read/write/move/authentication) and reject the write execution during learning (intercept and cancel).
- **FR-L3 (Must):** Capture HAR/files and logs as alternate inputs.
- **FR-L4 (Should):** “agent contributes” mode: An agent that runs the browser via Evifact saves a route as a capability draft.
- **FR-L5 (Must):** Reuse a registered user session without copying passwords or cookies to the ability.

### 5.2 Assembly
- **FR-C1 (Must):** Reduce path to IR classifier types: steps nodes, inputs, outputs, pre/post conditions, effects, uncertainty classes.
- **FR-C2 (Must):** Deterministic extraction of HTTP templates, semantic selectors (role/name/testid/nearby text), state machines, data transformations.
- **FR-C3 (Should):** Automatically extract verification terms from verifier synthesis with counter-validation.
- **FR-C4 (Should):** Optional LLM assistance for assembly (layout/normalization/summarization) with registration of any part based on a model.
- **FR-C5 (Could):** Small specialized distillation of the non-deterministic part.
- **FR-C6 (Must):** Mandatory secrets check on all ability outputs; Secrets are references only.
- **FR-C7 (Must):** Detect conflicts/ambiguity in selectors and reject them (selector matching more than one element = error).

### 5.3 Verification and sealing
- **FR-V1 (Must):** N times differential restart (default 3, adjustable), countertests, holdout sample.
- **FR-V2 (Must):** Clean reboot (no profile/cookies) where applicable; Session dependency classification.
- **FR-V3 (Must):** Calculation of normalized statistics: trials/successes, determinism ratio, p50/p95 time, environment fingerprint.
- **FR-V4 (Must):** Refusal to seal if the thresholds are not passed (fail-closed) or if an unauthorized writing appears.
- **FR-V5 (Must):** Ed25519 stamp for the manifest + hash for the IR/code/auditors/evidence.
- **FR-V6 (Should):** An independent checker (`evifact inspect/verify-pack`) rechecks without trust in the producer.

### 5.4 Use and operation
- **FR-R1 (Must):** Capability call without LLM, with schema-verified JSON input.
- **FR-R2 (Must):** A box that turns on the capability with declared network/file/session/write privileges only.
- **FR-R3 (Must):** Signed receipt for each run with imprint of input/result and impact events.
- **FR-R4 (Must):** Write gate: `allowWrites` + confirm/dry trial + limits; Default rejection.
- **FR-R5 (Must):** `{code, message, next, evidence_refs?}` structured errors, with safe stop/retry behavior.
- **FR-R6 (Should):** Human handoff on CAPTCHA/2FA/push/decision; Don't skip it.
- **FR-R7 (Should):** Parallel operation with rate/synchronization limits per origin/bridge.

### 5.5 Context and intelligence
- **FR-X1 (Must):** Capacity card ≤ 60 tokens with fixed fields.
- **FR-X2 (Must):** `search`/`describe` On request, full details only injected when needed.
- **FR-X3 (Must):** Code Mode surface (`evifact_code`) returns only the final value of the model.
- **FR-X4 (Must):** Evidence retrieval by ID/OData is limited in size; No injection of logs/raw pages.
- **FR-X5 (Should):** Model routing policy (0..3) with token/time/cost caps.
- **FR-X6 (Should):** prompt caching via fixed prefix for installed library cards.

### 5.6 Monitoring and repair
- **FR-W1 (Must):** Checking the health status of local files without a network.
- **FR-W2 (Should):** Schedule/run monitor and deviation notification (SSE/WebSocket/webhook).
- **FR-W3 (Should):** Interactive fix on read-level failure; Suggesting a regrouping of writing; No promotion unless verified.

### 5.7 Sharing and registry
- **FR-G1 (Must):** Export/import `.evifact` with signature/hash/no-secret verification.
- **FR-G2 (Must):** `publish` Previews what will be sent first; `pull` Checks before installation.
- **FR-G3 (Should):** Registry (self-host/cloud) with clean replay gateway and trust levels.
- **FR-G4 (Should):** Publisher signature + Merkle-based auditing/append record.

### 5.8 Integration and interfaces
- **FR-I1 (Must):** Full CLI, MCP server (stdio + HTTP), REST/WS/SSE, SDK TS/Python.
- **FR-I2 (Must):** OpenCode/Claude Code/Codex/Hermes support via MCP; Skill facilities.
- **FR-I3 (Should):** Import/export OpenAPI 3.1, HAR, and generate compiled clients (TS/Python).
- **FR-I4 (Should):** Consume WebMCP, encapsulate OpenAI/Anthropic tool definitions.
- **FR-I5 (Could):** Complete separate Studio interface.

## 6. Non-functional requirements

| Category | Requirement |
|---|---|
| Performance | Recursive call: local overhead ≤ 50ms (no target time); Card ≤ 60 tokens; Default parallel operation 4; Maximum memory limit. |
| Reliability | No sealed recall silently fails; Each failure has a code of `next`; `fail-closed` write protection; SQLite Backup/Migration. |
| Security | No secrets in Qadrat/Register; Insulation imposes effects; Mandatory signature of the sealed/posted person; Refuse to inject Prompt. |
| Privacy | Local first, non-telemetric; External connection only with user/policy permission; Encrypt the session store and directories. |
| Compatibility | Windows 10+/macOS 13+/Linux Recent; Node 22/24 LTS; Chrome/Edge/Brave/Chromium/Vivaldi/Arc via CDP/extension; Firefox/Safari via BiDi/WebDriver (later). |
| Auditability | A record appended to hash strings and signatures; Receipts are exportable and verifiable without Evifact. |
| Usage | Clear command paths, translatable Arabic/English error messages, `doctor` diagnostic, documentation examples. |
| Maintenance | Small packets, pure band without I/O, single source generated schemes, nodal switch coverage. |

## 7. State machines

### 7.1 Capacity life cycle
`draft → compiled → verified → sealed → (published)` with branches:
- `verified --fail--> draft` (with failure report and evidence)
- `sealed --drift--> stale → (recompile) verified/sealed`
- `published → deprecated` / `revoked` (security)
- A sealed version cannot be modified; The change is a new version of semver (patch for patch, minor for compatible feature, major for breaking nodes).

### 7.2 Operational life cycle
`queued → running → succeeded | failed | blocked(needs_consent) | handed_off | cancelled | timed_out`
- `blocked` When writing/user login approval is required; Stop and do not exceed.
- Automatic retry only for repeatable read operations and with limits.

### 7.3 Grant life cycle
`requested → granted(scope, expires_at) → revoked | expired`
- scope: bridge + target/origin + action classes (observe, read, navigate, write, exec) + ceilings; The user immediately pulls it from the UI/CLI.

### 7.4 Monitoring life cycle
`active → (drifted) → candidate_needs_approval → verified → active`; Or `paused/disabled`.

## 8. Command surface and interfaces (brief; details in `08`)

### CLI
```text
evifact init | doctor | version | upgrade
evifact bridge list|status|pair|unpair|use|grants
evifact learn <name> --target <url|cmd> [--mode guided|observed] [--bridge auto|cdp|extension|bidi|browse|mcp:<name>] [--allow-hosts...]
evifact compile <draft-id>
evifact verify <cap-id> [--trials 20] [--claim smoke|standard|high] [--clean] [--dry-run]
evifact seal <cap-id>
evifact call <cap-id> --input '<json>' [--allow-writes] [--idempotency-key ...]
evifact search "<query>" | describe <cap-id>
evifact evidence get <evidence-id> | verify-ledger
evifact watch add <cap-id> --every 15m | list | run
evifact status | heal <cap-id>
evifact publish <cap-id> --dry-run | pull <cap-id>@<version>
evifact mcp [--stdio|--http <addr>] | daemon start|stop|status
evifact code '<script>'            # Code Mode sandbox
evifact export --openapi <cap-id> | import --har <file> | --openapi <file>
```

### MCP (Mini Constant Surface)
`evifact_status`, `evifact_search`, `evifact_describe`, `evifact_call`, `evifact_learn`, `evifact_verify`, `evifact_evidence`, `evifact_code`.
(8 tools; details and diagrams at `08`.)

### REST (local daemon)
`/v1/health`, `/v1/capabilities`, `/v1/capabilities/{id}`, `/v1/capabilities/{id}/call`, `/v1/learn`, `/v1/evidence/{id}`, `/v1/bridges`, `/v1/grants`, `/v1/approvals`, `/v1/jobs/{id}`, `/v1/events` (WS/SSE).

## 9. Failures and expected behavior

| Status | Behavior | `next` |
|---|---|---|
| Offline bridge | Clear refusal before starting the task | “Link the extension/activate CDP/launch the browser” |
| Selector matches multiple items | Ambiguity error, no random selection | “Add text/role/tab ID or use pairing mode” |
| Writing while learning | Intercept and cancel | “Finish learning and then run verify --dry-run” |
| Write None `allowWrites` | Reject `blocked` | “Request approval/add grants with write category” |
| CAPTCHA/2FA/Push | Stop and hand over to user | “Complete verification and then resume” |
| Deviation after changing the location | `stale` + Repair suggestion | “Review the new evidence and re-verify” |
| Threshold verification failed | No stamp | “Increase sample/fix parameters/reduce dependence on model” |
| Secret leak | Immediate rejection | “Convert the value to a secret reference” |

## 10. MVP acceptance criteria (Definition of Done)

1. New user completes Journey A on Windows or macOS in ≤ 10 minutes (with Chrome).
2. At least one read capacity from a logged in browser works 20/20 in the same environment and 19/20 in a clean reboot (or shows a session dependency reason).
3. `evifact call` from OpenCode/Hermes/any MCP client running without any LLM inside Evifact, and card ≤ 60 tokens.
4. The evidence log is independently verifiable, and any single byte modification is detected.
5. Undeclared or unauthorized writing attempts are rejected by automated tests 100%.
6. No secret in any capacity/package/registry; Screening tests pass.
7. CLI, MCP, REST, and SDK operate from the same state and store (single source of truth).
8. Green CI on Windows/macOS/Linux with local Chromium browser integration tests without external network.

## 11. Out of scope (explicitly)

- bypass CAPTCHAs/2FA/controls payment or steal sessions.
- Hijacking protocols of closed addons/altering other people's addons.
- Deep binary analysis/reverse engineering in MVP (later REA compilers).
- Cloud hosting for browsers or mandatory public registry.
- Full formal proofs in MVP; Independent inspection + differential replay is a foundation of trust, with a path to expand.
