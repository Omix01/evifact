# 17 — Standards & Techniques Register

> This document answers: **What are the real standards and technologies we adopt in detail? How is it implemented within Evifact?**
> Each clause specifies the exact version/number, operational rule, and implementation location. Default numeric values ​​are grouped into `19`; How to put the conditions together in `18`.
> Unless otherwise noted: Evifact adopts the **latest stable version** of the standard at release, and stabilizes the release in `specs/` and tests.

## 1. Legal coding and basics (Canonical Data)

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **RFC 8785 — JSON Canonicalization Scheme (JCS)** | Arrange object keys in UTF-16 code units, ECMAScript JSON number sequence, reject `NaN/Infinity`, no trailing spaces | Every hash/signature passes through JCS: AST, IR, manifest, receipt, evidence, approval entries, cache keys, log requests. `specs/*.schema.json` +(JCS vector tests) |
| **RFC 8259 — JSON** | UTF-8, no duplicate keys (we reject them when parsing), safe number limits | strict parser in `ev-runtime` and SDK; Reject duplicate keys/comments/non-standard values |
| **RFC 4648 §5 — base64url** | None padding by default for text tokens/signatures | Encoding signatures/fingerprints in text fields; Hexadecimal lowercase for hash in fields `*_hash` |
| **FIPS 180-4 / RFC 6234 — SHA-256** | 32-byte (256-bit) output | Content hash (`code_hash`, `ir_hash`, `prev_hash`), blob names, evidence chain |
| **RFC 9562 — UUIDs** | UUIDv7 chronological-ordered (48-bit Unix ms + random), UUIDv4 random | `job_id`, `run_id`, `watch_id`, `approval_id` internal; The semantic identifiers of the proof/receipt remain `evd_`/`rcpt_` + hash JCS |
| **RFC 3339 — Timestamps** | Mandatory UTC (`Z`), millisecond precision, no local time | `created_at`, `sealed_at`, `expires_at`; parser rejects formats other than RFC 3339 |
| **ISO 8601-1:2019 — Durations** | Range `limits.timeout`/CLI; Ev accepts simplified units (`ms/s/m/h`) | internal conversion to integer milliseconds; No months/years (not fixed length) |
| **Unicode NFC (UAX #15)** | NFC normalization before text comparison/collation/hashing | Ev texts and JSON values in records; We install the supported Unicode version (≥ 16.0) in the build and test | normalization cases
| **UTS #39 (Security/Confusables) + IDNA (UTS #46)** | Visual similarity detection in names, normalization of domain names | Warning when one capability/tag name is similar to another; Normalize hosts URL via WHATWG URL + IDNA before matching grants |
| **RFC 3986 + WHATWG URL Standard** | URL parsing and path/port/ratio normalization | `url.parse` in Ev and runtime; Prevent `userinfo` and unauthorized schemes (`http/https` only by default) |

## 2. Cryptography & Key Management

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **RFC 8032 — Ed25519** | 32-byte public key, 32-byte private seed, 64-byte signature; Imperative signature | Signature of the manifest/receipt/evidence records/registry requests. `kid` In the field, check constant-time, reject malformed signature |
| **RFC 5869 — HKDF-SHA256** | Extract then Expand with explicit `salt` and `info` | Derive subkeys from the hardware key: `info = "evifact/session/v1"`, `"evifact/registry-upload/v1"` … |
| **NIST SP 800-38D — AES-256-GCM** | 256-bit key, 96-bit nonce, 128-bit tag, no nonce reuse | Encryption of session bodies/stored secrets: `{alg:"A256GCM", kid, nonce, ct}`; random nonce CSPRNG; Key rotation at 1,000,000 encryption operations or 90 days (first occurs) |
| **CSPRNG System** | `getrandom`/BCryptGenRandom/SecRandomCopyBytes | Generate keys/tokens/nonces; No `Math.random` nor a weak generator |
| **OS keychain + EVIFACT_KEY** | Windows Credential Manager/DPAPI, macOS Keychain, libsecret; Explicit environmental alternative | KEK via OS keychain by default; `EVIFACT_KEY` for automation with warning; Key file `0600` and `DPAPI` on Windows |
| **NIST SP 800-57 Part 1 Rev 5** | KEK/DEK separation, lifecycle permissions, revoke/rotate | KEK in keychain, DEK per store/session, `kid` record and rotate/revoke policy; Old keys to check 90 days then delete |
| **zeroize (Rust crate)** | Best-effort scanning of sensitive stores | `Secret<T>`/keys/sessions in memory are zeroed when dropped; Doesn't appear in `Debug`/`Display`/panic |
| **RFC 3161 — Time-Stamp Protocol (optional)** | TSA-signed external time stamp | Optional for long-term evidence/checkpoint packages; Not required for local work |

## 3. Evidence record and transparency (Evidence, Audit & Transparency)

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **Appended hash string** | Each record holds the default `seq`, `prev_hash`, `record_hash = SHA-256(JCS(record sans hash/sig))` | JSONL (or SQLite); Verification returns the calculation from `seq=0` and rejects any gap/modification |
| **RFC 6962 / RFC 9162 — Merkle Tree** | Merkle tree; `inclusion proof` and `consistency proof`; `Signed Tree Head (STH)` | Periodic checkpoints (every 1,000 records or daily): root hash signed Ed25519 + size certificate; export/import checks proofs independently |
| **Witness / Witness Node (optional)** | Second signature of STH from another party | For organizations: Internal/external witness signs STH; Does not grant permission to execute |
| **JCS + Ed25519 on records** | Sign each record or package | Evidence record signs `record_hash`; The receipt is signed in full; Re-verification does not require secrets |

## 4. Network, HTTP, and API

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **RFC 9110/9111/9112/9113/9114** | Semantics of HTTP, Cache, HTTP/1.1, HTTP/2, HTTP/3 | Bridge `ev-bridge-http` Semantics follow: `Allow`/`Retry-After`/`ETag`/`If-Match`/`If-None-Match`/`Vary` |
| **RFC 8446 — TLS 1.3** | TLS 1.2+ is mandatory, TLS 1.3 is preferred; Reject invalid certificates | `rustls` with System Roots/WebPKI; Prevent downgrade HTTPS→HTTP via redirects |
| **RFC 9110 Redirects** | Redirection is method/bound safe; Recheck the host at each hop | Default limit of 5 hops; Each jump corresponds to granting a new host/method; `302/303` after POST does not automatically retransmit; `307/308` maintains the curriculum with frank examination |
| **RFC 9111 — HTTP Caching** | `Cache-Control`, `ETag`, `Vary`, `Age` | Internal capacity cache independent (JCS key); `ETag`/`If-None-Match` is used when supporting the origin; `304`’s photos exude freshness |
| **RFC 5861 — stale-while-revalidate** | Background revalidation | Optional for declared reads only; No writing or sensitive sessions |
| **RFC 9457 — Problem Details** | `application/problem+json`: `type/title/status/detail/instance` | REST API for daemon returns Problem Details + Evifact fields (`code`, `next`); The SDK converts it to `EvifactError` |
| **RFC 6901 — JSON Pointer** | Path `/a/b/0` | Field references in directories/extract/`--fields` |
| **RFC 6902 / RFC 7396** | JSON Patch / Merge Patch | `evifact explain`/diff between directories or versions of capabilities; Not used to modify evidence record (append only) |
| **RFC 6750 — Bearer** | `Authorization: Bearer <token>` | Local daemon: Random 256-bit token in `0600` file; constant-time comparison; Check Origin/Host |
| **RFC 6265 (+ SameSite)** | Secure cookie (`Secure`, `HttpOnly`, `SameSite=Lax/Strict`) | We do not manually read/write cookies in the bridge except via the browser; Sessions are passed as references, not values |
| **OAuth 2.1 (draft) + RFC 9700 (BCP 240) + RFC 7636 PKCE + RFC 8707 + RFC 9728 + RFC 8414 + RFC 9449 DPoP (optional)** | Authorization/Discovery/Resource Binding/Proof of Possession | RFC 9700 is stable and required for any remote server; OAuth 2.1 draft is used for remote MCP/registry adapters when enabled (M2/M4+); Do not enter the local kernel; No implicit/password |
| **RFC 9421 — HTTP Message Signatures (optional)** | Signing message parts (`@method`, `@path`, `content-digest`) | Possible to link services/registries instead of custom headers; Current Evifact Signatures Ed25519 on JCS |

## 5. Contracts, plans and MCP

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **JSON Schema 2020-12** | `$schema`, `$defs`, `unevaluatedProperties`, `$dynamicRef` … | all `specs/*.schema.json` schemas, Capacity I/Os and `outputSchema` for MCP tools; Mandatory border verification |
| **OpenAPI 3.1.x and 3.2.x** | 3.1 (JSON Schema 2020-12, `webhooks`) base; 3.2 Additions (`query`, streaming `itemSchema`, tags) behind compatibility flag after conformance test | import API → draft capacity; export readability → OpenAPI; 3.2 Should not be supported without testing |
| **MCP 2025-11-25 (Stable Baseline ✅)** | `tools/list` + `inputSchema`/`outputSchema` + `structuredContent` + `annotations` + Streamable HTTP | Full support for all 7 tools (ADR-0019); `outputSchema` for each tool; `annotations` Honest |
| **MCP 2026-07-28 (current published revision ✅)** | None `initialize`/`Mcp-Session-Id`; Each request carries `_meta` (version/capabilities/identity); `server/discover`; Streamable HTTP None GET stream | The server detects the version of `_meta` and executes `server/discover`; Status in IDs/Abilities/Receipts only; Compatible with clients of both revisions |
| **Agent Skills (SKILL.md + references)** | Short description + reference files to read when needed | `evifact doc --ai` Card ≤ 700 tokens + references `syntax/errors/patterns/capabilities`; Explicit warnings against weakening contracts |
| **WebMCP (W3C Web ML CG draft — not a W3C standard; experimental)** | Declared browser/proxy site tools; interface variable (`navigator`/`document`/`window.toolManager`) | behind flag `adapters.webmcp=experimental` with runtime probe; Advertising tools unreliable data; Not supported in critical path |

## 6. Ev language, compiler and verification

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **EBNF (ISO/IEC 14977 as notation)** | Unambiguous rules | `specs/evifact-lang.ebnf` + conformance fixtures; Version `evifact.language/v1` |
| **SemVer 2.0.0** | MAJOR.MINOR.PATCH | Abilities/Packages/`evifact` versions; Major version change = `/v2` or major |
| **Legal JSON AST (JCS)** | A uniform `program/v1` program | Produced from `.ev` or another tool; chunked and sealed; `evifact fmt` does not change semantics |
| **Conformance Testing + Property-Based Testing (proptest)** | Accept/Reject Tests + Properties | M0: ≥ 100 fixtures (proptest); Properties: `fmt` is immutable (idempotent), `parse(fmt(x)) == parse(x)`, rejects every program with recursion/undeclared impact |
| **Decimal Finite No Random Binary** | `Num` = integer 128-bit mantissa + scale ≤ 9 | no `NaN/Inf`; imperative sequence/addition/comparison; Matches JSON number at boundaries |
| **Proof Obligations (Rattle Mode)** | `requires/ensures/assert` → `proved/runtime/replay_tested/open` | `ev-check` Classifies a consonant; Guards are added to the bytecode; `open` Prevents sealing by default |
| **Wilson Score 95% CI** | Confidence interval for the binary rate | `reliability_lb95` is calculated and reported in the manifest with `trials/successes`; We are not satisfied with a misleading percentage point for small samples |
| **Mutation Testing (cargo-mutants + contract-mutation)** | Injecting intentional errors and ensuring that the tester/examiner rejects | 12 mandatory contract-breaking tests in CI (`16` §9); `cargo-mutants` for `ev-check/ev-runtime` | paths
| **Fuzzing (cargo-fuzz/libFuzzer)** | Continuous random input | fuzz for parser/parse/JSON/messages; crash = P0; corpus preserved |
| **Miri + `#![forbid(unsafe_code)]`** | UB detection/unsafe use | Most crates are none `unsafe`; Miri for tracks that need an external FFI |

## 7. Browser and bridge plugins

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **Chrome DevTools Protocol (CDP)** | Non-standard protocol (Chrome/Edge) with version ranges: `Target`, `Network`, `Fetch`, `Runtime`, `Page`, `DOM`, `Input`, `Storage` | Bridge `ev-bridge-cdp`; `Fetch.enable` to intercept requests/writes while learning; `raw-cdp` declares in guarantees; Version difference announced `limitations` |
| **W3C WebDriver BiDi** | WebSocket-based bidirectional protocol; Modules `browsingContext`, `script`, `network`, `storage`, `input` | bridge (Firefox first, Safari depending on support); The same contract `Adapter` and the same relic distributor |
| **Chrome Extensions Manifest V3 (MV3)** | `manifest_version: 3`, service worker, `chrome.debugger` (shows alert bar to user), `host_permissions` minute, `optional_permissions`, strict CSP, no remote code | Add Evifact companion: WebSocket to `127.0.0.1` with association token, operations `chrome.debugger` Only after the user’s approval and clicking “Connect” |
| **WAI-ARIA 1.2 + AccName + WCAG 2.2** | Accessible roles/names, field naming, variance/access | `page.locate` selector generator: `role+name` first, then `label/placeholder`, then stable attributes, then text, then CSS as last option |
| **Playwright-style Actionability (technical)** | Item: connected, visible, stable across two drawing frames, receiving events, enabled, editable | `page.click/fill` actually waits for state conditions (no `sleep` fixed) with a cap timeout; Failed condition = `E6002/action_timeout` with snapshot/evidence |
| **Strict Mode Locators (technical)** | Rejects selector that matches > guess wildcard element | `locate` `ambiguous_target` fails and returns candidates with `next`; No random selection |
| **W3C Trace Context + Baggage (optional)** | `traceparent`/`tracestate` | If OpenTelemetry is enabled, context is passed to evidence/diagnostics; Disabled to out by default |

## 8. Supply Chain & Release

| Standard/Technical | Binding details | How it works in Evifact |
|---|---|---|
| **SLSA v1.0 (Build L3 target)** | Reliable hosted build + unforgeable provenance + isolation | CI builds binary `evifact`/packages and exports provenance; Signing via CI with isolated identity |
| **in-toto Statement v1 + DSSE v1** | The provenance/subject statement attaches the hash to the output and wraps it in DSSE | Deploy the build/package manifest `.evifact` with attestation; Independent verification |
| **CycloneDX 1.6 or SPDX 3.0** | SBOM for all versions, dependencies and licenses | Generated in CI and deployed with package and deployment gateway |
| **Sigstore (cosign + Rekor) optional** | Transparent and verifiable signature | Signing containers/packages/versions in CI; Not a requirement for local operation |
| **Reproducible Builds** | `SOURCE_DATE_EPOCH`, locked dependencies (`Cargo.lock`, lockfile), toolchain installed, no network at build time | Build release is repeated in CI twice and the binary hash is compared; `rust-toolchain.toml` Pinned |
| **SPDX License Expressions + DCO** | License/Compatibility Definition | Apache-2.0 (ADR-0002 pending); `cargo-deny` checks licenses/vulnerabilities/sources; DCO in contributions |
| **cargo-deny + cargo-audit / RustSec** | Checking advisory/licenses/duplicate/forbidden | is mandatory in CI; Critical Vulnerability = Prevents Release |
| **Conventional Commits 1.0.0 + Keep a Changelog** | Machine-readable messages/changelog | Generated semver versions; `CHANGELOG.md` for each minor |

## 9. Security and secure development

| Standard/Framework | How it is used in practice |
|---|---|
| **OWASP ASVS 4.0.3 / 5.0 (Applicable Terms)** | Checklist for local authentication, sessions, input validation, encryption, errors, logs, provisioning security; Each item is marked with `pass/N-A/waiver` in CI/revision |
| **OWASP Top 10 for LLM Applications 2025** | `LLM01 Prompt Injection` → `Data<T>` + No authority for model; `LLM02 Insecure Output Handling` → Mandatory schema + no direct implementation; `LLM05 Supply Chain` → sign/check/copy; `LLM06 Excessive Agency` → effects/abilities/approval; `LLM07 System Prompt Leakage` → There are no secrets in the prompt |
| **NIST SSDF SP 800-218** | Secure Development Cycle: Requirements/Design/Build/Review/Response; Link tasks in `SECURITY.md` and CI |
| **CWE Top 25 + CVSS v4.0** | Vulnerability/log vulnerability ranking; Severity assessment of reported vulnerabilities |
| **Least Privilege + Object-Capability** | No global variable/name grants power; Capabilities are passed and filtered (host/method/scope); Grants do not exceed the advertised |
| **Taint Tracking (static + runtime)** | `Data<T>` and `Secret<T>` tags; Untrusted sources (Page/HTTP/Model/Tool) do not reach sink (URL/Command/Policy/`declassify`) No conversion/flag |
| **Threat Modeling STRIDE + Abuse Cases** | `07` Defines assets/boundaries; Passive tests for each threat (secret, spoofing, injection, reboot, log sabotage) |
| **Multi-Sandboxing** | Language VM (fuel/memory/capabilities) + Separate process/bridge + Optional OS isolation + WASI via `wasmi` Optional No host capabilities |
| **Rate Limiting / Token Bucket + Circuit Breaker + Bulkhead (technologies)** | Per-host/bridge limits, timeout+delay+jitter, per-bridge synchronization isolation; Values in `19` |
| **Idempotency-Key (IETF draft + Stripe style)** | Write holds derived/provided key (`"{order_id}:{amount}"`); For the internal daemon the 24h window we hold; For external servers we assume no authority or respect other than server authentication; `unknown` Closes with reconciliation |
| **Optimistic Concurrency (ETag/If-Match)** | Read-modify-write operations send `If-Match`; `412` → `E6002/conflict` + `next` New reading |
| **Saga/Compensation (for composite multi-write)** | Each composite write ability declares `compensate` or rejects an irreversible multi-write via `par` |
| **Secret Scanning (before sealing/publishing)** | Key/Sessions/Token Patterns + Entropy + `Secret` Fields Scan; The result of `E7001` prevents the seal |
| **Log Redaction** | Redacting Authorization/Cookie/Set-Cookie headers and known secrets from stdout/stderr/Receipt/Evidence |
| **Fail-Closed + Default-Deny** | Any unresolved condition/internal error = Deny the sensitive process with `code/next` |

## 10. Monitoring, quality and reliability

| Technology/Standard | Application |
|---|---|
| **OpenTelemetry (optional) + W3C Trace Context** | Local trace of `run`/`bridge`/`effect` events; Exported only when explicitly enabled; By default it is disabled |
| **JSON structured logs** | static fields `ts, level, event, run_id, cap_id, receipt_id, code`; No secrets; Rotate the size in `19` |
| **Internal SLOs** | local operating ratio, `p95` for deterministic `call` time, classified error ratio, success ratio after seal; Measured in bench/release |
| **Property-based + Snapshot + Contract tests** | JCS/signature stability, `fmt`/AST stability, MCP/HTTP/SDK contract, extension message stability |
| **Benchmark harness (`evifact bench`)** | Binary/memory/startup/tokens/time measurement on reference and limited hardware; Baselines preserved in CI with 10% regression threshold |

## 11. Real project technologies: what we take and what we reject

| Project/Source | Technology/Idea | Evifact Position |
|---|---|---|
| **api-anything** | `learn/add` deterministic extraction + clean replay gate + secret scan + `vetShared` + `allowWrites` write rules + reactive heal + SQLite lock (single writer) + capabilities/context language | **We take:** lifecycle model, grant, clean replay, secret scan, lock/write, regeneration Interactive. **We modify:** We add Ev + signed directory/receipt + relic box + virtual log store + light Rust kernel |
| **Playwright** | Semantic locators (`getByRole/...`), strict mode, auto-wait actionability, tracing, web-first assertions | **We take:** Semantic locators + strict + sleep + snapshots/tracking of evidence. **We reject:** Relying on a huge Chromium bundle in the kernel |
| **Stagehand** | action-level cache with model-independent key + `act/extract/observe` | **We take:** JCS cache key with no model name + `observe` for evidence. **We modify:** Cash does not serve writing except by request/policy |
| **Cloudflare Code Mode** | One `codemode` widget + `search/describe` On-demand + V8 isolates | **We take:** One widget surface and gradual disclosure. **We replace:** Ev VM instead of V8 (lightness + static verification) |
| **Anthropic programmatic tool calling** | The model writes code that coordinates calls and returns the final result | **We take:** Only the final result returns the context. **Restrict:** No ambient authority, every call is via a declared capacity |
| **Rattle / AnTT** | Contracts `requires/ensures`, Proof Obligations, Explicit TCB, Agent Skills, “Intentionally Break the Contract” | **We Take:** Spirit, Methodology, and Light Commitments/Certificates. **We reject:** Dependent types/formal auxiliary/unverified compiler confidence |
| **BAML / LMQL** | «return type = schema», restricted/verified model output, language for LLM functions | **We take:** `model.ask(schema=...)` + strict verification + `assist` declared trace. **We reject:** Relying on an additional interpreter/VM for another language |
| **Modeloptic DSL (visibility)** | Every operation via DSL = structured change log + deterministic output from model | **We take:** `do` generates an Ev plan, and every trace via broker is recorded in the receipt/evidence |
| **Proof-Carrying Agents / Proofwright** | Decisions/outputs with evidence | **We take:** `evidence_refs` + commitments + signed receipt. **We restrict:** Practical proof (inference/replay) not formal proof |
| **SQLite** | WAL, transactional, single-writer lock, `synchronous=FULL` | **We take:** Optional `sqlite` mode + lock/transaction mode. **We add:** Default JSONL+CAS lighter without C library |
| **Stripe API (pattern)** | `Idempotency-Key`, secure delay/retry, API keys | **We take:** the key for writing + not resending unsafe. **We restrict:** No automatic keyless rewriting |
| **Starlark / Wasm sandboxing** | Isolated by construction, no FS/grid by default | **We take:** the “no ability without grant” principle; Optional WASI isolated via `wasmi` only for add-ons |

## 12. “Standard → Place of Implementation → Test” matrix

| Domain | Main execution location | Test/Gate |
|---|---|---|
| JCS/signature/hash | `ev-ir`, `ev-runtime`, `canonical` | test vectors RFC 8785 + signature/verification + tampering |
| Language/Contracts | `ev-syntax`, `ev-check` | conformance fixtures + property + break-contract + fuzz |
| VM/resources | `ev-vm` | fuel/memory/timeout + deterministic + Miri |
| Effects/Grants | `ev-runtime` broker + grants | 12 hold break tests + 18 scenarios |
| HTTP/Network | `ev-bridge-http` | local fixture: redirect/ETag/429/circuit/SSRF/boundary |
| Browser | `ev-bridge-cdp/extension/bidi` | Local web fixture: locator/actionability/interception/association/delivery |
| Evidence/STH | `ev-runtime` log/CAS | Check string/insert/consistency + tamper + export/import |
| MCP | `evifact-mcp` | Contract 2025-11-25 and 2026-07-28 + stateless + token limits |
| Provisioning/Release | CI + `cargo-deny` + SBOM/provenance | Repeatable build + Permissions/RustSec checking + Signing |
| Context/Intelligence | `evifact-cli`/context | Token Gateways + Progressive Disclosure + Prompt Injection |
