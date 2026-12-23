# 23 — Reliability and end-to-end integration with live systems: exact standards and uses

> **Purpose:** To make Evifact **reliable, scalable** and **integratable with every type of live system** with the best published global standards, no guesswork: each standard here has a version, status history, and source in §11, and each Evifact-specific default is labeled “Default to Measure.”
> **Status:** December 2026; No code plan. Exterior **documentary description** subject to change; Internal numbers **Design goals not yet measured**.
> **Relationship:** Builds on `17` (standards), `18` (composition of conditions), `19` (defaults), `20` (gaps), `21` (technologies), `22` (use and value); And the new decisions `ADR-0039` (reliability nodes), `ADR-0040` (transformers and standards layer), `ADR-0041` (no guessing and version locking) in `12`.

## 0. “No Guessing” rule

| Symbol | Meaning | Dealing in Evifact |
|---|---|---|
| ✅ | Published/stable standard (RFC, ISO, specification with an announced version) | Implemented verbatim where mandatory (`MUST`); Tested with official conformity |
| 🟡 | IETF Draft / Community Group Report / Experimental Semantics | Optional Behind a feature flag, a version/date is announced, and its stability is not claimed; May change without notice |
| 🔵 | Default for Evifact (not external standard) | Logged at `19`/`config`, measured in CI/Pilot, subject to change by | decision

**Mandatory rules:**
1. **Optional feature not supposed to be supported by server/system**: runtime detection (`detect`); Its absence = `unsupported` is an explicit failure, not a mysterious failure.
2. **Install version** In each contract and negotiation: `protocol_version` is part of `contract_digest`; Unsupported key difference = reject before sending.
3. **Schema validation**: JSON Schema 2020-12 for input/output/messages before and after each call; Do not pass the “close” format.
4. **Drafts are isolated**: WebMCP, `Idempotency-Key` draft, `RateLimit` draft, OAuth 2.1 draft are not the basis of a critical path; Placed behind a transformer/flag.
5. **Decision in measurement**: The failure of the third party is calculated in the dependence budget, not in the Evifact error.

## 1. Reliability first: concepts and standard numbers

### 1.1 Concepts that should not be mixed

| Concept | Definition | Evifact application |
|---|---|---|
| **SLI** | Actual measurement (success rate, p95 time, receipt loss) | Calculated for each `run`/call transferred from the local register without external telemetry |
| **SLO** | Internal target on SLI during window | Initial targets for Evifact in §3.2 (to be adopted after measurement) |
| **SLA** | Contractual obligation with fine | Not declared before 1.0 and after measurement and pilot |
| **Error Budget** (error budget) | `1 − SLO` of requests/time | 99.9% per month (30 days) = **43 minutes 12 seconds**; 99% = **7 hours 12 minutes**; 95% = **36 hours** |
| **Burn Rate** | How quickly the budget is consumed compared to the sustainable rate | Multi-window alerts according to the Google SRE Workbook table below |

### 1.2 Error Budget Policy (Adapted from Google SRE Workbook — ✅)

| Item | Published Rule | Evifact Adaptation |
|---|---|---|
| Budget overrun | Holding back all changes/releases other than P0 and security fixes until back within SLO (4 week window) | “Feature freezer” for the Evifact component in question; Does not stop users' abilities |
| 1 incident | Consumption >20% of 4 weeks budget ⇒ Postmortem with at least one P0 item | Mandatory for any write/security/loss of receipt incident |
| Classify a recurring incident | >20% of the budget for a quarter ⇒ Item P0 is quarterly | It is recorded in `status`/`incidents` |

### 1.3 Multi-window alerts and burn rates (Google SRE Workbook — ✅)

| Severity | Long window | Short window | Burn rate | SLO example 99.9% (percentage error) |
|---|---|---|---|---|
| Page (Critical) | 1h | 5m | 14.4× | >1.44% |
| Page | 6h | 30m | 6× | >0.6% |
| Ticket | 1d | 2h | 3× | >0.3% |
| Ticket | 3d | 6h | 1× | >0.1% |

- Condition `AND`: Both windows are checked together (reduces false alarms).
- 🔵 These rates are calculated for each **capacity** at `watch`/`status` after ≥7 days of real operation; Before that only the raw ratio and Wilson LB95/pass^k are shown.

## 2. Reliability Contract within Evifact (Reliability Contract)

### 2.1 Reliability layers

| Layer | What is included | How is it proven/measured |
|---|---|---|
| **Capability** | Deterministic behavior on a given input/environment; Rated Pass/Fail | Wilson LB95 + `pass^k` + clean replay + holdout (`19` §6) |
| **Adapter** | Correct protocol, typos, no blind retransmission | Match tests + mock servers + `ev-sim` |
| **Runtime/VM** | fuel/memory/time, no panic, no unsafe | `#![forbid(unsafe_code)]`, property/fuzz/Miri/Kani (`21` T17) |
| **Log/Receipt** | no ack before fsync; Receipt is verifiable | Cut/fsync/ENOSPC tests with `ev-sim` (`21` T16) |
| **Bridge (Browser/OS)** | No live write after bridge drop detection | probe + auto stop at `chrome.debugger.onDetach` |
| **daemon** | loopback only, 256-bit token, health/uptime | Security tests + `/healthz` Fast, no heavy work |

### 2.2 Uniform failure rating (printed from each transformer)

| Class | Protocol examples | Evifact policy |
|---|---|---|
| `ok` | 2xx + true schema | success; Receipt/evidence is recorded |
| `input` | 400, 409, 422, JSON-RPC `-32602`, gRPC `INVALID_ARGUMENT`/`ALREADY_EXISTS`, RFC 9457 `type` | No retry; Error for user with `next` |
| `auth` | 401, RFC 9457 `insufficient_scope`/403, gRPC `UNAUTHENTICATED`/`PERMISSION_DENIED`, MCP `insufficient_scope` | one-time renewal/evaluation; Then **handoff** to the user; No retry loop |
| `rate` | 429 or `Retry-After`, gRPC `RESOURCE_EXHAUSTED` | respect `Retry-After`; backoff; Local limit for each target |
| `error` (transient) | 500/502/503/504, gRPC `UNAVAILABLE`/`DEADLINE_EXCEEDED`, timeout, disconnect | Retry **only** if request is secure/with idempotency key (§2.3) |
| `drift` | 200 but the format/field is different, or JSON Schema mismatch | **No retry**; Tag `drift` + suggestion `relearn` |
| `blocked` | CAPTCHA/Challenge/Block/Site Policy | INSTANT STOP + `handoff`; Do not exceed |
| `unknown` (writing) | interruption after `dispatching` before ack | **no second transmission**; Read reconciliation + audit log (`ADR-0025`) |

### 2.3 Retry Matrix

| Operation type | Automatic reset? | Condition | Boundary 🔵 |
|---|---|---|---|
| Secure read (`GET/HEAD`, RFC 9110) | Yes | Transient error/interruption | ≤3 attempts; Exponential backoff with 250ms base and 5s ceiling with full jitter; The budget ceiling is 10% of requests for each goal |
| Write idempotent (`PUT/DELETE` as per contract) | Yes with caution | Server/nodes install idempotency | Same limits + same key |
| Write non-idempotent (`POST`) | **No** unless there is `Idempotency-Key` authenticated or keys provided (such as Stripe) | `ADR-0025` | once; Then `unknown` ⇒ reconciliation only |
| `auth` | once after token renewal | not due to 403 policy | then `handoff` |
| `rate` | Yes | `Retry-After` If applicable | No repeat before the end of the period; Jitter |
| `drift`/`blocked`/`input` | No | — | `next` Immediate |

- **Circuit Breaker** 🔵: Per `(transformer, target, tenant)`: Opens after 5 consecutive transient failures within 60s; Half-open after 30s of one attempt; Return on two successes.
- **Bulkheads** 🔵: Sync per target 8 by default (narrowed in `minimal` to 1–2); Limited queue; The rejection is clear `overloaded` No comment.
- **Write**: `planned → approved → dispatching (fsync) → acked | failed_definitive | unknown`; The receipt is written after fsync; `unknown` is closed with a read reconciliation and `next` is displayed (“Check request #… before any redo”).
- **Idempotency-Key** (draft-ietf-httpapi-idempotency-key-header-09 🟡): String value for the Structured Field; UUID recommended (RFC 9562); The key is not returned with a different load; The server may store a fingerprint and reject the conflict with 422; The duration is documented by the server.

### 2.4 Health & Readiness

| Examination | Meaning | Behavior |
|---|---|---|
| `liveness` | The process is alive and does not need to be restarted | Local light response; Does not connect to external provider |
| `readiness` | Ready to receive | capabilities Verifies: daemon token, validity of registry/key, readiness of required adapters |
| `adapter health` | Each adapter announces `ok|degraded|unavailable|unverified` | `degraded` does not prevent reading if an alternative is available; Explicitly announced |
| **gRPC** | `grpc.health.v1.Health` — `Check`/`List`/`Watch`; Cases `UNKNOWN/SERVING/NOT_SERVING/SERVICE_UNKNOWN` ✅ | Evifact clients sending deadline; Anonymous service = `NOT_FOUND` |
| **Browser** | bridge/session/profile | `session_required` when needed; challenge=handoff; debugger fall = write stop |
| **Sandbox** | OS probe physical (`21` T18) | `enforced|unavailable|unverified`; Not imposed ⇒ The capacity that requires isolation does not work |
| **MCP** | 2026-07-28 ✅ (current published revision; `server/discover` no sessions); 2025-11-25 ✅ (stable basis via `initialize`) | discovery is used without sessions on 2026-07-28; Compatibility 2025-11-25 via `initialize` |

### 2.5 Observability

- **W3C Trace Context** ✅: `traceparent`/`tracestate` are passed for outgoing requests and associated records; `trace_id` is mentioned on the receipt (non-telemetric reference).
- **OpenTelemetry** ✅ For the platform, 🟡 For GenAI/MCP conventions: There are emerging conventions (`semantic-conventions-genai`) for tool implementation and measurement extensions such as `mcp.client.operation.duration` (Histogram); **OTLP export is optional and locked by default**, no sensitive values ​​or raw evidence.
- **local static log fields** no secrets; Rotate according to `19` §9; Errors in a unified format `{code,message,span?,fix?,next}` ≤150 tokens.
- **Evifact metrics**: `runs_total{outcome}`, `run_latency_ms`, `adapter_requests_total{adapter,outcome}`, `write_state_total{state}`, `reconcile_total{hits}`, `webhook_rejected_total{reason}`, `drift_total`.

### 2.6 Recover and copy

- 🔵 **RPO = 0** For each receipt/write status done ack: writes with fsync before answering; Losing a disc is not a “success” but an accident/`unknown`.
- 🔵 **RTO** for local daemon: restarting from log restores state and suspended jobs; Target ≤5s (cut-off test in CI).
- Optional signed backup (`.evifact-backup` = CAS snapshots + log + STH); No virtual cloud.
- Disaster training (`ev-sim`): 1000 seeds covering: pre/post request outage, ack loss, failed fsync, ENOSPC, partial callback, re-webhook, out of order, code expiration, skewed clock.

## 3. Evifact internal goals (🔵 to measure — not external standards)

### 3.1 Minimum indicators

| SLI | Formula | Initial goal |
|---|---|---|
| Self-Powered Success | No-Error Success Evifact Internal / All Runs | ≥99.9% per month (separate 3rd party failure) |
| reading time p95 | `run` time until the result (no waiting slow network) | within `16` goals; Replaced with size number |
| Missing receipts | acked receipts are non-refundable | **0** |
| Duplicate writing | A second transmission with the same intention | **0** in `ev-sim` and the pilot |
| Anomaly detection | Implant changes detected | ≥95% (H4 in `22`) |
| Switch success | `ok`/Each call (excluding user errors) | Displayed separately for each switch/provider |

### 3.2 Policy

- Any exceedance of the “Self-Success” budget ⇒ Neurological review + Freezing of component features (according to §1.2).
- `status` displays for each capability/adapter: SLI, Window, Status, and one `next`.
- Reliability figures for none `environment_digest`, `trials` and `ci_method` are not published.

## 4. Adapter layer: one node for all systems

Every integration goes through a unified `ev-adapter` (same “one layer for everything” philosophy):

```text
trait Adapter {
  detect(contract) -> Supported { version, features, limits }
  describe() -> AdapterCapabilities
  health() -> ok | degraded | unavailable | unverified
  read(req) -> Data<Json> | ClassifiedError
  write(req, mode: preview|commit) -> WriteResult | ClassifiedError
  subscribe?(filter, cursor) -> EventStream
  reconcile(intent) -> reconciled(outcome) | unknown
  normalize_error(proto_err) -> ClassifiedError
  contract_digest() -> sha256
}
```

- **Before any writing**: `preview` (dry trial/diff) → policy + approval → `commit` once with proof (idempotency) → fsync → send → receipt.
- **The converter connects to the network only through `effect broker`** (power effects `net`/`session`/`events` are installed in IR).
- **`bindings`** records: Capability is described once, and exported to: CLI, MCP, A2A, OpenAPI/SDK, Webhook. The surface does not add validity.

## 5. Standards registry: protocols, specifications and their application

### 5.1 Contracts and Description (API Contracts)

| Standard | Version and status | What exactly limits it | Evifact app |
|---|---|---|---|
| **OpenAPI** | 3.1.0 (2021-02-15) ✅ — JSON Schema 2020-12, `webhooks`; 3.2.0 (September 2025) ✅ — `query`, streaming (`text/event-stream`/`application/jsonl`/`application/json-seq`/`multipart/mixed`) with `itemSchema`, hierarchical tags | format, methods, security, webhooks, SSE/NDJSON streaming | import “process” from OpenAPI; each process = capacity filter; `webhooks` → receiving capabilities; `itemSchema` → Limited broadcast extraction |
| **Arazzo** | 1.1.0 (2026-05-17) ✅, 1.0.0 (2024-05-29) | Multi-step flows over OpenAPI | Import flow as Ev plan (nodes + traces + boundaries) Handwriting allowance |
| **AsyncAPI** | 3.1.0 (2026-01-31) ✅ (No major changes from 3.0) | `channels` + `operations` (`action: send|receive`) + `messages`; Each message on a channel corresponds to only one | description of the `watch`/webhooks events and their association with the event adapter; Export Evifact channels as AsyncAPI |
| **JSON Schema** | 2020-12 ✅ | Verification, `$defs`, `unevaluatedProperties`… | Mandatory validation for every input/output/message; Rejected before sending/after receiving |
| **CloudEvents** | 1.0.2 ✅ — Mandatory fields `id/source/specversion/type`; Optional `time` (RFC 3339), `subject`, `dataschema`, `datacontenttype` | event envelope; `data` and `data_base64` exchange | all internal and external Evifact events (watch/drift/write/approval) with a CloudEvents envelope; `source` Fixed for installation, `id` Unique |
| **AsyncAPI/OpenAPI streaming** | See above | SSE/JSONL | Read limited to number of events/tokens/duration; No unlimited consumption |

**No Guessing knowledge base**: The specification is read with the correct `Content-Type`; It is not guessed that a server supports `application/jsonl` or `webhooks` simply because a field exists; Actual compatibility test first.

### 5.2 Transportation and protocols

| Standard | Version and Status | Details | Evifact Application |
|---|---|---|---|
| **HTTP Semantics** | RFC 9110 ✅ | Secure/idempotent methods, `Retry-After`, conditional requests `ETag`/`If-Match` | HTTP adapter foundation; Write with `If-Match` when server backed (avoid wasted writes) |
| **JSON-RPC 2.0** | 2010 ✅ | `jsonrpc:"2.0"`, `method`, `params` (array/object), `id`; Result `result` **or** `error` Not both; Notice None `id` | MCP/A2A transport (bindings JSON-RPC); `id`unique/random; Linking the response to the request |
| **gRPC** | Health v1 ✅ (`grpc.health.v1.Health`: `Check`/`List`/`Watch`) | Clients set deadline; `SERVICE_UNKNOWN` for passive in Watch | gRPC (read/write) adapter with mandatory deadlines; Health monitoring |
| **Problem Details** | RFC 9457 (July 2023, supersedes 7807) ✅ | `application/problem+json`: `type` (default `about:blank`), `title`, `status`, `detail`, `instance` + allowed extensions | All REST/daemon and `next` errors; `type` is associated with the failure class |
| **Deprecation/Sunset** | RFC 9745 (Deprecation, Structured Field Date `@unix`) + RFC 8594 (Sunset, HTTP-date) ✅ | `Sunset` **Never preceded** `Deprecation`; `Link` rel mentions the alternative | Monitor the headers of each response → `drift/deprecation` event and suggest a relay; Auto shut off after `Sunset` |
| **JSON Patch / Merge Patch** | RFC 6902 (`application/json-patch+json`: add/remove/replace/move/copy/test atomicity) + RFC 7396 (`application/merge-patch+json`: `null` delete) ✅ | Partial edits | `preview`/type diff; Supplier change detection before `commit`; No guess effect `PATCH` No description |
| **Idempotency-Key** | draft-ietf-httpapi-idempotency-key-header-09 (2026-11-21) 🟡 | Structured Field String; UUID recommended; Unique for each payload; The server may reject the conflict 422 | is sent to servers that declare support/documentation; The servant is not supposed to respect him without evidence |
| **RateLimit headers** | draft-ietf-httpapi-ratelimit-headers-12 (2026-11-20) 🟡 | RateLimit fields for lots | Read if present to set local limit; Otherwise backoff + `Retry-After` |
| **OAuth** | RFC 9700 (BCP 240, Jan 2025) ✅; OAuth 2.1 is still Internet-Draft (December 2026) 🟡; RFC 9728 (PRM) ✅, RFC 8414 (AS metadata) ✅ or OIDC Discovery, RFC 8707 (Resource Indicators) ✅, PKCE ✅, RFC 7591 (DCR) Optional | MCP 2025-11-25 Enforces OAuth 2.1 + PRM + Resource Indicators + Verify PKCE; `403 insufficient_scope` restates; Symbols associated with the @audience | authentication adapter; no implicit/password; Renew code once; Delegation for each tool/capability |
| **SCIM 2.0** | RFC 7643 (Schema) + RFC 7644 (Protocol) ✅ (2015) | Resources `User`/`Group`, `schemas` Mandatory, `userName` Unique Case insensitive, `ETag`/`If-Match`, Conflict 409 `uniqueness` | Enterprise adapter to disable/deactivate user: `active=false` User grants are immediately revoked and recorded in the registry |
| **TLS** | TLS 1.3 RFC 8446 ✅ | Transport encryption | via `rustls`; No broken verification certificate; Certificates installed for the registry |

### 5.3 Agent Interop

| Standard | Version and status | Fine details | Evifact application |
|---|---|---|---|
| **MCP** | 2025-11-25 ✅ (Stable Base): `outputSchema`, annotations, tasks (beta: `execution.taskSupport` = `required|optional|forbidden`), Streamable HTTP+SSE with Origin scanning; 2026-07-28 ✅ (current published revision): No protocol sessions/`initialize`, `_meta` + `server/discover`, no GET stream, gradual deprecation of Roots/Sampling/Logging/DCR ≥12 months | Fixed tools declared with schemas; Tasks = Perpetual State Machine (`taskId`) | Evifact **MCP Server** (abilities as tools, cards ≤60 tokens) and **MCP Client** (converter); Supports both versions; Stabilizes `definition_hash` tools and rejects sudden change |
| **MCP Security** | Security Best Practices 2026-07-28 ✅ (Guidance) | Confused vice, hijacking state handles, poisoning tools, dynamic tools | `run_id` Random ≥128-bit tied to owner; No dynamic tools; Install diagram/description; Review authorization at each call; Tool content `Data<T>` |
| **A2A** | 1.0.x (proto source of truth; `A2A-Version: 1.0`; latest patch 1.0.1) ✅ | Agent Card on `/.well-known/agent-card.json`; 9 cases `TaskState`: `UNSPECIFIED, SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED, COMPLETED, FAILED, CANCELED, REJECTED`; 3 bindings: JSON-RPC `SendMessage/SendStreamingMessage/GetTask/ListTasks/CancelTask/SubscribeToTask` + push notification settings, gRPC, HTTP+JSON (`POST /message:send`, `GET /tasks/{id}`…); `AUTH_REQUIRED` Requires credentials **Out of scope** | Evifact **A2A Server** deploys its abilities as skills in Agent Card + **A2A Agent**; Casemap: write/wait for approval → `INPUT_REQUIRED`, need authentication → `AUTH_REQUIRED` (handoff with no secrets in messages), success → `COMPLETED`; No secrets are kept in `Message` |
| **WebMCP** | W3C Web ML CG Report (Draft 16 December 2026) 🟡 — **Not a W3C standard** | Interface changed frequently during 2026: `navigator.modelContext` Removed from Chrome 152; `document.modelContext` for logging/listing/implementation in Chrome documentation; Draft December 14, 2026 Moved `registerTool` to `window.toolManager` | **behind experimental flag only** (`adapters.webmcp=experimental`) with runtime probe; Activate with explicit user; Do not trust the page description; Outputs `Data<T>`; It is not supported in any critical path |

### 5.4 Events and Webhooks

| Standard | Version and Status | Critical Rules | Evifact Application |
|---|---|---|---|
| **Standard Webhooks** | Reference Version 1.3.0 (November 2026) ✅ | Headers `webhook-id`, `webhook-timestamp`, `webhook-signature`; `v1`: HMAC-SHA256 at `id.timestamp.payload` with key `whsec_` (base64 after leading, 24–64 bytes); `v2a`: Ed25519 at `endpoint_id.msg_id.timestamp.payload` (`whsk_`/`whpk_`); Fixed time comparison; Endurance window 5 minutes (reference library constant); Rotable signature list | unified receive adapter: checks on **raw bytes** before any JSON; rejects the old character; `webhook-id` Permanent deduplication key; stores (fsync) and then returns 2xx; Supports two keys while rotating |
| **CloudEvents** | 1.0.2 ✅ | `source + id` are unique for each event; `time` RFC 3339; HTTP binary/structured/batch mode | Each received event is encapsulated CloudEvent; Remove duplicate with`(source,id)`; `id` Not to be reused |
| **AsyncAPI** | 3.1.0 ✅ | Channels, operations, and messages | Description of `watch` flows and subscriptions; Generate contract tests |
| **Delivery at-least-once** | Practical principle of integration ✅ | Brokers may repeat/delay/reorder | Consumer is always idempotent; No assumption exactly-once |

### 5.5 Corporate Governance and Standards (to communicate evidence to the auditor)

| Frame | Version and Status | What It Offers | Evifact Relationship (no exaggeration) |
|---|---|---|---|
| **OWASP LLM Top 10** | 2025 + 2026 items (LLM03 Excessive Agency…) | LLM Application Risks | Controls map (CaMeL, `Data<T>`, Powers, Approval) in `21` T06 |
| **NIST AI RMF 1.0 + GenAI Profile (NIST AI 600-1)** | January 2023 / July 2024 ✅ (Voluntary) | Govern/Map/Measure/Manage Functions | Receipts + `manifest` + Policy Records Material Ready for Measure/Manage; Not a certificate nor a full evaluation |
| **ISO/IEC 42001:2023** | December 2023 ✅ (Independently certified) | AI Management System | Evifact A technical tool that supports lifecycle control and evidence; The certificate belongs to the organization, not the tool |
| **SRE Error Budget** | Google SRE Workbook ✅ | Budget and Burn Policy | in §1.2–§1.3 |
| **W3C Trace Context** | ✅ | `traceparent`/`tracestate` | Linking the receipt to tracking without telemetry |
| **OpenTelemetry GenAI/MCP semconv** | 🟡 emerging | MCP extensions/metrics | Optional export; Variable names may change |

### 5.6 Distribution and Trust (details in `21` and `ADR-0032`)

- **TUF** (root/targets/snapshot/timestamp roles against rewind/freeze/fabrication) ✅
- **OCI Artifacts/ORAS** (referrers + media `application/vnd.evifact.capability.v1+json`) ✅
- **DSSE/Sigstore/in-toto/SLSA** (manifest/package signature + provenance; Rekor optional for hash only) ✅
- **Biscuit-like grants** (`ADR-0031`) ✅ For offline reducible grants.

## 6. Integration target map for all possible uses (Target Map — not ready-made adapters)

> **CAUTION (ADR-0045):** This matrix **Map of Integration Objectives** is neither a list of delivered adapters nor installed “support”. The actual mechanism on the wire and support levels `described→…→pilot_proven` at `26`; No system support before `pilot_proven` is declared for that system/protocol version/environment, and each row here is a staging target by M0–M4.

| Domain/System | Integration style (goal) | Criteria underpinning | What Evifact does | What it doesn’t do/limit it |
|---|---|---|---|---|
| **AI Agents (OpenCode/Claude/Codex/MCP Clients)** | MCP Server (stdio/HTTP) | MCP 2025-11-25 and 2026-07-28, JSON-RPC 2.0, OAuth 2.1+PRM+8707 | Deterministic Capabilities None LLM, small cards, tasks for long operations | does not solve open tasks |
| **A2A Agent Platforms** | A2A Server/Client | A2A 1.0.x, Agent Card, Mission States | Deploy abilities as A2A skills; Summoning other agents with a | receipt does not pass secrets in messages; `AUTH_REQUIRED` handoff |
| **workflow/IPaaS (n8n/Zapier/CI fonts)** | HTTP/CLI/Webhooks | OpenAPI 3.1/3.2, RFC 9457, Standard Webhooks | HTTP/CLI single step; signed webhooks; JSON/NDJSON output | Does not replace workflow orchestrator |
| **Enterprise Systems (ERP/CRM/ITSM/Portals)** | OpenAPI Converter + Arazzo + HAR Import | OpenAPI 3.1/3.2, Arazzo 1.1, JSON Schema | Learn/Verify/Stamp/Run iteratively; Written with consent and receipt | does not cover API not described; Needs `learn` |
| **Event/Messaging Systems (Kafka/RabbitMQ/Webhooks)** | AsyncAPI + CloudEvents | AsyncAPI 3.1.0, CloudEvents 1.0.2 | Subscription/monitoring, anomaly detection, dedupe, at-least-once secure | Not guaranteed exactly-once and no order across sections |
| **Microservices/RPC** | gRPC compiler | gRPC Health v1, deadlines, JSON Schema | Constrained calls traces + health + appointments | requires protobuf/service description; Not built into v0.1 |
| **Identity and Access (IdP/SCIM)** | SCIM 2.0 Adapter + OAuth | RFC 7643/7644, RFC 9700, RFC 9728/8414/8707 | Revoke user grants when disabled; Connecting audiences to the audience | is not an IdP; Does not store passwords |
| **Sensitive payments and writes** | HTTP + idempotency + reconciliation | RFC 9110, `Idempotency-Key` 🟡, RFC 9457 | at-most-once + `unknown` + reconciliation + receipt | No human controls high-risk writes |
| **Regulated/Audit** | Export evidence + receipts + STH | DSSE/Sigstore, hash-chain record + STH, NIST AI RMF, ISO 42001 | Verifiable record + data minimization + encryption | Not a certificate of compliance |
| **Browser only (no API gateways)** | Add + custom file/CDP/BiDi | CDP/pipe, BiDi, WebMCP 🟡 | Learn from user session; deterministic operation; handoff | Respects CAPTCHA/2FA/Terms |
| **Data and reports** | HTTP/OpenAPI + streaming + CLI | OpenAPI streaming/`itemSchema`, JSON Schema | Domain extraction/bounded streaming + output nodes | No exceeding rate limits/conditions |
| **DevOps/SRE** | CLI/HTTP/OTel | W3C Trace Context, OTel, RFC 9457 | Post-deployment checks + receipts + SLO | Not a complete monitoring platform |
| **Registry and Distribution** | OCI/ORAS/TUF | OCI Artifacts, TUF, Sigstore/DSSE | Deploy/pull verifiable signed capabilities | No untrusted code execution in the registry (`ADR-0030`) |

### 6.1 Patterns we don't claim to support in v1 (explicitly prevents guessing)

- **GraphQL / SOAP / Live Databases **: No standard converter in v1; Served via HTTP/OpenAPI or isolated CLI, or added later with a described adapter.
- **WebMCP**: Experimental only (variable draft) — not announced as a stable feature.
- **Exactly-once / global ordering of events**: not guaranteed across systems; Alt at-least-once + idempotency + dedupe.
- **Per website**: There are no packages per website; Capability requires repetition and learning/maintenance.

## 7. Reliable Integration Flow

```text
Receive (HTTP/webhook/MCP/A2A/event/gRPC)
  → Protocol verification (signature/code/version/scheme)
  → Uniform error classification (RFC 9457 / JSON-RPC / gRPC / CloudEvents)
  → Permanent duplicate removal (webhook-id / source+id / taskId)
  → store/fsync then ack (no ack before stabilization)
  → Check policy + capacity + input (JSON Schema + contract)
  → preview Writing → consent is linked to the context
  → dispatching installed + idempotency key (if supported)
  → Send one time via the adapter
  → graded pass/fail; When interrupted: unknown → reading reconciliation
  → Signed receipt + trace_id + evidence
```

**Write secure Webhook (binding steps):**
1. Read the body **raw** (bytes) before any JSON parsing.
2. Check `webhook-id`/`webhook-timestamp`/`webhook-signature` (HMAC v1 or Ed25519 v2a) by constant time comparison; Reject if the stamp exceeds the endurance window (5 minutes in the reference library).
3. Reject if `webhook-id` is known (iteration); Save it atomically with the event.
4. Apply Schema (CloudEvents + JSON Schema); Error format=4xx registered with no effect.
5. fsync for event/function then 2xx; **No** External writes are performed before stabilization.
6. While rolling the secret: Accept any matching signature in the list; Deploy a new key and then remove the old one.

## 8. Conformity and reliability tests (CI Gates)

| Portal | What are you testing | Acceptance standard |
|---|---|---|
| G1 Schemas | JSON Schema 2020-12 for Inputs/Outputs/Events | 0 Violation of all examples/counters |
| G2 OpenAPI/Arazzo | Import Contract → Plan Ev + Fuzzy Reject | ≥20 miscellaneous contracts; 100% reject what is not explicitly supported |
| G3 Webhooks | v1/v2a signature, raw body, window expiration, loop, key rotation | 100% of test cases; 0 Acceptance of wrong signature |
| G4 CloudEvents | Mandatory fields, `data`/`data_base64`, dedupe | 100% |
| G5 MCP | 2025-11-25 and 2026-07-28: discover/initialize, outputSchema, tasks, OAuth errors | Testing with local mock server/client only |
| G6 A2A | Agent Card, 9 states, 3 bindings, `A2A-Version`, AUTH out of range | 100% state transitions |
| G7 gRPC | Health Check/List/Watch, deadline, status codes | 100% |
| G8 RFC 9457 | `type/title/status/detail/instance` + extensions + binding `next` | 100% |
| G9 retry/interrupter | matrix §2.3 via `ev-sim` | 0 retransmit non-idempotent write; 100% respect `Retry-After` |
| G10 Idempotency/Reconciliation | Break before/after transmission, 1000 seeds | 0 duplicate writing; Each `unknown` is closed by a reconciliation |
| G11 SLO/Burn | Budget Calculator and Burn vs. Table §1.3 | 100% match with examples (14.4/6/3/1) |
| G12 Backward compatibility | Major protocol version changed | Rejected before sending + message `next` |
| G13 | time/memory/tokens performance after adding switch | within `16` budgets (no slope >20% prevents merging) |

## 9. Interim introduction plan (implementation priority)

| Phase | What is being built | Why now |
|---|---|---|
| **M0–M1 (vertical slice)** | HTTP/OpenAPI 3.1/3.2, RFC 9457, Retry/Break/Reconciliation, Health/Uptime, Receive Webhook (Standard Webhooks + CloudEvents), Export CloudEvents events, `traceparent` | Covers most live systems instantly with measurable reliability |
| **M2** | MCP Server (both versions), A2A 1.0.x Server/Client, Browser Bridge (CDP/BiDi/Add-on) | Opens the proxy and browser market |
| **M3** | gRPC (health/deadlines), AsyncAPI/Events, SCIM 2.0, Deprecation/Sunset, Optional OTel, Arazzo 1.1 | Enterprise, Event and Operational Integration |
| **M4** | WebMCP Demo Behind Flag, SLO/Review Export, TUF/OCI Registry | Differentiation and Long Term Stability |

## 10. WHAT WE DO NOT WARRANT (EXPRESS LIMITATIONS)

- No "exactly-once", no global order of events, and no third-party final validity.
- No support for every server that claims a standard: support is discovered and tested; Unsupported is declared.
- No NIST/ISO certification; Evifact produces auditable evidence, and accreditation belongs to the organization.
- No dependency on WebMCP/OAuth 2.1/`Idempotency-Key`/`RateLimit` as stable drafts.
- SLO numbers/assumptions 🔵 not yet measured; Replaced by `BENCHMARKS`/pilot numbers.

## 11. Sources (verified December 2026)

- OpenAPI 3.1.0: `https://github.com/OAI/OpenAPI-Specification/releases/tag/3.1.0` and `https://spec.openapis.org/oas/v3.1.0` — 3.2.0: `https://openapis.org/blog/2025/09/23/announcing-openapi-v3-2/` and `https://github.com/OAI/OpenAPI-Specification/releases/tag/3.2.0`.
- Arazzo: `https://spec.openapis.org/arazzo/latest.html` (1.1.0 dated 2026-05-17; 1.0.0 dated 2024-05-29).
- AsyncAPI 3.1.0: `https://www.asyncapi.com/blog/release-notes-3.1.0` and `https://github.com/asyncapi/spec`.
- RFC 9457: `https://www.rfc-editor.org/rfc/rfc9457`; RFC 9745: `https://www.rfc-editor.org/rfc/rfc9745.html`; RFC 8594: `https://www.rfc-editor.org/rfc/rfc8594`; RFC 6902/7396: `https://www.rfc-editor.org/rfc/rfc6902` / `https://www.rfc-editor.org/rfc/rfc7396.html`; RFC 9110: `https://www.rfc-editor.org/rfc/rfc9110`.
-Idempotency-Key-09:`https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header`; RateLimit-12: `https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/`.


- WebMCP: `https://webmachinelearning.github.io/webmcp` (CG draft December 16, 2026) and `https://developer.chrome.com/docs/ai/webmcp/updates` (removed `navigator.modelContext` in Chrome 152).
- JSON-RPC 2.0: `https://www.jsonrpc.org/specification`.

- Standard Webhooks: `https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md` (and version 1.3.0 dated 2026-11-17).
- CloudEvents 1.0.2: `https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md` and `https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/bindings/http-protocol-binding.md`.
- OAuth: RFC 9700 `https://www.rfc-editor.org/rfc/rfc9700.html`; OAuth 2.1 `https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/`.
- SCIM: RFC 7643 `https://www.rfc-editor.org/rfc/rfc7643` and RFC 7644 `https://www.rfc-editor.org/rfc/rfc7644`.
- Google SRE Workbook: Error Budget Policy `https://sre.google/workbook/error-budget-policy`; Alerting on SLOs `https://sre.google/workbook/alerting-on-slos`.
- NIST AI RMF GenAI Profile: `https://nvlpubs.nist.gov/nistpubs/AI/NIST.AI.600-1.pdf`; ISO/IEC 42001:2023: `https://www.iso.org/standard/42001`; OpenTelemetry GenAI/MCP semconv: `https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/mcp.md`.
