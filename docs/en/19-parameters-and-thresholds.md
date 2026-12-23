# 19 — Default values, limits, and measurements (Parameters & Thresholds)

> This document is the **single source for virtual numbers** in Evifact. Each number here is **adjustable engineering hypothetical** based on `17` standards/published numbers/real project practice (`13`/`17`), not a marketing promise. The actual value of each operation is recorded in the receipt (`limits_effective`) and the manifest, and is charged in `ev-check`/`ev-runtime`/bridges.
> **Rule:** Default does not exceed ceiling; Grants, policy, profile, and CLI flags can only **narrow** (for CLI to lower the limit, and raise it within the granted cap only). Any default or cap change = ADR + test.

## 1. Clamping rule

```text
effective(limit) = min(
  declared_capability_or_program, # What the writer/manifest declared
  grant_limit, # What the user/policy granted
  profile_limit, # auto/minimal/standard/full or read-only
  policy_limit, # institutional policy
  cli_flag_limit # Request flag (lowers only)
)
```

- `fuel`, `memory`, `timeout`, `parallelism`, and `max_tokens` are all subject to the above equation.
- **`deny`, `dry_run`, `read-only profile` and `Secret/Data` are non-negotiable** to any extent.
- Zero/invalid limit = error using (`E1xxx`) not “no limit”.

## 2. VM resources and language (ev-vm / ev-check)

| Item | Default | Ceiling/Limit | Baseline and Application |
|---|---|---|---|
| `fuel` (instructions/repeat) | 10,000,000 | 10,000,000 capacity/program cap | Sufficient for typical scripts (~10k–200k) by a wide margin; Prevents endless loops; `ev-vm` |
| Memory per run | 64 MiB | 32 MiB at `minimal`; 512 MiB max grant | arena no GC; `ev-vm` + process limit |
| Total implementation time | 30 s | 600 s max grant | Subject to reduction; Bridge timer + watchdog |
| `repeat(n)` literal | ≤ 10,000 | — | Reject greater than that static (`E5001`) |
| Items `List<T>` Standard | 100,000 | Enforced by type/limits | Explosion prevention; List operations short/fail labeled |
| Branches `par` | 4 | 8 | Limited implementation; External traces are concatenated for each bridge |
| Source volume `.ev` | 256 KiB | 1 MiB | `evifact check/run`; Protection from huge files |
| Legal AST size (JSON) | 1 MiB | 4 MiB | `program.schema.json`; MCP/daemon payload |
| Expression depth/type | 64 | 128 | Prevents stack overflow in the parser (`E2004 too_deep`) |
| ID/text length | as per `Text(max=…)`; Default 64 KiB per field | 4 MiB for large text values ​​via Bytes | `ev-check` Enforces stated limits |
| Number of functions/capabilities in the program | 100 | 500 | Prevents huge generated drafts |
| `Num` | mantissa 128-bit + scale ≤ 9 | — | No NaN/Inf; Normalized/deterministic serialization |
| attempts (`retry`) | ≤ 3 to read (according to `19` §3) | 5 | `retry(max=n)` at rest; No for keyless writing idempotency |
| trace/log inside VM | 10,000 events | 100k | clipped with `trace_truncated`; No secret |

## 3. HTTP and network (ev-bridge-http)

| Item | Default | Ceiling | Notes |
|---|---|---|---|
| TLS | TLS 1.2+, preference 1.3 | — | `rustls`; reject invalid certificates; Prevent downgrade HTTPS→HTTP |
| Connect timeout | 5 s | 15 s | Includes TLS handshake |
| Time-to-first-byte | 15 s | 30 s | After connection |
| Total order lead time | 30 s | 120 s | Intersects with capacity lead time (lower prevails) |
| Forwarding | ≤ 5 | 10 | Recheck host/syllabus/grant per hop; 302/303 after POST does not return POST |
| `Retry-After` Maximum respect | 60 s | 120 s | If you exceed → fail/decision instead of waiting a long time |
| Request headers | ≤ 100 headers, ≤ 32 KiB | 64 KiB | Rejected before sending |
| Request body | JSON ≤ 1 MiB; File upload ≤ 10 MiB | 100 MiB | depending on grant/bridge |
| Response body inline | ≤ 2 MiB | 16 MiB | Larger → blob in CAS (≤ 64 MiB) + tag `truncated`/`blob_ref` |
| DNS timeout | 3 s | 10 s | Deny private IP/Link-local/169.254.169.254 by default unless explicit host grant (SSRF) |
| Retry (read only) | 3 attempts completely | 5 | only `GET/HEAD/OPTIONS` or declared method idempotent; On 429/5xx/network before responding |
| Backoff | base 200 ms, factor 2, cap 5 s, full jitter | — | AWS-style full jitter; Respect `Retry-After` |
| Circuit breaker (per host) | Open on 5 consecutive failures or ≥50% of ≥10 in 30 s | — | Open 30 s; Half-open = 1 probe; Success → Close |
| Rate limit (per host) | 5 rps, burst 10 | Down/up by granting/setting | Token bucket; 429 Temporarily closed |
| Total network synchronization | 20 | 64 | Bulkhead |
| Write instruction | 0 Automatic replay | 1 Conditional idempotency key + Failed before response | No replay for `5xx` after sending a write request |
| Idempotency-Key window | 24 h (where origin/capacity supports) | By origin | IETF draft/Stripe style; The key is derived from the argument/identifier |
| Cache | By `Cache-Control`/Capacity Policy | — | Cache limit 256 MiB LRU by default; No cash for writing |

## 4. Browser and bridges (CDP/MV3/BiDi/Tool bridges)

| Item | Default | Ceiling | Notes |
|---|---|---|---|
| Bridge connection/reconnection timeout | 2 s | 10 s | `bridge_unavailable` with `next` |
| Pairing | 8-digit code, TTL 5 min, single use | 3 failed attempts then lock 5 min | WebSocket to `127.0.0.1`; 256-bit token after pairing |
| bridge token/daemon | 256-bit base64url (≈43 characters) | — | file `0600`; constant-time comparison; Origin/Host |
| CDP/BiDi command | 10 s | 60 s | `Page.navigate`/`Network` has independent lead times below |
| Navigation | 30 s | 120 s | Includes `load`/`domcontentloaded` As per condition |
| Actionability wait (click/fill/...) | 5 s | 30 s | Waits: connected/visible/stable across two drawing frames/activated/editable; No `sleep` fixed |
| `locate` | strict mode (single element) | — | Multiple = `E6002 ambiguous_target` + candidates |
| Restore/retry reading DOM | ≤ 3 | 5 | Read only; After changing/updating |
| Waiting for human delivery (`handoff`) | 15 min | 60 min | Execution timer stops while waiting |
| Close idle browser session | 15 min | — | `minimal`/CI close immediately |
| screenshot | ≤ 2 MiB, max 1600 px for longest dimension | 8 MiB | WebP/JPEG/PNG depending on bridge; CAS is stored |
| DOM snapshot/text | ≤ 200k characters | 2 MiB | clipped with tag `truncated` + reference to original |
| Add message size ↔ CLI/daemon | 1 MiB | 8 MiB | Larger rejection before parsing |
| Simultaneous limits | Sequence of commands for each tab | 1 write/tab at the same time | Pure reads that may be parallel depending on the bridge |
| Learning time (`learn`) | 30 min | 2 h | Auto stop + save track |

## 5. Grants, approvals and writing (Authority)

| Item | Default | Limit/Ceiling | Notes |
|---|---|---|---|
| Approval validity (`approve`) | 120 s | 15 min | is linked to `cap_hash + JCS(input) + effects_hash`; Single-use nonce |
| Writing consent | Per operation (single-use) | No “permanent remember” by default | Institutional policy may allow a time/amount cap |
| grant read (persistent) | 24 h | 30 days | immediately revocable; Default CLI session = temporary grant until close |
| Grant writing (persistent) | 15 min / single-use | 24 h with policy | Sensitive operations (push/delete/transfer) single-use only |
| grant `--grant` from CLI | process session only | does not write to disk | does not work with alias/setup to automatically raise power |
| Read-only profile | Cancels all write | It cannot be lifted from the agent | `--profile read-only` |
| `dry_run` | No external effect | overcomes `allowWrites` | produces receipt `dry_run` |
| Pairing attempts | 5 per 10 min | Lock 5 min | Source/time logged |
| Token/session validity | daemon session | 24 h maximum | Auto-rotate upon reboot |
| `declassify` | Needs cause + effect | ← It is recorded in the receipt | No secret revealed without `declassify(reason)` |
| `Secret` in `argv` | Rejected | — | Use safe reference/input |

## 6. Verification and Quality (Verify / Seal / Publish)

| Item | Default | Minimum/Policy | Notes |
|---|---|---|---|
| Verification attempts (`trials`) | 20 for `smoke` | `standard`: LB95≥0.95 (≥73/73 at zero failure, or more until reached); `high`: LB95≥0.99 (≥381/381) | 20/20 → LB95≈0.839 only; Neither 99% nor 95% is claimed; `claim_level` Mandatory (`20` §5.1) |
| `acceptance_threshold` | 0.95 for standard (point) + LB95≥0.95 | according to capacity/registry policy; `high` point 0.99 + LB95≥0.99 | is recorded in the manifest with `trials/successes/reliability_lb95/claim_level/environment_digest` |
| | Wilson 95% confidence interval LB (`reliability_lb95`) | is always reported with `ci_method="wilson95"` | 5/5≈0.566; 20/20≈0.839; 35/35≈0.901; 73/73=0.950; 381/381=0.990 |
| Clean replay | 20 minimum gate attempts | 20/20 (LB95≈0.839) to be independent from the session; 73/73 for claiming “≥95% cleanliness” | to declare `session_required` if necessary; Ability that requires a session that is not published as clean |
| Consistency `pass^k` | k=5, calculated on the same input/environment | Always displayed with Wilson; `pass_k={k,groups,value}` | “Consistency” is not claimed without `pass^k`; `standard` remains LB95≥0.95 (`21` T20, ADR-0036) |
| live write | canary declared (usually 1) | sandbox/fixture 73/73 for “sandbox verified”; Living `live_write_verified=false` | No 73 Living writing on a production system; at-most-once + idempotency + reconciliation (`20` §5.4) |
| Counter/invalid input | 5 | 5 | Should be rejected/classified error |
| Holdout | 5 | 5 | Do not enter into design/extraction |
| Inevitability | 3 identical replays | 3 | Same input/environment → same result/evidence |
| Contract Break Tests | 12 cases | Mandatory in CI for any change | `16` §9 |
| `open` obligations | 0 Allowed to seal | Any `open` = Refuse to seal/publish | Except `--allow-open` → `limited-guarantees` No publication |
| Checking secrets before sealing/publishing | Mandatory | 0 leaks | `E7001` |
| `vetShared`/Ability check | Mandatory for the registry | — | Blueprints/Relics/Secrets/License |
| Duration `verify` (time limit for each attempt) | 30 s | Depending on ability | ≥ 3 times the measured p95 |
| Package Size `.evifact` | — | 50 MiB Default | Upgradable via registry policy |
| A/B beat baseline | 10% slope | 20% Prevents merging | Size/memory/start/tokens/time |

## 7. Context & AI

| Item | Goal | CI ceiling (failure) | Notes |
|---|---|---|---|
| Language card `evifact doc --ai` | ≤ 700 tokens | 900 | + references upon request |
| One capacity card | ≤ 60 tokens (preferably ≤ 40) | 80 | Fixed content for cash |
| `search` | ≤ 500 tokens (5 cards) | 650 | `top_k=5` Default (limit 20) |
| `describe` | ≤ 1500 tokens | 2200 | Contract + effects + limits + `next` |
| Result `run`/`call` | ≤ 800 tokens | 1000 | `--fields`/`--limit`/`--token-budget`; Maximum 4000 by explicit request |
| Error | ≤ 150 tokens | 220 | `{code,message,span?,fix?,next}` |
| token counter | tokenizer provided if known, otherwise `ceil(bytes/3)` + 15% margin | — | is approximate and conservative for mixed Arabic/English text |
| Raw evidence in context | 0 | 0 | Retrieved by ID only (`explain`/`evidence show`) |
| Limit `--token-budget` | 800 | 4000 | Cut + Sign `truncated` |
| `do`: Plan generation | ≤ 60 s, ≤ 2000 tokens Output | — | Maximum 2 repair cycles after scan error |
| `do`: Plan steps | 50 | 200 | `--max-steps N` |
| `search` Results | 5 | 20 | — |
| Result/message text `next` | ≤ 220 characters | — | One process step |
| Number of model calls for compilation | 0 by default (deterministic) | 3 when assisted | All are `assist` and registered with tokens |
| Cash Cards/Search | ≤ 256 MiB | — | LRU; Updated when the library changes |
| Power cache validity | According to power policy (default no cache for dynamic readings) | — | No model name in the key |

## 8. Storage & Crypto

| Item | Default | Notes |
|---|---|---|
| Store | `log`: JSONL append + CAS blobs | `sqlite` Optional feature (`synchronous=FULL`, WAL) |
| Include blob in log | ≤ 64 KiB | Larger → CAS file named `sha256` |
| Maximum trace size/single evidence | 64 MiB | Maximum 1 GiB with policy; Reject before reading |
| JSONL segment | 16 MiB then rotate | index/Optional indexing via SQLite |
| fsync | when appending a proof/receipt and when stamping | put `log`; `sqlite` ACID transaction |
| Retain non-reference objects | 30 days (suggested default) | Scheduler rotate; Adjustable |
| Maximum size of log/storage | 2 GiB by default then wake/rotate | No deletion of signed logs without archiving |
| Checkpoint (STH) | Every 1,000 records or daily | Merkle root + Ed25519 |
| Signed key | Ed25519 (32/64 bytes) | RFC 8032; `kid` + old key to verify 90 days |
| KEK/DEK | KEK via OS keychain; DEK 256-bit | HKDF-SHA256 with `info` my domain |
| AES-256-GCM | nonce 96-bit random, tag 128-bit | rotation at 1,000,000 encryptions or 90 days (first of both) |
| SHA-256 | 32 bytes | JCS before hash |
| Limit key files | 0600/0700 (Unix), DPAPI/ACL (Win) | Deny wider permissions on run |
| Number of backgrounds/inclusion | 0 Default telemetry | Everything is local unless explicitly activated |

## 9. Daemon, operations and monitoring

| Item | `minimal` | `standard` (default) | `full` | Notes |
|---|---|---|---|---|
| Run daemon | On demand only | Local auto | Auto | `run`/`call` One time they don't need it |
| RSS Target Idle | ≤ 12 MiB | ≤ 40 MiB | ≤ 64 MiB | CI Targets (`16`) |
| Cold start (CLI) | ≤ 15 ms | — | — | CI target |
| Simultaneous Playbacks | 1 | 4 | 8 | Bulkhead General; Every bridge has narrower limits |
| Queue jobs | 20 | 100 | 200 | Reject/`job` when full |
| HTTP request body for daemon | 1 MiB | 4 MiB | 16 MiB | RFC 9457 for errors |
| MCP/HTTP request timeout | 30 s | 120 s | 120 s | after which `job_id` | is returned
| Keep job result | 1 h | 24 h | 24 h | Protected with token |
| Inactive daemon exit | Immediate | 30 min | Disabled | Adjustable |
| Clean Stop | 5 s | 5 s | 5 s | Terminate/close pending sessions/receipts |
| `watch`: Minimum interval | 15 min | 5 min | 5 min | No fast loops; jitter ±10% |
| `watch`: Default interval | 24 h | 24 h | 24 h | `--every 15m` is allowed under the | policy
| `watch`: max | 50 | 200 | 500 | 2 monitoring synchronization by default |
| Rotate records | 10 MiB x 5 | 10 MiB x 5 | 10 MiB x 10 | No secrets; Constant fields |
| daemon socket/port | 127.0.0.1/[::1] only | same | same | `Origin`/`Host`/Bearer; No external link |
| Cash limit | 64 MiB | 256 MiB | 1 GiB | LRU |

## 10. Priority of assumptions in conflict (quick examples)

| Status | Result |
|---|---|
| Capacity announces `timeout=120s` Grant 30s and CLI 10s | 10 s |
| `--allow-writes` with `dry_run` | `dry_run` (no writing) |
| grant write with `--profile read-only` | reject (`policy_blocked`) |
| Grant to write 24h, but the ability is announced `approve` | Approval remains required (the grant does not cancel it) |
| The declared ceiling is fuel=200k and the grant is 10M | 200k (declared smaller) |
| The program requests `par` 8 and the profile is minimal | 4 |
| `--token-budget 4000` and target 800 | 4000 for the result with cropping; Does not raise other budgets |
| `--yes` on writing requiring approval | does not exceed; Needs valid `P` |

## 10.1 Reliability & Integration

| Item | Default/Policy | Notes |
|---|---|---|
| SLO Self Success (Initial) | ≥99.9% per month per component/converter; Discrete third party failure | Objective to measure; 30 days ⇒ Budget 43m12s |
| Error Budget Policy | 4-week window; Freeze component changes on override except P0/Safety; postmortem if an accident consumes >20% | according to Google SRE Workbook (external) |
| Spoiler alerts | 14.4× (1h+5m), 6× (6h+30m), 3× (1d+2h), 1× (3d+6h) | Google SRE Workbook (external) |
| Retry attempts | ≤3 Read/idempotent only | No retry for non-idempotent write; Exponential backoff 250ms→5s full jitter |
| Retry budget | 10% of requests per target | No retry load inflation |
| circuit breaker | opened after 5 consecutive failures/60s; Half‑open after 30s; Close after two successes | for each (adapter, target, tenant) |
| Concurrency barrier per target | 8 (minimal: 1–2) | Limited queue; Reject `overloaded` |
| Webhook-signed window | 5 minutes (Standard Webhooks) | Fixed time comparison on raw bytes; `webhook-id` Repeat key |
| RPO/RTO | RPO=0 per ack(fsync); RTO ≤5s to restart daemon | Test disconnect/fsync/ENOSPC with `ev-sim` |
| Input/output verification | JSON Schema 2020-12 Mandatory | Reject before sending/after receiving |
| Protocol version | `protocol_version` + `contract_digest` in contract/manifest | Unsupported key difference = Rejected + `next` |

> All SLOs/timeouts above **Design to Scale defaults** (🔵) except for Google SRE Workbook and Standard Webhooks items tagged as an external source; Replaced by measurement in CI/Pilot.
## 11. Governance and measurement

1. Values ​​live in one place (`crates/ev-runtime/src/defaults.rs` or `config/defaults.json` when implemented) and are automatically exported to CLI/`doc --ai` documentation.
2. Each power/operation is recorded `limits_effective`; No hidden values.
3. CI tests verify: (a) that each default ≤ its ceiling; (b) that only narrowing works (property test for each term); (c) Tokens/size/memory/startup must not exceed the limits in `16` §5.
4. Any amendment number here or in the code requires updating this document + ADR if it expands a limit or changes a security guarantee.
5. Published figures for other projects (`13`) were used as a factual guide; Evifact numbers above **Design assumptions not yet measured** until M1 and `evifact bench` are implemented.
