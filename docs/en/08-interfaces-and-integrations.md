# 08 — Interfaces and Integrations (CLI / MCP / Daemon / SDK / Hermes / UI)

> Rule: All interfaces call **same engine** (via daemon); No duplicate business logic. Compatibility with any agent/interface is a prerequisite.
>
> December 2026 update: Complete rules for commands in `15`, Ev language in `14`, and MCP v2 deck in §10 below (7 tools including `evifact_run`, MCP revisions 2025-11-25 and 2026-07-28 stateless). What is in §10 replaces the conflict with §1–§3.

## 1. CLI (`evifact`)

### General
- Default output: JSON (readable with `--pretty`) + `--text` for humans; Exit codes:
  `0` Success, `1` General error, `2` Incorrect usage, `3` Policy rejected/blocked, `4` Verification failure, `5` Bridge unavailable, `6` Requires approval/delivery, `7` Conflict/version.
- `--json` / `EVIFACT_JSON=1`; `--quiet`; `--no-color`; Logs to stderr.
- Every error holds `{code, message, next}` on stdout/stderr by pattern.

### Basic commands (abbreviated)
```bash
evifact init [--home <dir>] [--name "..." ]
evifact doctor [--verbose] # Comprehensive diagnostics: store, switches, bridges, browsers, add-ons, Node, permissions
evifact version | upgrade

evifact bridge list # Available bridges/plugins/browsers and limits
evifact bridge status <id>
evifact bridge pair --extension # Create a QR code for the accompanying extension
evifact bridge pair --code <code> # End a pairing via CLI
evifact bridge use cdp --browser chrome [--profile default] [--mode user|isolated]
evifact bridge use browse [--bin browse] # OpenCode Browse bridge for declared reads only
evifact bridge use bidi --browser firefox
evifact bridge grants list|revoke <grant-id>

evifact learn "<goal>" --target <url|cmd> [--bridge auto|<id>] [--mode guided|observed]
                 [--allow-hosts a,b] [--no-bodies] [--max-steps 50] [--out draft.json]
evifact compile <draft-id> [--assist auto|local|frontier|off] [--budget 20000tok]
evifact verify <cap-id> [--trials 20] [--claim smoke|standard|high] [--clean] [--dry-run] [--holdout 5]
evifact seal <cap-id>
evifact inspect <cap-id>|pack.evifact [--verify-signatures]

evifact call <cap-id>[@<version>] --input '<json>' [--input-file f]
              [--allow-writes] [--approve] [--idempotency-key k] [--deadline 30s] [--fresh]
evifact code --file script.js [--json-input '{...}']   # Code Mode sandbox

evifact search "<query>" [--top 5] [--effect read|write]
evifact describe <cap-id>
evifact evidence get <evidence-id> [--fields ...]
evifact evidence verify-ledger [--from 0]

evifact status [--json] # Validity of capabilities of local files
evifact watch add <cap-id> --every 15m [--notify ...]
evifact watch list|run <watch-id>|remove <watch-id>
evifact heal <cap-id> --propose-only

evifact publish <cap-id> [--dry-run] [--to <registry-url>]
evifact pull <cap-id>@<version> [--registry <url>] [--trust <level>]
evifact pack <cap-id> -o out.evifact | unpack out.evifact

evifact export --openapi <cap-id> -o openapi.json
evifact import --har capture.har --name "..."
evifact import --openapi api.json

evifact daemon start|stop|status
evifact mcp [--stdio | --http 127.0.0.1:0] [--profile <name>]
evifact serve [--port 0] # REST for daemon/UI
evifact skill install [--for opencode,claude,codex,hermes]
```

### Recall examples (short results)
```json
// evifact call read_account_balance --input '{"account_id":"A1"}'
{
  "ok": true,
  "receipt_id": "rcpt_0123",
  "output": { "balance": 120.5, "currency": "USD" },
  "evidence_refs": ["evd_aaa", "evd_bbb"],
  "cache": "miss",
  "latency_ms": 430
}
```
```json
// Unauthorized writing error
{ "ok": false, "code": "write_requires_consent",
  "message": "Ability to declare the effect of a write on api.example.com",
  "next": "Retry with --allow-writes after user approval or create grant with write class",
  "evidence_refs": ["evd_ccc"] }
```

## 2. MCP server

**Transport:** stdio (default for proxies) + optional local HTTP. **The surface is intentionally small** (8 widgets) to provide context; Details requested when needed.

| Tool | Function | Most important input | Output (brief) |
|---|---|---|---|
| `evifact_status` | Engine/Bridges/Capabilities status | `{}` | Health + `next` if necessary |
| `evifact_search` | Search in the ability library | `query`, `effect?`, `top?` | Cards (`≤5`) |
| `evifact_describe` | Ability Description | `id` | Contract + Conditions + Effects + Limits + `next` |
| `evifact_call` | Implementation of the ability | `id`, `input`, `allow_writes?`, `idempotency_key?`, `deadline?` | Short result + `receipt_id` + `evidence_refs` |
| `evifact_learn` | Start learning/compiling a new task (interactive/using a path) | `goal`, `target?`, `mode?`, `bridge?`, `allow_hosts?` | Draft/ID + Step `next` |
| `evifact_verify` | Check capacity | `id`, `trials?`, `clean?`, `dry_run?` | Measurements report + pass/fail |
| `evifact_evidence` | Retrieving “unproven” evidence/report | `id` | Summary/Restricted fields |
| `evifact_code` | Code Mode | `script` (short JS/TS), `inputs?` | Final value only + trace/identifiers |

**rules:**
- Tool outputs ≤ default token limits (call ≤ 800, search ≤ 600, describe ≤ 1500, error ≤ 150). `next` One step process.
- `evifact_learn` never performs writing while learning; Returns clear status/instructions (including tab opening/delivery to user when needed).
- **Resources/Prompts are optional:** resource for each card/description (`evifact://cap/<id>`), short prompt for correct usage.
- **JSON schemas** per instrument (`outputSchema`) — compatible with modern MCP clients; JSON-RPC errors/result `{ok:false,code,next}`.
- **MCP/HTTP authentication:** stdio depends on local process + daemon token; HTTP: `Authorization: Bearer <token>` + origin/host check.

## 3. Code Mode Sandbox (`evifact_code`)

- JS/TS is limited within the daemon (no `fs`/network/direct process; only `evifact` interface available with grant privileges).
- API:
```ts
evifact.status()
evifact.search(q, opts?)
evifact.describe(id)
evifact.call(id, input, opts?)
evifact.evidence(id)
// Forbidden: require/import/process/fetch/fs/Buffer, unannounced call attempts are rejected.
```
- Limits: script size, execution time (default 10s), tokens/capacity calls, output size.
- Every call goes through the same capacity/write policy; If it needs `write` it is denied/asked for approval (the script cannot grant itself).
- Result: final value only (JSON-serializable) + `artifacts/evidence_refs` shortened; Do not print intermediate details unless authorized (limited).

## 4. Daemon API (REST/WS/SSE)

- **Address:** `http://127.0.0.1:<port>` (dynamic port written at `run/daemon.json` with token `run/daemon.token` with permissions 0600).
- **Authentication:** `Authorization: Bearer <token>` for all requests (even loopback); `Origin`/`Host` are identical.
- **Key Points:**
```
GET  /v1/health
GET  /v1/status
GET  /v1/capabilities?query=&effect=&limit=
POST /v1/capabilities/{id}/call
POST /v1/learn # Create a draft/capability
POST /v1/capabilities/{id}/verify
POST /v1/capabilities/{id}/seal
POST /v1/capabilities/{id}/publish
GET  /v1/evidence/{evidence_id}
GET  /v1/evidence?subject=&since=
POST /v1/evidence/verify
GET  /v1/bridges ; POST /v1/bridges/pair ; POST /v1/bridges/{id}/use
GET  /v1/grants ; POST /v1/grants ; DELETE /v1/grants/{id}
GET  /v1/approvals ; POST /v1/approvals/{id}/decision
GET  /v1/jobs/{id} ; DELETE /v1/jobs/{id}
GET  /v1/runs?capability={id} ; GET /v1/receipts/{id}
GET /v1/events # SSE for UI
WS /v1/stream # Subscribe to monitoring/updates
```
- **Response wrapper:** `{ ok, data, error? , request_id }`; `{code, message, next, details?}` errors.
- **Job/async:** Long operations (learn/verify/publish) return `202` + `job_id`; `GET /jobs/{id}` for case; SSE/WS broadcasts `job.updated`, `capability.changed`, `run.finished`, `approval.requested`, `bridge.status`.
- **Approvals:** `approval` request displays in UI/CLI/Notice; The decision is signed/recorded with the identity of the local user; No automatic approval in interactive mode; Its policy in institutions is documented.
- **Idempotency:** `Idempotency-Key` for POST; We return the same result within 24h (internal daemon contract); For external servers only follow their documentation.

## 5. SDKs

### TypeScript/JavaScript
```ts
import { Evifact } from "@evifact/sdk";
const ev = new Evifact(); // Reads the daemon socket/token automatically
const caps = await ev.search("orders");
const out = await ev.call<{ total: number }>("read_orders", { status: "open" });
// code mode
const res = await ev.code(`const o = await evifact.call("read_orders", {status:"open"}); return o.total;`);
```
- `@evifact/sdk` Generator of types of capability diagrams; Supports Node/browser (via HTTP daemon); **He does not grant powers himself**.
- Python (later/parallel): `evifact` client (httpx/urllib) + `evifact.call(...)` + CLI via stdin JSON; Same contract.

### Tools rated for ability
- `evifact export --openapi <cap-id>` produces OpenAPI 3.1 for (request/response schemas + security refs) operation.
- Generated OpenAI/Anthropic tool definitions (JSON schemas) for selected capabilities to help integrate with any platform.

## 6. Agent integration (Hermes / OpenCode / Claude Code / Codex / Cursor / any MCP)

### General setup
```json
// MCP setup pattern is majority (check your proxy syntax):
{
  "mcpServers": {
    "evifact": {
      "command": "evifact",
      "args": ["mcp", "--stdio"],
      "env": { "EVIFACT_HOME": "C:\\Users\\<you>\\AppData\\Local\\Evifact" }
    }
  }
}
```
- **Hermes:** If it supports MCP stdio/HTTP add it as above or `evifact mcp --http 127.0.0.1:<port>` with token; If it only supports HTTP/REST tools, use REST (`/v1/capabilities`, `/call`) or wrap it in one. We do not assume a special formula; We declare stable MCP/REST/SDK contracts instead.
- **OpenCode:** Add MCP server in its settings + install `evifact skill install --for opencode`; The agent can call the tools directly or run `evifact` from the terminal (same engine). **Does not use a closed extension protocol**; The OpenCode Browse bridge is only exploited as a tool/CLI via `bridge use browse` for declared reads.
- **Claude Code / Codex / Cursor:** MCP stdio + Skill; For Cloud in Chrome/ChatGPT extension: **No** We use native-host/private protocol; Our alternative is the companion add-on to Evifact or the official CDP.
- **Framework/multi-agent:** Each agent/branch can have a deck limited to `profile` (eg `--profile read-only` only allowed tools/abilities appear); The sub-agent cannot grant authority.

### Suggested Skill Content (Short ≤ ~900 tokens)
```text
Evifact: Before inventing a way to work with a system, look for an ability:
- evifact_search(query) → cards; evifact_describe(id) for the full contract.
- evifact_call(id, input) to execute; If successful, return the result and receive_id only.
- If an ability is lost or fails by deviation: evifact_learn then evifact_verify (require user approval before any writing).
- Do not write secrets in input; Use references/sessions. Do not bypass CAPTCHA/2FA/payment; Use human delivery.
- Use evifact_code only to merge multiple calls and reduce context. Errors carry next — follow it.
```

## 7. Detached UI (Evifact Studio)

- **Architecturally:** A standalone application (Tauri/Electron/Next as desired) that connects to the daemon (`REST + SSE/WS` + local token). Does not import daemon internal packages; Only `08/05` contracts are used.
- **Screens:**
1. **Home/Doctor:** Bridge status, Evifact add/association, browser and extension discovery (read-only), permissions.
2. **Library:** Search/filter capabilities, card + details, status (draft/verified/sealed/stale), versions.
3. **Learning:** Select target/bridge, view recording steps/footage, pause/hand over, review evidence before assembly.
4. **Verification:** Restart reports (success, time, deterministic), failure/unproven, version comparison.
5. **Approvals:** Write requests/pending grants with details of effect, origin, amount/limit, decision and record.
6. **Monitoring and deviation:** Capacity status, history of operations, suggestions, approval of regrouping.
7. **Guides:** View/Search records, Check string, Export.
8. **Registry:** Deploying/retracting/inspecting packets, trust policies.
- **Format:** Local/desktop web interface; Arabic/English and RTL support; Instant sync via SSE/WS; Don't store secrets in the local browser; Uses sessions/token from the UI of the daemon.
- **Why separate?** Any team can build their own interface or use Evifact from the agent only; The engine has no interface; Facilitates embedding into institutional environments.

## 8. Integration with standard systems

| Standard/Formula | Use in Evifact |
|---|---|
| **MCP** | Basic toolkit for agents (stdio + HTTP) |
| **OpenAPI 3.1** | Export/import API capability; Keep references safe |
| **HAR 1.2** | Import exchanges as guides/drafts |
| **WebMCP** | Consumption of advertised website tools; Optional publishing later |
| **JSON Schema 2020-12** | All contracts and inputs/outputs |
| **RFC 8785 JCS** | Legal hash/signature encoding |
| **Ed25519 / SHA-256** | Signature and hash |
| **OpenTelemetry (optional)** | Local tracking/metrics; Externally disabled by default |
| **SBOM (CycloneDX/SPDX)** | Releases and Supply Chain |
| **ACP/A2A/ARD (future)** | Representing Evifact capabilities in other agent protocols (deployable manifest) |

## 9. Backward compatibility and contracts

- Semver for each package and interface; `ir_version`/`manifest_format`/`evidence_format` Consensus was decided.
- Breaking changes in MCP/HTTP only in `/v2` or major version with support period and compatibility layer; Do not remove v1 tools before 6 months notice.
- Contract tests against OpenCode/Hermes/Claude Code/Codex (where environment is available) + MCP nodes, in CI.
- SDKs generated from the same blueprints; Document examples for each language.

## 10. December 2026 Update — Ev, Flexible Commands, and MCP v2

> Latest CLI reference: `15`; For language: `14`; For MCP surface: ADR-0019. Where the following conflicts with §1–§3 above, it is approved.

### 10.1 CLI
- Complete rules in `15`: `run` (file/`-`/`-e`), `call`, `do`, `check/fmt/test/repl/ast/dis/compile`, aliases, pipes via stdin, and `shebang`.
- **Supported exit codes:** `0` Success, `2` Use/Entry, `3` Policy Blocking, `4` Verification/Contract/Signature Failure, `5` Run/Bridge Failure, `6` Human Handover, `7` Out of Resources, `8` Conflict/Schema (replaces table §1).
- **stdout** JSON only (encapsulated result or error), **stderr** progress/log/trace; `--fields/--limit/--token-budget` to lower the context; `--dry-run` and `--allow-writes` without overflow.
- All doors (CLI/`-e`/alias/`do`/REST/MCP/SDK) end to the same AST/engine and grants; `-e` is not sealed and has no validity.

### 10.2 Deck MCP v2 (ADR-0019)

| Tool | Function | Note |
|---|---|---|
| `evifact_status` | Engine/Bridge/Library Health | Replace `doctor` in context |
| `evifact_search` | Research abilities | Cards ≤ 5 |
| `evifact_describe` | Ability Contract + Relics + Limits | ≤ 1500 tokens |
| `evifact_run` | Run Ev program (text/AST) or `capability`+`input` | Intelligence main tool; One result + receipt |
| `evifact_learn` | Start learning/assembly (no writing) | Interactive/from path |
| `evifact_verify` | Check/dry test/clean restart | Measurements report |
| `evifact_evidence` | Retrieve evidence/“unproven”/check string | with id only |

- **v1 aliases:** `evifact_call` → `evifact_run` (power mode); `evifact_code` → `evifact_run` (legacy JS compatibility not recommended). New instruments are not added except by ADR decision.
- **Revisions:** `2025-11-25` (`tools/list` + `outputSchema`/annotations) and `2026-07-28` neither protocol sessions nor `initialize`; Each request carries `_meta` (client version/capabilities/identity) and the server executes `server/discover`. The case is all in IDs/abilities/receipts, not in `Mcp-Session-Id`.
- **Output:** `structuredContent` + `outputSchema` for each tool; `annotations` is honest (no readOnly claim for write operations); `next` One step process; No reliance on Sampling/Logging/Roots.

### 10.3 Code Mode
- Ev is the basic Code Mode (write the `.ev` program once). The old JS/TS box `evifact_code` remains enabled for compatibility and testing only, with the same grant/writing rules.
- `evifact_run` via MCP/HTTP accepts `source`, `program` (AST JSON) or `capability`+`input`; Volume/Fuel/Memory limits are applied as minimums as the session is granted.

### 10.4 Agent integration
- Skill becomes **Ev Card** (`evifact doc --ai`, ≤ 700 tokens) + references upon request; Principle: “Find/call a capability, otherwise write a short Ev program and check before running, don't write without approval.”
- All MCP clients (Hermes/OpenCode/Claude Code/Codex/Cursor) use the same mini-deck; `--profile read-only` Reduces visible tools/abilities.
