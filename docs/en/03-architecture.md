# 03 — Architectural

> December 2026 update: The kernel is now Rust + Ev language (ADR-0015/0016/0022). Full details at `13–16`; Section `12` below summarizes the architectural impact and replaces parts of §5/§6/§7/§10.

## 1. Architectural principles

1. **Pure Domain:** Sensitive decisions (verification, authority, policy, ID calculation) are pure functions without I/O and without network, testable and auditable.
2. **Separation by Boundaries:** `generator` (assembler/model) does not have authority; `verifier`/`checker` separate; `runtime` imposes; `ledger` stores. (PCA principle.)
3. **The engine is the source of truth:** UI/CLI/MCP/any proxy are just clients of the engine via the daemon.
4. **Local first:** Everything works offline; Registry and cloud add-ons.
5. **Adapters & Swap Limits:** Each bridge/deck carefully declares its capabilities and limits; What he cannot guarantee is rejected and not guessed.
6. **Explicit and migratable versions:** For each format `v1`; Reject unknown versions instead of guessing.
7. **Less assumptions:** Small packages, stable interfaces, no reliance on closed plugins or proprietary protocols.

## 2. System diagram (C4 simplified)

```mermaid
flowchart TB
  subgraph Clients["Clients/Agents"]
    H[Hermes]
    O[OpenCode / Claude Code / Codex / Cursor]
    UI[Evifact Studio — Separate UI]
    SDK[SDK TS/Python]
    CLI[evifact CLI]
  end

  subgraph Daemon["Evifact Daemon (local)"]
    API[Control API: REST/WS/SSE \n MCP stdio/http]
    AUTH[Auth/Pairing + Grants + Policy Engine]
    JOBS[Job Queue + Locks + Scheduler (Watch)]
    CTX[Context Compiler\ncards / search / describe / Code Mode]
    ENGINE[Domain Core]
    LEDGER[(Evidence Ledger\nSQLite WAL + hash chain)]
    STORE[(Capabilities + Packs\ncontent-addressed)]
    SEC[(Secrets/Session refs\nOS keychain + sealed store)]
  end

  subgraph Core["Domain Core (pure)"]
    IR[Capability IR + Schemas]
    COMP[Compiler\n(deterministic extraction + model assist)]
    VER[Verifier\ndifferential replay + counterfactual]
    SEAL[Sealer/Manifest\nEd25519 + measured guarantees]
    RT[Runtime/Sandbox\neffect enforcement + receipts]
  end

  subgraph Fabric["Browser/System Fabric (Adapters)"]
    CDP[CDP Attach\n(Chrome/Edge/Brave/...)]
    EXT[Evifact Bridge Extension (MV3)\nloopback WS + chrome.debugger]
    BIDI[WebDriver BiDi\n(Firefox/Safari)]
    MCPB[Tool Bridges\nOpenCode Browse / Playwright MCP / ...]
    WEBMCP[WebMCP Consumer]
    HTTP[HTTP/API adapter]
    CLIADP[CLI/PTY + FS]
    OSUI[OS UI/accessibility fallback]
  end

  subgraph Targets["Goals"]
    WEB[Web Applications/Recorded Sessions]
    APIS[HTTP APIs]
    COMMANDS[CLI Tools/Desktop Applications]
    EXT3[Browser extensions\n(UI/service worker/extension pages)]
  end

  H & O & SDK & UI --> API
  CLI --> API
  API --> AUTH --> JOBS --> ENGINE
  ENGINE <--> CTX
  ENGINE --> COMP & VER & SEAL & RT
  COMP --> LEDGER
  VER --> LEDGER
  RT --> LEDGER
  ENGINE <--> LEDGER & STORE & SEC
  COMP & VER & RT --> Fabric
  Fabric --> Targets
  EXT <--> WEB
  CDP <--> WEB
  EXT --> EXT3
  MCPB --> EXT3
```

## 3. Compile Pipeline

```mermaid
flowchart LR
  A[Trajectory + Evidence] --> B[Semantic Diff & Classification]
  B --> C[Typed Task IR]
  C --> D{Witnessed deterministic?}
  D -- Yes --> E[Symbolic extraction:\nHTTP templates, semantic locators, state machines]
  D -- No --> F [Model-assisted planning /\nspecialist distillation (optional)]
  E --> G[Verifier synthesis:\npre/postconditions + counterfactual checks]
  F --> G
  G --> H{Differential replay\n+ holdout + clean run}
  H -- Failure --> I[Report + limits + more evidence]
  H -- Success --> J[Seal manifest:\nmeasured guarantees + effects + evidence IDs]
  J --> K[Capability artifact\n(draft→verified→sealed)]
```

**Golden rule:** The outputs of any model are included as a “draft proposal” within the constraints of the plan and policy; She can't:
- Declaration of effects that are less than reality,
- issuing a signature,
- Bypassing the examiner/verifier,
- Add secrets,
-Granting itself authority.

## 4. Execution flow

```mermaid
sequenceDiagram
  participant A as Agent/UI/CLI
  participant D as Daemon
  participant P as Policy+Sandbox
  participant B as Adapter (e.g. Extension/CDP)
  participant L as Evidence + Receipts
  A->>D: call(cap_id, input, grants?, allowWrites?)
  D->>D: validate input schema + load sealed capability (hash check)
  D->>P: evaluate effects vs grants + write gate
  alt is not authorized
    P-->>A: blocked {code, next}
  else is authorized
    P->>B: execute IR step(s) with only declared effects
    B-->>P: observations/results/evidence events
    P->>L: append evidence records + run receipt
    P-->>A: result + receipt_id + evidence_refs
  end
```

## 5. Packages (Monorepo)

| Package | Responsibility | Limitations |
|---|---|---|
| `packages/domain` | Types, zod/JSON Schema, IDs, Errors, Policy, Order/Purity | None I/O, None Node APIs |
| `packages/canonical` | JSON Canonicalization (RFC 8785), SHA-256, base32/hex, Ed25519 wrappers | pure |
| `packages/evidence` | Ledger, hash string, append, query, independent verification, export/import | Storage access via interface |
| `packages/ir` | Definition of IR, capacity, manifest, receipt and card | Single source diagrams |
| `packages/compiler` | Downpath to IR, deterministic extraction, composition of validators, LLM suggestion engine behind interface | Does not sign or implement effects |
| `packages/verifier` | Differential replay, countertests, holdout, statistics, judgment | only writes verification logs |
| `packages/seal` | hash compute, sign/verify, build pack, check secrets | does not read raw secrets |
| `packages/runtime` | Capacity implementation inside a box, forcing effects, receipts, safe retry | rejects any undeclared effect |
| `packages/context` | Cards, Research/Description, Code Mode host, Token Budgets | Does not leak raw evidence |
| `packages/adapters/http` | HTTP/API implementation, OpenAPI/HAR import | Respect policy |
| `packages/adapters/browser-cdp` | CDP attach, sessions, intercept, snapshots, network | declare boundaries |
| `packages/adapters/browser-bidi` | Firefox/Safari WebDriver BiDi | Announces limits |
| `packages/adapters/browser-extension` | Client talking to Evifact plugin via WS loopback | Doesn’t trust local network without token |
| `packages/adapters/tool-bridge` | MCP/CLI bridges (OpenCode Browse, Playwright MCP, …) | Read/declared limits |
| `packages/adapters/webmcp` | Consumption of WebMCP tools | Same evidence policy |
| `packages/adapters/cli-pty` | Terminal/Commands/Files | Allow lists |
| `packages/adapters/os-ui` | fallback access/mouse/pad | requires explicit grant |
| `packages/bridge-extension` | MV3 add-on code (manifest, background, content, popup) | Minimum permissions, user consent |
| `packages/daemon` | HTTP/WS/SSE, auth, functions, locks, monitoring, source of truth | loopback only |
| `packages/mcp` | MCP server (stdio + HTTP) with minimal tools | Thin over engine |
| `packages/cli` | User commands | Thin |
| `packages/sdk-js` / `packages/sdk-python` | Classified clients | Generated contracts |
| `packages/registry-client` | publish/pull/search | Checks before installation |
| `packages/skills` | Skill for OpenCode/Claude/Codex/Hermes + prompt pack | Gradual disclosure |
| `apps/studio` | Separate UI (optional) | Connects to daemon only |
| `registry/` | Registry Service (Optional, Cloudflare Worker + D1) | Doesn't keep secrets |

> Note: The `browser-cdp` bridge in Evifact has its own `Fetch` interception, write protection, and deflections, because the add/CDP gives us raw control. The `tool-bridge` bridge (like Browse) does not claim these guarantees; It is used for reads only and `limitations` is declared in the capacity.

## 6. Process Model

```text
evifact (CLI) ──(named pipe/localhost + token)──► evifactd (daemon per user)
                                                      ├─ SQLite WAL (single writer)
                                                      ├─ Browser sessions (CDP/extension/BiDi)
                                                      ├─ Job queue + Watch scheduler
                                                      ├─ Local WebSocket/HTTP (REST/SSE)
                                                      └─ shims for MCP stdio clients (proxy)
evifact mcp --stdio ◄── stdio JSON-RPC ── Agent (Hermes/OpenCode/...)
        └─ proxy to daemon (or in-process engine for embedded/headless mode)
```

- **Automatic start:** CLI/MCP starts the daemon when needed if it is not running (`daemon start`), with single-instance.
- **Multi-process locking:** SQLite transaction lock cross-process (as in the `src/lock.ts` pattern in api-anything; a reusable pattern with standalone design) + session file locking.
- **Tasks:** `job_id`, status, cancel (AbortSignal), deadline, idempotency keys, synchronization limits per bridge/origin.
- **Shutdown:** SIGINT/SIGTERM/Win shutdown signals; Clean closing of sessions and writing of outstanding receipts; timeout limited.
- **headless/CI mode:** `evifact run --config` No permanent daemon, no interface box, no user interaction (writes fail if not authorized previously).

## 7. Storage

Default path: `%LOCALAPPDATA%\Evifact` (Win) / `~/Library/Application Support/Evifact` / `$XDG_DATA_HOME/evifact`, changeable via `EVIFACT_HOME`.

```text
$EVIFACT_HOME/
  config.json # non-confidential settings + versioning schema
  identity/ed25519.* # signing key (restricted privileges or keychain)
  evifact.db                 # SQLite WAL: capabilities, evidence, runs, grants, jobs, watches
  evidence/blobs/xx/hash # (optional) encrypted blobs of evidence
  capabilities/<sha256>/     # IR + code + verifiers + manifest (content-addressed)
  packs/<id>/ # Imported/exported .evifact packages
  secrets/ # sealed store (AES-256-GCM with key from OS keychain or EVIFACT_KEY)
  cache/ # search results/description/cache Cache capabilities
  logs/ # Spinning cleaned logs
  run/ # daemon sockets/codes (0600)
```

### Main tables (abbreviated)
- `evidence(id PK, seq, format, subject_id, producer, observation_hash, body_json, prev_hash, record_hash, sig, created_at)`
- `capabilities(id, version, status, ir_hash, manifest_hash, sealed_at, supersedes)`
- `capability_artifacts(cap_id, version, kind, sha256, path)`
- `runs(id, cap_id, version, status, started_at, finished_at, receipt_id)`
- `receipts(id PK, run_id, cap_id, verdict, body_json, sig, created_at)`
- `grants(id PK, subject, scope_json, status, expires_at, created_at)`
- `approvals(id PK, run_id, kind, request_json, decision, decided_at, decided_by)`
- `watches(id PK, cap_id, schedule, status, last_run_at, last_verdict)`
- `jobs(id PK, kind, state, payload_json, created_at, updated_at)`
- `meta(key, value)` for chart versions and migrations.

**Posts:** `migrations/000N_*.sql` with table `schema_migrations`; Test an upgrade from every previous supported version; Backup before migration.

## 8. Data Model Concepts → Schemas

Official diagrams at `specs/`:
- `evidence.schema.json` — Directory record (with `evidence_format: "evifact.evidence/v1"`).
- `capability.schema.json` — IR/Capacity.
- `manifest.schema.json` - ​​The signed manifest.
- `receipt.schema.json` — the receipt.
- `capability-card.schema.json` — Context card.
- `bridge-grant.schema.json` — Grant the bridge.
- `program.schema.json` — AST Legal Ev Program (`evifact.program/v1`).
- `evifact-lang.ebnf` — Complete Ev grammar (grammar reference).

Rules:
- Everything JSON is representable; Signature/Hash via legal encoding (RFC 8785 JCS).
- Each sealed file has an SHA-256 hash; The name of the capability/version is not enough to trust, the hash is the reference.
- No secret fields; Evaluate secrets via references (`secret:`, `session:`, `keychain:`).
- Additional unknown fields are rejected in security formats (`additionalProperties: false`).

## 9. Adapter Contract Limits

Each adapter (desktop/browser) implements a conceptually unified interface:

```ts
interface Adapter {
  readonly kind: string;
  describe(): AdapterDescription;      // capabilities, limitations, version, guarantees
  probe(): Promise<AdapterStatus>;     // connected, paired, permissions, next
  open(session: SessionSpec): Promise<SessionHandle>;
  observe(session: SessionHandle, req: ObserveRequest): Promise<Observation>; // evidence events
  act(session: SessionHandle, step: ActionStep): Promise<ActionResult>;       // policy-checked
  network?: { capture(...); intercept(policy); } // where is supported
  handoff?(session: SessionHandle, reason: string): Promise<HandoffResult>;
  close(session: SessionHandle): Promise<void>;
}
```

`AdapterDescription.guarantees` An explicit array such as: `raw-cdp`, `intercept-write`, `signed-in-profile`, `multi-tab`, `extension-debugger`, `network-bodies`. Any unstated warranty is not used in learning/verifying/writing reliance upon it.

## 10. Proposed technologies (and their reasons)

| Decision | Choice | Reason |
|---|---|---|
| Language/Time | TypeScript 5.x (strict) on Node.js ≥ 22 (22/24 LTS support) | MCP/browser/api-anything compatibility, adequate performance, ESM |
| Director/Monorepo | pnpm workspaces + project references | Fast installation, good insulation, selective construction |
| Test | `node:test` + `node:assert` | No heavy frame; Compatible with the reference repository method; localhost only |
| Formatting/lint | Biome | Fast and unified |
| Schemas | zod as source + generate JSON Schema | runtime verification + explicit contracts |
| | SQLite WAL storage via `node:sqlite` (Node 22+) or better-sqlite3 when needed | Local, durable, no separate service; `node:sqlite` reduces dependencies |
| Encryption | Ed25519 (signature), AES-256-GCM (storage), cross-modular OS keychain available per platform | Standard, independent verification |
| daemon | HTTP (Node `http2`/undici) + WebSocket (`ws`) + SSE | No frame heavy; Clear contracts |
| MCP | Official SDK for MCP or thin JSON-RPC implementation over stdio/http | Hermes/OpenCode/Claude/Codex compatibility |
| Browser | Live CDP + MV3 add-on; Optional Playwright for test parties; BiDi later | raw control and real guarantees |
| Box | Child process with limits + Network/file restriction + WASM for portable capabilities (later) | Physical enforcement of effects |
| Visibility | Separate UI (Tauri/Electron/Next as desired) via REST/WS | Does not restrict the engine |
| License | Apache-2.0 (proposed) | Explicit patent grant + contribution protection + institutional acceptance; Negotiable decision |

## 11. Deployment and operation

### Operating modes
1. **Local single (default):** CLI + daemon + Evifact add + MCP. No external network.
2. **CI/Headless:** `evifact run` No header, limited pre-grant, no write by default.
3. **Team/Organization:** Internal central daemon (behind VPN/inside network) with authentication, policies, audit log; Copies can be run for isolation.
4. **Public/Private registry (optional):** Separate service (Worker + D1 or Postgres) with no secrets; Installation is achieved locally.
5. **Managed Cloud (future):** Cloud browsers/multi-tenant isolation via new switches, without changing scope.

### Targeted performance budgets
- `overhead` local for deterministic call (no target time): ≤ 50ms p95.
- daemon startup ≤ 500ms on SSD; Reconnect bridge ≤ 2s.
- Card capacity ≤ 60 tokens; Response `describe` ≤ 1500 tokens by default.
- Default 4 parallel execution (adjustable); Default memory limit of 512MB for daemon + isolation capability.
- Evidence log: asynchronous append with synchronization at verification boundaries; O(log n) ID query.

### Points of failure and degradation
| Failure | Deterioration |
|---|---|
| Browser/extension interruption | Task fails with `bridge_unavailable` and `next`; Standardized capabilities that support HTTP direct reading will still work if they have an alternate path declared |
| Signature failure/missing key | Sealed capabilities remain verifiable with the public key; New signature requires reformatting/spare key |
| The disk is full | Rejecting new operations before corruption; Rotate records; Safe cache cleanup |
| Modify the capacity file | Detect hash mismatch and refuse execution (`integrity_error`) |
| Schema version conflict | Read refused at higher unsupported version + `next: upgrade` |

## 12. December 2026 Update — Rust kernel and Ev language (replaces parts of §5/§6/§7/§10)

> Latest reference: `13`, `14`, `15`, `16` and decisions `ADR-0015…0022`. The following summarizes its direct architectural impact.

### 12.1 New operating architecture

```text
  .ev ─► ev-syntax ─► ev-check (types/traces/total/contracts) ─► AST legal (JCS/SHA-256)
                                                         │
                         ┌───────────────────────────────┴───────────────────────┐
                         ▼                                                       ▼
               Capacity IR v1 (http/browser/…)                         Bytecode evc/v1
                         │                                                       │
                         └──────────────► ev-runtime (effect broker) ◄───────────┘
                                              │ Grants/Policy + Approvals
                                              ▼
                               bridges (CDP / Extension / BiDi / HTTP / CLI / MCP)
                                              │
                                              ▼
                               Result + Receipt + Evidence (JSONL+CAS by default)
```

- **Kernel:** crates Rust (`crates/ev-*`) with one binary `evifact`; `evifactd` optional for daemon/jobs/watch; One-time run (`evifact run`/`call`) requires neither daemon nor Node.
- **VM:** Small stack/registers, tagged values ​​in arena, no GC, mandatory `fuel`/memory/time, deterministic `Map` and scalar/Unicode parity, no JIT and no native Ev calls; Details in `16` §4.
- **Default storage (ADR-0020):** JSONL append + content-stored blobs (SHA-256); SQLite is an optional feature. Same logical path (`$EVIFACT_HOME`) with `log/` replacing `evifact.db` in default.
- **Clients/Interfaces:** CLI (Rust), MCP (Rust), daemon (Rust), SDK JS/Python, Studio, and Registry (TS/Worker) all talk the same contracts to the engine/kernel; There is no business logic in the peripheries.

### 12.2 Language as a first-class component
- `specs/evifact-lang.ebnf` and `specs/program.schema.json` are official contracts; Compatibility tests (conformance fixtures) before any implementation.
- New capacity = IR/bytecode + contract obligations + signed manifest + evidence. Temporary Ev programs (`run -e`) are neither sealed nor grant additional authority.
- `evifact do` (optional with model assistance) produces an **Ev plan** that is checked and displayed before execution; No automatic writing (`15` §5).

### 12.3 Unless changed
- Decoupled compiler/checker/executor/log (PCA), transparency and fail-closed typing, public bridges only (no takeover on native hosts), reference secrets, clean replay gateway, `.evifact` open format, JCS/Ed25519/SHA-256.
- The `Browser Fabric` (`04`), Security Policy (`07`), and Registry (`09`) components remain the same except where `13–16` indicates Update (MCP Surface, Storage, Execution Plan).
