# 26 — Actual Integration with Real Projects: The mechanism on the wire for every system, and what's not claimed

> **Purpose:** Answer the question “How does Evifact **actually** integrate with a real project/system?” With an executable and testable mechanism — not a list of criteria. Each integration family is explained here: what is given to Evifact, what happens on the wire step by step, what is produced in the IR/Manifest, where it fails realistically, and at what level.
> **Status:** December 2026; **No code plan**. There is no adapter delivered yet; The “integration level” below is a chart rating that is filled in only after a recorded test. External facts from `23` §5/§11.
> **Relationship:** `23` interprets §4–§8, adjusts `23` §6 (it becomes a “goal map” rather than “ready-made integrations”), activates `ADR-0045` in `12`, and completes `25` (value test) and `24` (LLM layer).
> **Truthful claim:** There is no “magic integration with all projects”. Evifact ships **a small number of protocol adapters** + **capture/learn pipeline** via browser/CLI/HTTP + **unified contract** to author an adapter for any system. Any real system integrates across one of five surfaces + authentication + test environment; If a surface/environment is absent, the level of integration will decrease or be eliminated.

## 0. Correction first: What is the meaning of “integration”?

### 0.1 The five surfaces across which a real project can be combined

| Surface | Systems examples | Actual path in Evifact | Time state |
|---|---|---|---|
| **1. API described** | REST/OpenAPI, gRPC/proto, AsyncAPI | import nodes → capacity → protocol adapter | OpenAPI/HTTP in M1; gRPC/AsyncAPI in M3 |
| **2. API No Description / Web Interface** | Legacy Gateways, No Document Boards, SaaS with only interface | Browser Fabric (custom profile/CDP, added MV3, BiDi later) + `learn` Captures the network; An internal API call is best converted to HTTP | M2 |
| **3. CLI/local files/applications** | Command-line tools, export/import files, office programs | CLI adapter with permission list + `exec`/`fs` authorized; OS UI as a last resort | CLI/fs in the kernel; OS UI later |
| **4. Events/Webhooks** | Webhooks Providers, Event Systems | Signed Reception + CloudEvents + Deduplication; AsyncAPI for describing | Webhooks in M1; Brokers (Kafka/RabbitMQ) later |
| **5. Standard Services/Agents** | MCP Clients, A2A Agents | Evifact **Server** and **Client**: MCP Tools, Agent Card, `mcp.call`/`a2a.call` | MCP/A2A Server in M2; Later MCP/A2A client |

**Practical conclusion:** If the system does not meet one of these conditions (or does not grant the user delegable access and authentication) then there is no integrity—nor is it claimed. No “ready adapter for every SaaS”; SAP/Salesforce/ServiceNow/Jira/Stripe/GitHub and others are integrated via their **official interfaces** first, and by authoring a first capability in the pilot. A provider that uses its own Webhook signature (not Standard Webhooks) needs its own authenticated signature adapter, the opposite is not assumed.

### 0.2 Integration Support Levels

| Level | Name (`support_level`) | What | does not prove | Gate |
|---|---|---|---|---|
| **L0** | `described` | Read the contract (OpenAPI/proto/AsyncAPI/Agent Card/Tools menu) and describe it | Any connection or capability | — |
| **L1** | `authored` | Ability/IR + Effects + Blueprints + Contracts Composed of Contracts or from `learn` | Health on the Wire | Static Check |
| **L2** | `contract_tested` | Successful local conformity tests on fixtures (G1–G13) and `conformance_digest` | real system | CI gates |
| **L3** | `live_read_verified` | Real reading in sandbox/test account with receipt, evidence and `environment_digest` | any writing | probe + receipt |
| **L4** | `write_canary_verified` | Writing in sandbox/canary/test tenant with preview + approval + at-most-once + reconciliation | Writing release production | canary report; `live_write_verified` remains `false` except through explicit production testing |
| **L5** | `pilot_proven` | Recurring run at user/team ≥4 weeks with SLO/bug budget + Wilson LB95 + `pass^k` + drift | Pan Systems/Releases/Environments | G-Value/G-Trust + Pilot Report |

**Advertising Rules (ADR-0045):**
1. Do not write “System Below that it is described at its explicit level: “decadally tested”, “live read in sandbox”, etc.
2. Each row in `23` §6 and `24` §3 is an **integration target** not a “delivered transformer”. After writing the code, the statements are replaced with their actual measured level.
3. The manifest has `integration.support_level` and `integration.conformance_digest` (optional but if present must match a saved report); Raising them without evidence fails scrutiny.
4. Downgrade: Deviation/Major Version Change/Test Environment Expiration ⇒ Drop level to `authored` and stop writing until retest.

## 1. The actual onboarding cycle for a real project (Onboarding Pipeline)

| # | Phase | What is given to the Evifact | What exactly happens | The output | The gateway |
|---|---|---|---|---|---|
| 1 | **Surface and Environment Inventory** | API, browser, or CLI address; Test environment/tenant; User ID | Surface selection from §0.1; `base_url` registration, network, certificates, rate limits | system card | no integration no test/read environment |
| 2 | **Fetch/Capture Contract** | OpenAPI/proto/AsyncAPI/Agent Card file or session `learn` | Read contract with the correct `Content-Type`; Examine it with its official chart; HAR/network capture in his absence; exclude secrets; `JCS`+SHA-256 | Legal contract + `contract_digest` | Explicitly reject ambiguous/unsupported |
| 3 | **Compatibility Disclosure** | `detect(contract)` | Protocol version, supported features, limits; Feature support is not guessed from the presence of a field | `Supported {version, features, limits}` + `protocol_version` | G12 |
| 4 | **authentication hook** | API key/OAuth client/session/certificate | Store the secret in an OS/encrypted store; The ability sees **reference** (`secret:`/`session:`) only; `health()` Tests the code, audience, and domain | Secret reference + validation check | No secret in the contract/manifest/record |
| 5 | **Capability Authoring** | Process/Flow/Steps | Each process = Capability Filter; IR Build (`http`/`grpc`/`mcp.call`/`a2a.call`/`event.consume`/`webhook.receive`/browser steps) + traces `net/read/write/session/...` + JSON Schema I/O + contracts + bounds + preview write | Ev Capability/Program Draft | L0–L2 static scan |
| 6 | **Local matching** | Local fixtures servers | G1–G13 tests: schemes, sorted errors, retry, interrupt, signature, redundancy, interruption before/after transmission | `conformance_digest` + | L2 report at least before any live connection |
| 7 | **probe live read** | sandbox/test calculation | actual read; Save receipt + evidence + `environment_digest`; Measure actual time/rate limits; Deviation Baseline | Receipt + Baseline | L3; No writing |
| 8 | **canary write** (if available) | sandbox/canary/test tenant | preview (diff/dry) → context-bound approval → `commit` once → fsync → receipt; Break-up/reconciliation test; No writing while learning (`ADR-0025`) | canary report + receipt | L4; Production requires separate approval |
| 9 | **Seal/Publish** | Ability + Reports | Manifest holds `integration` + `support_level` + `contract_digest` + `conformance_digest` + `limits` + `unsupported` | Sealed ability | No level stamp with no corresponding report |
| 10 | **Operation and Monitoring** | Scheduling/Events | `health`/`readiness`; `watch`; Headers `Deprecation`/`Sunset`; SLO/Budget Error; drift ⇒ drop/stop/relearn | receipts + status | drift/change version = retest |

### 1.1 What is needed from the real project (otherwise the level will drop)

| Requirement | if present | if absent |
|---|---|---|
| Interface accessible from premise | HTTP/DNS/TLS/VPN as is | No network integration |
| contract (OpenAPI/proto/AsyncAPI/Agent Card) | direct import | `learn` from browser/HAR; Lower level and higher maintenance |
| Delegable authentication | OAuth/PKCE or API key/Service Account with limited privileges | `handoff` Human; Do not store passwords |
| test environment/sandbox | probe read + canary write | read only or wait |
| Documentation of rate limits and idempotency | Retry/safe key | No write retry; `unknown` + reconciliation |
| Webhook address accessible by the provider + signing secret | Signed instant events | polling via API (with limits) |
| Entity consuming receipts | Real audit value | Record without reader (risk `W07`) |

## 2. The mechanism on the wire for each family

### 2.1 REST / OpenAPI 3.1/3.2 + Arazzo 1.1 (most SaaS and ERP/CRM/ITSM)

**Actual path:**
1. **Import:** OpenAPI 3.1 Base (JSON Schema 2020-12, `webhooks`); 3.2 Behind a compatibility flag after a compatibility test (`query`, streaming `itemSchema`, tags). Each `operation` = power filter; `servers` is restricted to a list of allowed targets in the `net` trace (no address from the contract directs the request to the SSRF).
2. **Authentication:** `securitySchemes` translates to references: `apiKey` (header/query) or Bearer/OAuth2/OIDC to `Secret<T>`/session; **There are no values ​​in the manifest**. The request is constructed with the input schema (path/query/header/cookie/body).
3. **Wire Request:** Correct content headers; `Idempotency-Key` is only sent if the contract/server documentation proves it; Otherwise: write once (`at-most-once`) then `unknown` + read reconciliation. Do not retry to write non-idempotent.
4. **Response:** Check JSON Schema 2020-12 after receiving; `application/problem+json` (RFC 9457: `type/title/status/detail/instance` + extensions) Converts to a unified classification `ok|input|auth|rate|error|drift|blocked|unknown` with `next`.
5. **Special cases:** `429` with `Retry-After` is respected; `401` Renew the code once; `403` No replay; `5xx`/read-only interrupt according to `23` array §2.3; Upgrade/streaming (SSE/JSONL/NDJSON) is read with a limited number of events/tokens/duration; Punctuation (cursor/page) with an explicit finite loop, not infinite.
6. **Arazzo 1.1:** Multi-step flow (`sourceDescriptions` → OpenAPI operations, inputs, success criteria) is imported as a draft Ev plan and test contract; It is not executed as a 'driver' outside the VM, and any Arazzo feature is not supported = explicit denial `unsupported`.
7. **Change Headers:** `Deprecation`/`Sunset` (RFC 9745/8594) Registers at `watch`/`status` and produces a relay alert before breaking.

**Ability effect:** `http` + `net` target=`http-origin` + `read`/`write`; Manifest: `integration {adapter:"http", protocol:"openapi", protocol_version:"3.1", contract_digest, support_level}`.

**Where it actually fails:** API without sufficient documentation; A field not marked with the version has changed; A servant goes against his plan; Third party does not support `Idempotency-Key`; Undocumented rate/quotas. **Stage:** M1 (3.2 behind the flag).

### 2.2 Events and Webhooks (Standard Webhooks 1.3, CloudEvents 1.0.2, AsyncAPI 3.1)

**Contact First Reality:** A cloud SaaS service cannot access `127.0.0.1` on the user's device. So the actual reception needs **one**:
- A public/in-network address via a proxy or gateway managed by the user/organization (TLS + routing + switch), or
- An internal daemon accessible in the organization's network (VPN/internal), or
- Alternatively: **polling** periodically via API capability (with rate limits).
Evifact **Does not charge virtual public cloud tunneling**; Who wants Webhooks from a cloud provider that provides the proxy/address themselves.

**Binding Receive Flow:**
1. Receiving the request on an announced route; Read the body **raw bytes** before any JSON.
2. Verification according to Standard Webhooks: `webhook-id`, `webhook-timestamp`, `webhook-signature`; `v1` = HMAC-SHA256 on `id.timestamp.payload` with key `whsec_` (base64 after prefix); `v2a` = Ed25519 at `endpoint_id.msg_id.timestamp.payload` (`whsk_`/`whpk_`); compared to a fixed time; Reject a stamp older than the tolerance window (5 minutes in the reference library); Accept any matching signature while rotating the keys.
3. Deduplication: `webhook-id` is registered **atomically with the event**; If known ⇒ 2xx No second execution. CloudEvents: `source+id` deduplication key, `id` is not reused; `source` fixed for installation; Binary/Structured/Batch mode is supported depending on the headers.
4. Schema verification: Mandatory CloudEvents (`id/source/specversion/type`) + JSON Schema for `data`; Format error = 4xx recorded with no external trace.
5. **fsync then 2xx** for event/function (no external write execution before stabilization); Then implement Idempotent via the same capabilities/approvals path. at-least-once delivery: repetition/delay/rearrangement expected; **No exactly-once and no ordering across sections**.
6. **Emissions:** Signed Webhook transmission with Standard Webhooks headers + exponential retry with limits; The receptor is responsible for removing the redundancy.

**AsyncAPI 3.1:** `channels` + `operations` (`send|receive`) + `messages` (each message on a channel matches one message) describes `watch`/reception flows and generates contract tests. **Kafka/RabbitMQ brokers** not in v0.1: Description via AsyncAPI ready, actual connection requires custom `event-source` adapter or user-managed bridge, support not announced before build and test (M3+).

**Where it fails:** Wrong re-sign/secret; skewed clock ⇒ character window fails; Redelivery after recovery No store Remove permanent duplicate; extension A provider-specific signature. **Phase:** webhooks M1; AsyncAPI M3.

### 2.3 MCP — Two very different roles

| Direction | Who starts? | The actual mechanism | What is not claimed |
|---|---|---|---|
| **Evifact MCP Server** (for LLM/agents) | Proxy connects to Evifact | stdio default + local HTTP; Deck v2 seven tools (`status/search/describe/run/learn/verify/evidence`); `2025-11-25`: `initialize`/`tools/list` + `outputSchema`/annotations; `2026-07-28`: None `initialize`/`Mcp-Session-Id`, each request carries `_meta` and the server executes `server/discover`; `structuredContent`; `tools/list` is a constant of sealed abilities and any change raises `tool_definition_changed` and disables the tool; Local HTTP with Bearer token + Origin/Host check | No remote OAuth for local Evifact server in v1; No Sampling/Logging/Roots |
| **Evifact MCP Client** (`mcp.call`) | Evifact connects to an external MCP server | `mcp-endpoint` target; Version detection (`initialize` or `_meta`/`server/discover`); `tools/list`; Install `definition_hash` (name/description/`inputSchema`/`outputSchema`) and upload the change as `drift`; Inlet/outlet layout is achieved; Server output `Data<T>` is not obeyed; unreliable annotations; Authentication to remote server via OAuth 2.1/PRM when enabled | Do not convert external tool to sealed capability without review; Do not send secrets in messages |

**Where it fails:** Server changes `inputSchema` with no version change; Mixed sessions/protocol between the two reviews; A writing device that falsely declares `readOnly` (so annotations are not an authority). **Phase:** MCP server in M2; Later MCP client.

### 2.4 A2A 1.0.x — rotation as well

- **Evifact A2A Server (M2):** Deploys Agent Card to `/.well-known/agent-card.json`, announces `A2A-Version: 1.0`, three bindings (JSON-RPC/gRPC/HTTP+JSON) as per specification, nine task states (`TaskState` = `UNSPECIFIED` + eight states); Abilities are deployed as skills; Writing goes through the same approval/receipt; If authentication is required ⇒ `AUTH_REQUIRED` is out of range with `next` (handoff) Do not pass secrets in messages.
- **Evifact A2A Agent (later `a2a.call`):** Fetch Agent Card and verify `A2A-Version` supported; Create a task and track its status; output/cut(`Artifact`) treated `Data<T>`; There are no secrets in the messages; The receipt links the remote `task_id` to the local directories; `AUTH_REQUIRED` ⇒ human handoff.
- **NO ALLEGED:** Transfer of sensitive data via A2A messages; Unannounced 0.x compatibility support; A remote proxy is “trusted” once it is declared.

**Phase:** A2A server in M2; Client later.

### 2.5 gRPC (microservices/internal)

- **Input:** `.proto` file or description set (`FileDescriptorSet`) — description is mandatory; gRPC reflection is an optional plugin that cannot be relied upon alone.
- **On the wire:** unary call with deadline derived from `limits` (no waiting without end); Convert ProtoJSON messages with a pre/post realized input/output schema; Authentication headers via `Secret<T>` reference.
- **Health:** `grpc.health.v1.Health/Check` (and `List`/`Watch` where supported by the server) feeds `health()`/readiness; gRPC codes are classified into `ClassifiedError` (e.g. `UNAUTHENTICATED`→`auth`, `RESOURCE_EXHAUSTED`→`rate`, `INVALID_ARGUMENT`→`input`, `UNAVAILABLE`→`error` transient).
- **Effects:** Target `grpc-origin`; default read/write declared; No unlimited streaming; Broadcast (if supported) as number of messages/duration.
- **Stage:** M3; **Not in v0.1**. **Required:** A described proto, certificate/network, and specified deadlines.

### 2.6 SCIM 2.0 (Identity/Revocation)

- **Role:** Adapter **Client** Calls the SCIM server at an existing IdP/identity management system (RFC 7643 for schema, RFC 7644 for protocol: `/Users`, `/Groups`, `filter`, `PATCH`, `ETag`/`If-Match`).
- **Actual usage:** Periodic synchronization/reconciliation of user and group status; When `active=false` or leaves a group ⇒ cancel/reduce local grants associated with him in Evifact and cut off sessions (with receipt); Associating roles with the least validity.
- **Limitations:** Evifact is not an IdP and does not store passwords; SCIM Webhook is not necessarily instantaneous (sync/poll), and changing groups may be delayed by the duration of the session.
- **Authentication:** OAuth token/client at the SCIM server; There are no secrets in the manifest. **Stage:** M3.

### 2.7 OAuth 2.1 / RFC 9700 / 9728 / 8414 / 8707 (authentication for remote systems)

**Actual serialization of remote server (HTTP/MCP/A2A):**
1. The first request has no symbol (or terminated symbol) ⇒ `401` with `WWW-Authenticate` refers to Resource Metadata (RFC 9728).
2. Read authorization server data from RFC 8414; Register a client (or global client) and a local `redirect_uri` for loopback in the CLI.
3. Authorization Code + PKCE (RFC 7636) via browser; `resource` request (RFC 8707) to associate the code with the correct audience; Fewer domains required.
4. Store the code encrypted/in OS storage; Ability sees reference; Automatic renewal before expiration; `401` ⇒ Renew once; `403` ⇒ reject/`handoff`; No infinite replay.
5. RFC 9700 (BCP 240) is stable and binding for any remote server; OAuth 2.1 **Draft** Follows the remote MCP/registry server when enabled (M2/M4+), and does not enter the local kernel; Forbidden implicit/password; DPoP (RFC 9449) is optional.
- **Limitations:** Provider that does not support PRM/discovery ⇒ Manual setup documented with confidential references; It does not “automatically work with all OAuth”.

### 2.8 Browser Fabric (systems without API or with an interactive account)

| Level | Actual mechanism | When to use | Limits |
|---|---|---|---|
| **A. Custom Evifact Profile** | Chrome/Chromium remote delegation via CDP/pipe on `--user-data-dir` custom; Manual one-time user login; Network Capture/Directories | is best for `learn` and deterministic overwriting | Chrome 136+ prevents remote delegation on the default file; Requires setup |
| **B. Add MV3 to everyday user's browser** | `activeTab` + Optional parent permissions; `debugger` With approval; Local WebSocket with ≥128-bit association secret; The state in daemon | is less configured, real user sessions | are visible to the user; It does not work in all tabs without permission; SW may sleep |
| **C. WebDriver BiDi** | Standard alternative browsers | Browser variants later | Not in v0.1 |
| **D. Tool Bridges** | Generic CLI/MCP (such as Playwright MCP or User Tool) | Reusing an installed tool | Declare only what the tool allows; No raw capture/objection if you do not support it |
| **E. WebMCP** | `registerTool` According to CG draft | Behind-the-scenes experimental + probe | Not a W3C standard; The interface has changed (`navigator`/`document`/`window.toolManager`); No critical path |
| **F. OS UI** | OS input/access | Desktop application No other desktop | Last resort; Minimum determinism |

**Flow:** Select profile/extension → Manual login (`handoff`, no passwords in capability) → `learn` Picks up network calls; If there is an internal API it is best to convert it to HTTP capability → otherwise DOM steps await element state (no stable sleep) and selectors are stable → check; **Learning is never written** (object/cancel) → write with consent + canary. Cookies/sessions remain `session:`/`cookie:` references, not values.
**Explicit limits:** CAPTCHA/2FA/Payment = `handoff` human; No bypassing terms/anti-bot; Plugins with native messaging/closed protocol cannot be hacked; A clean (sessionless) restart may be impossible for an ability that requires a login — the result is recorded as is and `claim_level` is not raised; Capacity remains local within its limits. **Stage:** M2.

### 2.9 Automation/Workflow and CI Platforms (n8n/Zapier/CI Fonts)

- **Actual rule:** Evifact is not a workflow orchestrator; Called as an HTTP or CLI step. No “official add-on” to a platform is required.
- **Locally:** n8n self-hosted or runner on the same machine/network ⇒ HTTP node to `127.0.0.1:<port>` daemon token, or CLI step `evifact run --json` (reading JSON output from stdout). CI: `evifact run` with limited pre-grant and no write by default.
- **Cloud:** Zapier/n8n Cloud **Does not reach 127.0.0.1**; Actual use requires a Webhook/queue broker or accessible Evifact service managed by the organization with a TLS certificate and authentication — otherwise the route is local scheduling/running. Evifact does not ship a virtual public cloud tunnel.
- **Events:** The Platform calls the Evifact Webhook (if a reachable address exists) or Evifact calls the Signed Platform Webhook; Or the read capability is exported as OpenAPI 3.1 to be consumed as an HTTP tool.
- **Writing from a non-interactive workflow:** Requires prior granting of limited scope/budget (no real-time human approval); Otherwise `write_requires_consent` is rejected. **Limitations:** No replacement for n8n/Zapier/ERP.

### 2.10 CLI/Files/Local applications (and databases)

- **CLI:** Compiler with only command/argument list (`exec` declared trace), isolated OS box, time/output/memory limits, no untrusted shell (`Data<T>` does not access argv).
- **Files:** `fs` trace with declared path range; read/write atomicity (temp+rename) and hash directories; No out of scope access.
- **Databases:** No standard DB adapter in v1 (`23` §6.1); Integration via official API, isolated CLI (such as a migration/export tool), or a described post adapter. **GraphQL/SOAP:** Also via HTTP/CLI or a subsequent custom adapter; No standard support is claimed.

### 2.11 Registry, distribution and observation

- **OCI/ORAS/TUF:** `pull` reads manifest/layers over HTTP from an OCI-compliant distribution point, and verifies signatures/TUF roles locally (`ADR-0030`: the registry does not implement untrusted capabilities); `publish` uploads a signed package.
- **OTel/Trace Context:** OTLP export is optional and locked by default; `traceparent` is linked to the receipt; No raw clues/secrets to trace.
- **Governance:** Export receipts and manifests are audit material (NIST/ISO as a reference, not a certificate).

## 3. Local conformance testing (how to prove integrity without a real system)

| Adapter | Mandatory local fixtures (offline CI) | Gateway |
|---|---|---|
| HTTP/OpenAPI/Arazzo | Local server: 2xx/4xx/5xx, problem+json, 429+Retry-After, wrong schema, break, numbering, SSE/JSONL, openapi 3.1/3.2 | G1, G2, G8, G9, G12, G13 |
| Webhooks/CloudEvents/AsyncAPI | v1/v2a signature true/false, key rotation, legacy character, duplicate `webhook-id`, non-JSON raw body, `data_base64` | G3, G4 |
| MCP (server/client) | Server/client mock For revisions, `server/discover`, `_meta`, `outputSchema`, tool definition changed, `AUTH_REQUIRED` | G5 |
| A2A | Agent Card, 9 cases, 3 ties, `A2A-Version`, `AUTH_REQUIRED` | G6 |
| gRPC | Health Check/List/Watch, deadline, status codes, invalid message | G7 |
| OAuth/SCIM | PRM/AS/public/renewal/403; users/groups/filter/PATCH/ETag | Partially G5 + G12 |
| retry/reconciliation | `ev-sim` 1000 seeds: interruption before/after transmission, `unknown` closes with reconciliation | G9, G10 |

**Rule:** A converter is not promoted to `contract_tested` without coverage for each row it applies to; L3/L4/L5 results are not claimed from local tests.

## 4. Non-Claims

- **No ready-made adapter for every project/SaaS** (SAP, Salesforce, ServiceNow, Slack, Stripe, GitHub, Jira…): All with their own official interfaces and first capability authoring, and their level is measured.
- **No GraphQL/SOAP/Live Databases** in v1 as standard adapters.
- **No Kafka/RabbitMQ brokers** in v0.1; AsyncAPI description/contract, and subsequent adapter connection.
- **No receiving Webhook from SaaS with no reachable address**; No virtual cloud tunnel; And no cloud access to `127.0.0.1`.
- **Neither exactly-once nor global ranking**; at-least-once + idempotency + deduplication + reconciliation.
- **No “Support” No L5** for system/version/environment; There is no support for stable WebMCP or OAuth 2.1 as a final standard.
- **Does not break CAPTCHA/2FA/ToS/Isolation**; There is no promise that any system without a delegable surface will be integrated.

## 5. Sources

- Internal: `03` §9 (converter nodes), `08` §10 (MCP), `12` (ADR-0019, ADR-0025, ADR-0026, ADR-0030, ADR-0040, ADR-0045), `14`, `15`, `16`, `19`, `21`–`25`.
- External (as in `23` §11, Dec 2026): OpenAPI 3.1/3.2, Arazzo 1.1, AsyncAPI 3.1, CloudEvents 1.0.2, Standard Webhooks 1.3.0, RFC 9110/9457/9745/8594/2119/8174, Idempotency-Key draft-09, MCP 2025-11-25 and 2026-07-28, A2A 1.0.x, gRPC Health v1, RFC 7643/7644 (SCIM 2.0), OAuth 2.1 (draft) + RFC 9700/9728/8414/8707, TUF, OCI Artifacts/ORAS, W3C Trace Context, OpenTelemetry, Chrome 136+ and MV3, WebDriver BiDi, WebMCP CG Draft (December 16, 2026, not a W3C standard).
