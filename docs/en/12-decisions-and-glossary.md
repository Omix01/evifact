# 12 — Decisions (ADRs), glossary, and open questions

## 1. Architecture Decision Records

Status: `Accepted` = Approved for planning and implementation, `Open` = Needs final decision before scheduled release.

### ADR-0001 — Name: Evifact
- **Status:** Accepted (negotiable before publication).
- **Decision:** Evifact = Evidence + Artifact, the slogan “Turn any interaction into a proven capability.”
- **Reason:** Checking the names (Tabayyun/Athar/Isnad/Vericap/Provenact) showed their use; The new name expresses the essence of the product (manual + output).
- **Consequences:** Trademark/domain screening prior to public launch; Documenting the origin of the word.

### ADR-0002 — License: Apache-2.0
- **Status:** Open (final decision before first release).
- **Proposed resolution:** Apache-2.0.
- **Reason:** Explicit patenting, contribution protection, and suitable for institutional adoption; MIT reference projects and compatible ideas/contributions may be incorporated into the reference.
- **Alternative:** MIT (simpler, popular in both areas tools); It remains an option if society is more important than patent protection.

### ADR-0003 — Language and Platform: TypeScript/Node ≥22 LTS, ESM
- **Status:** Accepted.
- **Reason:** MCP/browser/environment compatibility, development speed, sufficient performance; `node:sqlite` reduces dependencies; Easy CLI/MCP distribution.
- **Consequences:** Optional independent binary build/later release; No dependency on fresh APIs that basically only require Node 24.

### ADR-0004 — pnpm workspaces + node:test + Biome
- **Status:** Accepted.
- **Reason:** Clean monorepo, standard testing no heavy framework, fast tools; Consistent with the “fewer dependencies” principle.

### ADR-0005 — The driver is the source of truth via a local daemon
- **Status:** Accepted.
- **Decision:** All interfaces talk to `evifactd`; No business logic in CLI/MCP/UI.
- **Reason:** Uniform behavior, consistent locking/storage, separate UI, easier testing, centralized protection.
- **Consequences:** Headless/built-in mode calls the engine directly (inside the library) with the same contracts.

### ADR-0006 — Explicit versioned directory record + semantic identifier + hash string
- **Status:** Accepted.
- **Reason:** Independent import/verification, tamper-evident, REA/Proofwright/ISNAD compliant.
- **Consequences:** JCS is mandatory; Any semantic change changes the identifier; No modification to record after appending.

### ADR-0007 — Transparency: Model data is never an authority; The examiner/verifier is separate from the compiler
- **Status:** Accepted (non-negotiable).
- **Cause:** Prompt injection/hallucination/manipulation; PCA principle.
- **Consequences:** Every smart feature has to go through Scheme+Verify+Box; No "quick" exceptions.

### ADR-0008 — Permissions via Effects declared + force box + write fail-closed
- **Status:** Accepted.
- **Reason:** Preventing unauthorized influence, auditability, institutional trust.
- **Consequences:** Any ability that calls for a new effect requires declaration and approval/policy; The sandbox is part of the v1 kernel, not a later one.

### ADR-0009 — Browser: CDP Attach + Evifact attachment first; No seizing closed add-ons
- **Status:** Accepted.
- **Reason:** Closed PR #386 (native-host takeover/private protocols/unprotected drivers); We need a stable, legitimate and secure route that uses the user's browser.
- **Decision:** Priority CDP then add MV3 (WebSocket loopback + pairing + chrome.debugger); Other add-ons via their public interfaces only or their browser-based automation; OS UI fallback is limited to explicit granting.
- **Consequences:** Some add-ons/sites may remain out of complete control; We announce this instead of claiming.

### ADR-0010 — `.evifact` open format + optional registry + clean replay gateway
- **Status:** Accepted.
- **Reason:** Secure sharing, transparency, offline work, institutional adoption.
- **Consequences:** Common specification and independent examiner part of v1; The registry is not a requirement for operation.

### ADR-0011 — Context: Cards + Gradual Disclosure + Code Mode + No Raw Evidence
- **Status:** Accepted.
- **Reason:** Reduced tokens/time/hallucinations; Stagehand/Code Mode/Skills experience.
- **Consequences:** Strict restrictions on output sizes; Tool design is tested with token budgets in CI.

### ADR-0012 — SQLite WAL storage + content-addressed artifacts + optional mandatory session encryption
- **Status:** Accepted.
- **Reason:** Local, durable, easy to copy/migrate; Alignment of Athar/api-anything ideas.
- **Consequences:** One writer locked; Migration tests; No external DB service by default.

### ADR-0013 — Technical Registry: Worker + D1/R2 for reference + Node/Postgres alternative
- **Status:** Accepted (for stage 4).
- **Reason:** Low cost deployment, self-operating later; Similar to api-anything experience.
- **Consequences:** Identical contracts must be maintained between executives.

### ADR-0014 — License/Governance for contributions
- **Status:** Open.
- **Options:** Simple DCO (Developer Certificate of Origin) or CLA; Governance: Admin/Owner + Review Rules; Open RFCs.
- **Recommendation:** DCO + `CONTRIBUTING.md` + security policy, for light barriers.

### ADR-0015 — Rust kernel first (one binary, no Node)
- **Status:** Accepted (December 2026; amends part of ADR-0003/0004).
- **Decision:** `evifact`/`evifactd` Rust kernel with one binary and a private VM (`evc/v1`) with no GC/JIT; No Node is on the critical path. TS/Node for SDK, Studio, Registry and Test Scripts only.
- **Reason:** Run on any device with limited resources, fast startup, built-in language box, reduced dependency surface; Published evidence on Lua/QuickJS/wasmi/Rhai engines shows the realism of budgets (see `13` §3 and `16`).
- **Consequences:** A team needs Rust alongside TS; Volume/memory/start gates measured in CI; Node is no longer a requirement for the end user.

### ADR-0016 — The Ev language is the primary intelligence interface
- **Status:** Accepted (extends ADR-0011 and `08`).
- **Decision:** The `.ev` language (see `14`) is the formatting/programming language for the agents: `evifact_run`/CLI/`do`/Code Mode are all compiled to the same AST/IR/VM. `evifact_code` (JS) Remains only temporary compatibility with no new features.
- **Reason:** A single compiled program is less tokenized and more precise than a series of tool calls; Keep determinisms out of the model; Effects/abilities that are checked statically and runtime.
- **Consequences:** Token budgets imposed in CI; `ev-syntax/ev-check` Part of M0; Any new smart feature expresses itself via Ev or sealed abilities.

### ADR-0017 — College with construction and light contracts instead of credit types
- **Status:** Accepted (inspired by Rattle without proof helper).
- **Resolution:** No `while`/recursion/`eval`/threads; Loops only over finite sets or fixed boundaries; `fuel` + memory + mandatory timeout. Contracts `requires/ensures/assert` are labeled obligations (`proved` / `runtime` / `replay_tested` / `open`), and `open` prevents sealing by default.
- **Reason:** Guaranteed completion/resources for the agent and limited hardware, and explicit denial of what is not proven instead of claiming formal verification.
- **Consequences:** No dependent types/AnTT/SMT in kernel; Optional external SMT (L4); The “break contract test” is mandatory in CI (`16` §9).

### ADR-0018 — Secret/Data abilities, effects, and types
- **Status:** Accepted (deep ADR-0007/0008).
- **Decision:** No surrounding authority; Abilities (`http`, `page`, `secrets`, `human`, `model`, `fs`, `sh`, ...) are passed from the runtime; Each function/capability declares a description of its effects; `Secret<T>` does not print/serialize, and `Data<T>` untrusted content does not reach a command/policy/URL without an explicit, checked conversion.
- **Reason:** Preventing session leaks and converting prompt/content injection into action; Least authority.
- **Consequences:** Untrusted secrets/data flow is rejected at static or runtime (`E7xxx`); `declassify` It needs reason and scrutiny.

### ADR-0019 — MCP v2 surface and stateless revision support
- **Status:** Accepted (modifies `08`).
- **Decision:** Seven basic tools: `evifact_status`, `evifact_search`, `evifact_describe`, `evifact_run`, `evifact_learn`, `evifact_verify`, `evifact_evidence`. `evifact_run` accepts Ev program (text/AST) or `capability`+`input`; The v1 names (`evifact_call`, `evifact_code`) remain consensus aliases. The server supports `2025-11-25` and `2026-07-28` (no protocol sessions/`Mcp-Session-Id`; `_meta` + `server/discover`) with honest `outputSchema`/`structuredContent`/annotations.
- **Reason:** Reduced tooling/context surface, support for old and new agents, and current MCP deciding that servers are stateless.
- **Consequences:** The whole case is in authorized identifiers/capacities/receipts; No reliance on Sampling/Logging/Roots.

### ADR-0020 — Swappable store: JSONL+CAS by default, SQLite by choice
- **Status:** Accepted (amends ADR-0012).
- **Resolution:** Default storage `log`: JSONL append (evidence/receipts/state) to content-stored hash + blobs (SHA-256). `sqlite` Optional feature for large libraries; No mandatory C library.
- **Reason:** Lightweight on limited devices, robustness/ease of replication, to maintain independent verifiability.
- **Consequences:** Same contracts/blueprints for both modes; Migration/compatibility tests; Adjustable rotation/retention.

### ADR-0021 — Adaptive and non-JIT resource modes in the kernel
- **Status:** Accepted.
- **Resolution:** `auto|minimal|standard|full` modes and stated limits for each run (fuel/memory/time); No JIT and no loading of native modules within the process; Optional WASI components only via `wasmi` Isolated and no host capabilities except via trace distributor.
- **Why:** “Light on any device” with auditable security and compatibility with small modulation environments (wasm3/smaller frequency).
- **Consequences:** Budgets `16` §5 CI objectives; Any >20% excess requires ADR; `minimal` No daemon/watcher by default.

### ADR-0022 — Revised implementation map (language first, then kernel, then browser)
- **Status:** Accepted (amends `10`; details in `10` §9).
- **Resolution:** M0 Language (EBNF/AST/verifier/compatibility) → M1 Rust kernel + CLI/HTTP/MCP + bench → M1.5/M2 Browser and Verification/Sealing/Context → M3 Writing/Monitoring → M4 Registry/Interfaces/1.0.
- **Reason:** Without it, the agility/verification gates would not be tested architecturally from the beginning; Language/contracts first prevent rework.
- **Consequences:** Sprint 0/1 reordering (detailed in `10`); Rust and EBNF templates/contracts are installed in M0.


### ADR-0023 — Validity of Statistical Claims (Wilson LB95 and Claim Categories)
- **Status:** Accepted (December 2026; corrects `00`/`18`/`19`; details in `20` §5.1).
- **Decision:** is always recorded `trials/successes/reliability_lb95/ci_method="wilson95"/claim_level`; `smoke` = 20 attempts (20/20 → LB95≈0.839), `standard` requires LB95≥0.95 (≥73/73 at zero failures), `high` requires LB95≥0.99 (≥381/381). clean replay: 20/20 lower gate, 73/73 for claiming ≥95% clean. Living writing is not repeated 73 times; Tested in sandbox/fixture and tags the neighborhood `live_write_verified=false`.
- **Reason:** 20/20 does not support the 99% claim; Statistical validity is a requirement for institutional trust.
- **Consequences:** Refusal to seal/publish an unsupported claim; Updating the manifest and tests.

### ADR-0024 — Provenance/Confidentiality Form for`Data<T>`/`Secret<T>`
- **Status:** Accepted (deep ADR-0018; `20` §5.3).
- **Decision:** Each value has two attributes (trust x confidentiality); `Data`/`Secret` persists across scripts/JSON/templates/mutations; Only a few standard sanitizers reduce confidence; Block `Data`'s access to host/URL/command/path/policy/view-consent without authorized conversion; Block exfiltration to a host other than the origin of the source no grant/`declassify`; `Secret` does not enter VM/receipt/context.
- **Reason:** Filling the gaps of Prompt injection/infusion through shunts.
- **Consequences:** Mandatory attack tests (30+ cases) and tags in VM/IR.

### ADR-0025 — at-most-once overwriting and reconciliation of `unknown` state machine
- **Status:** Accepted (deepens `18` §2.1; `20` §5.4).
- **Resolution:** Default at-most-once; Cases `planned/approved/dispatching/acked/failed_definitive/unknown`; `unknown` is only automatically retransmitted with real idempotency key + read reconciliation; No claim exactly-once; `compensate` declared only; `dry_run` No transmission.
- **Cause:** Network outage/crash after transmission is common; Blind retransmission causes financial/graphic duplication.
- **Consequences:** Interruption/restart tests; Receipt `partial`/`unknown`; Prevent multiple irreversible writes in `par`.

### ADR-0026 — deny-overrides internal policy and context-bound approval ceremony
- **Status:** Accepted (`20` §5.4).
- **Resolution:** `ev-policy` small local (JSON/TOML) with deny-overrides, default deny, and non-writable from the proxy; Approval is tied to `program_hash+cap_hash+input_hash+effects_hash+environment_digest+nonce+expiry`, single-use TTL≤120s, and is re-verified at the moment of impact; High-risk operations require re-authentication of a user's presence; Display consent in understandable language not raw JSON.
- **Cause:** Prevent TOCTOU, offer/approval fraud and approval fatigue.
- **Consequences:** Tests to change host/input/session/redirect after approval; `--yes` does not exceed.

### ADR-0027 — Evidence privacy: encrypted CAS, HMAC commits, crypto-shredding, pinned STH
- **Status:** Accepted (`20` §5.7).
- **Resolution:** AES-256-GCM encrypted blob with derived key; Personal data is bound to HMAC-SHA256 with key/salt not raw SHA-256; Deletion = crypto-shredding + `erasure_tombstone` Signed No rewriting string; STH (Merkle/Ed25519) mounts to keychain/read-only file + optional external witness; `crypto_suite="evcrypto/v1"` Expandable.
- **Reason:** Reconciling stability, privacy, and total record replacement detection.
- **Consequences:** Explicit limit: without external fixation, no total replacement is detected; Tests for deleting/replacing/rotating keys.

### ADR-0028 — Browser Bridge Priorities: Custom Evifact file or add-on user file
- **Status:** Accepted (amends part of `04`; `20` §5.5).
- **Decision:** Option A = Custom Evifact file (CDP/pipe, manual one-time entry); B = Add MV3 on the daily user's browser (`activeTab` + optional parent permissions, task status in daemon to resume SW, respect `detach`); C = BiDi; Then tool/WebMCP/OS UI. Run Chrome/Edge/Brave/MV3 compatibility spike before installation; No reliance on CDP with the default file.
- **Cause:** Recent Chrome restrictions on virtual file remote debugging, SW sleep, and DevTools intensification.
- **Consequences:** frames/shadow DOM/download/upload/WebAuthn handoff coverage; Browser matrix testing.

### ADR-0029 — Local daemon/add/IPC security
- **Status:** Accepted (`20` §5.6).
- **Resolution:** Listen only loopback or local socket/pipe with user privileges; 256-bit CSPRNG token in 0600/ACL file, constant-time, no token in URL; Check Host/Origin/Sec-Fetch-Site; ≥128-bit pairing secret via file/QR + verification code, with attempt limit and lock; Body Limits and Time Out.
- **Cause:** CSRF/DNS rebinding/local attacks/brute force association.
- **Consequences:** Attack tests for each system; Protection for the malicious local process is partial and documented.

### ADR-0030 — The registry does not implement untrusted capabilities at the control plane
- **Status:** Accepted (`20` §5.8).
- **Decision:** Worker/D1 scans static only; replay in an isolated agent (microVM/gVisor/container without secrets, network allowlist, resource limits) or community layer without replay; `local/community/replayed/organization` levels; `revoked/yanked` Instant and retain the date.
- **Reason:** Prevent unlimited cost capture/abuse/deployment of malicious capabilities.
- **Consequences:** Isolation test before opening and replayed; SBOM/SLSA/release signature; Vulnerability/revocation policy.

### ADR-0031 — Offline reducible grants and instant revocation (in the spirit of Biscuit)
- **Status:** Accepted (December 2026; `21` T10).
- **Decision:** `GrantToken` Signed Ed25519 with derivation string: each subcode ≤ cardinality in abilities/effects/expiration; Verification examines the string and `revocation_id`; The code restricts the caller and does not extend the capacity/program policy.
- **Reason:** Giving sub-agents less authority without sharing the parent key.
- **Consequences:** Expansion/extension/invalidation rejection tests; JSON+JCS shortened form first, Biscuit compatible export later.

### ADR-0032 — Signed Distribution via TUF + OCI Artifacts/ORAS + DSSE/Sigstore
- **Status:** Accepted (December 2026; `21` T11–T13).
- **Decision:** Registry metadata with TUF roles (`root/targets/snapshot/timestamp`) prevent rollback/freeze/mix-and-match; Package `.evifact` OCI Artifact (`application/vnd.evifact.capability.v1+json`) Installed by digest, not by tag; Signatures/SBOM/provenance attachments referrers; Rekor is optional for hash only.
- **Reason:** Standard, verifiable distribution with no special service and no trust in the issuer is clearer.
- **Consequences:** Testing TUF attacks; No telemetry/upload of raw evidence; The registry remains optional.

### ADR-0033 — Control Data Separation and Blocked Model Mode (CaMeL)
- **Status:** Accepted (deep ADR-0024; `21` T05).
- **Decision:** `model.suggest` is blocked: its output `Data<T>` originates `model` and does not affect the control flow and does not select a tool; Ev is the control flow; An exfiltration policy is applied to the tags of each tool call before execution; Generate the model plan in `learn` only and with a strict outline.
- **Reason:** Structural protection of Prompt Injection that does not depend on the model configuration.
- **Consequences:** Injection tests 30+ cases; Tags in IR/VM/Receipt; Explicit limit: No protection against false values ​​within an allowed path.

### ADR-0034 — Deterministic simulation testing and Rust verification chain
- **Status:** Accepted (December 2026; `21` T16–T17).
- **Decision:** `ev-sim` with virtual clock/random/disk and fault injection with reproducible seed; Kani/Miri/cargo-fuzz/cargo-mutants/proptest in CI; `#![forbid(unsafe_code)]` Except in checked isolated FFI crates.
- **Cause:** The typewriter, register, and checker are fed unreliable inputs and interrupt faults; Regular testing is not enough.
- **Consequences:** 1000 seeds x plots in CI; Any UB or harness failure stops the merge; Principle: “There is no proof without scope.”

### ADR-0035 — OS isolation documented with probe and no protection claim without enforcement
- **Status:** Accepted (December 2026; `21` T18).
- **Decision:** `ev-sandbox` Per system: Landlock+seccomp+namespaces/cgroups (Linux), AppContainer+Job Objects (Windows), Seatbelt (macOS); `probe` When initialized checks whether each violation is prevented and labels `enforced|unavailable|unverified`; Non `enforced` = capacity `degraded` without claim of impeachment.
- **Reason:** `sh`/replay The widest danger surface; Isolation must come from the core, not from a promise.
- **Consequences:** Escape tests for each system; No writing outside the course of the grant; Isolation does not eliminate kernel vulnerabilities and is documented.

### ADR-0036 — Coherence meter `pass^k` supplement to Wilson LB95
- **Status:** Accepted (completes ADR-0023; `21` T20).
- **Decision:** `verify` computes and displays `pass_k: {k, groups, value}` on the same portlet/environment next to `reliability_lb95`; `k` declared constant (default 5); “Consistency” is not claimed without `pass^k` declared; `standard` LB95≥0.95 remains.
- **Reason:** The pooled ratio hides inconsistency across trials (τ-bench).
- **Consequences:** The `pass_k` field is optional in the manifest and required when tagging consistency; Unit tests for arithmetic.

### ADR-0037 — First vertical slice and proof of value before scaling
- **Status:** Accepted (December 2026; `22` §8–§9).
- **Decision:** Do not build a new feature until a full vertical slice `init→learn→verify→seal→run` (read) has been proven on a single API/browser with a value measurement (cost/tokens/time/success) and 5 user experience. What does not serve it (OS UI, Safari, Ev Editor, WASM, full Studio, active global registry) is postponed.
- **Reason:** Projects that build a horizontal offering fail in adoption; Value is proven by the real task, not by the number of features.
- **Consequences:** A binding first segment; Gates `22` §6.3 Continuity control; Any expansion passes through `G-Value/G-Trust/G-Usability`.

### ADR-0038 — Proof-of-value gateways and mandatory scaling before 1.0
- **Status:** Accepted (deep ADR-0023/0036; `22` §6–§7).
- **Resolution:** Each announced ability/version has a measured value report: `trials/successes/reliability_lb95/pass_k/claim_level` + comparison with raw LLM agent and traditional script (tokens, $/1000 running, time, failure, write incidents, fix time). `BENCHMARKS.md` is published replayable; `G-Value` gate failure (saving <50% or no one pays) stops expansion not design; `G-Trust` failure prevents write in v1.
- **Reason:** “Strong/useful” without claim; Partners and buyers need numbers, not logos.
- **Consequences:** No 1.0 No measurement report and pilot scorecards; The financial examples in `22` §7 Stated assumptions are replaced by measurement.

### ADR-0039 — Unified Reliability Contract: SLO/Fault Budget + Failure Classification + Secure Retry + Correctness/Reconciliation
- **Status:** Accepted (December 2026; `23` §1–§3).
- **Decision:** Each component/switch has a declared SLI and SLO (initial measurement targets, not promises), and a bug budget policy according to Google SRE Workbook (4 week window; freeze component changes on override other than P0/security; postmortem if incident consumes >20% of budget; burn alerts 14.4×/1h+5m, 6×/6h+30m, 3×/1d+2h, 1×/3d+6h). Each error is printed to `ok|input|auth|rate|error|drift|blocked|unknown`; Retry read-only/idempotent according to §2.3; Circuit breaker and barriers for each target; `unknown` closes with a read reconciliation, not a second send; `liveness` no network and `readiness` checking switches; RPO=0 per ack.
- **Reason:** Reliability without SLI/SLO and a stated policy become slogans; The retry array prevents double writes.
- **Consequences:** `ev-sim` 1000 seed tests are mandatory for any write path/webhook change; `status` displays SLI/budget/`next`; No claim of SLA before 1.0.

### ADR-0040 — Standard Adapters and Published Standards Linkage Layer (ev-adapters)
- **Status:** Accepted (December 2026; `23` §4–§8).
- **Decision:** All integration via a unified adapter contract (detect/describe/health/read/write preview-commit/subscribe/reconcile/normalize_error/contract_digest). Mandatory standards by case: OpenAPI 3.1/3.2, JSON Schema 2020-12, Arazzo 1.1, AsyncAPI 3.1, CloudEvents 1.0.2, Standard Webhooks, RFC 9110/9457/9745/8594/6902/7396/8446, JSON-RPC 2.0, gRPC Health v1, MCP 2025-11-25 and 2026-07-28, A2A 1.0.x (`A2A-Version: 1.0`; `AUTH_REQUIRED` out of scope), OAuth 2.1 (draft) + RFC 9700/9728/8414/8707, SCIM 2.0. Drafts (Idempotency-Key draft-09, RateLimit draft-12, OAuth 2.1, WebMCP CG) are behind a switch/flag and are not claimed as stable standards. IR capabilities are added: `grpc`, `mcp.call`, `a2a.call`, `event.emit`, `event.consume`, `webhook.receive` and target types `grpc-origin`, `event-source`, `mcp-endpoint`, `a2a-endpoint`, and Manifest carries the optional `integration`.
- **Reason:** “Integration with all systems” is achieved with one contract, one error semantics, and testable standards, not with special adapters for each system.
- **Consequences:** Mandatory conformity tests (G1–G13); No support claimed for GraphQL/SOAP/databases in v1; WebMCP is unstable and does not enter a critical path; Signature/signature before any writing.

### ADR-0041 — “No guesswork”: version stabilization, discovery and negotiation, and schema verification
- **Status:** Accepted (December 2026; `23` §0 and §8).
- **Decision:** Evifact does not guess server/delegate support for an optional feature: `protocol_version` and `contract_digest` are installed in the contract and manifest; runtime discovery/negotiation; feature absence = `unsupported` explicit; Validation with JSON Schema before sending and after receiving; MCP instrument names/changes are marked with `definition_hash`; Drafts are tagged with status and date; The measurement separates Evifact's own failure from third-party failure; Each Evifact number for a measure is flagged by default until it is replaced by a measure.
- **Cause:** Fragile integration results from unstated assumptions and silent changes (versions/tools/drafts).
- **Consequences:** Reject unsupported major release before sending with `next`; Mandatory compatibility tests when upgrading a standard; Update documentation with each new release.

### ADR-0042 — “Model Propose and Evifact Implement and Prove”: Rigorous LLM-Native Contract
- **Status:** Accepted (December 2026; `24` §0–§5).
- **Decision:** The LLM (any model/provider including local) proposes, explains and classifies the Ev plan only; Evifact enforces the effects, checks and executes the deterministic **no LLM**. Commitments: Card capacity ≤60 tokens; incremental context (`search` ≤500, `describe` ≤1500, result `run` ≤800, error ≤150 with `fix`, raw evidence 0); JSON Schema 2020-12 before/after; Repair loop ≤2 attempts of the form then `handoff`/`learn`; `model.suggest`/`model_classify` in an explicit `uncertain` contract only with a trust threshold and fail-closed; The outputs of websites/tools `Data<T>` are not obeyed as instructions; No model name in cache/context keys.
- **Reason:** Making Evifact close to each LM reduces tokens and errors by removing determinism from the model, and prevents power leaking to the prompt.
- **Consequences:** Tests context budgets/error messages in CI; No capacity required for LLM runtime; Measure the repair success rate after ≤2 attempts within the value report.

### ADR-0043 — Single Standards Authority and Conflict Resolution (Single Source of Truth)
- **Status:** Accepted (December 2026; `24` §6).
- **Decision:** Order of authority: `12` (ADRs) ← `19` (numeric values ​​and limits) ← `23` §5 and §11 (external standards, their versions and status) ← `17` (general reference) ← rest of the documents. Any conflicts are recorded with `C-xx` and are resolved in a single source and all affected documents are modified in the same change. Rebates supported: WebMCP CG draft (not a W3C standard); OAuth 2.1 draft and RFC 9700 are stable and mandatory for remote servers; `Idempotency-Key` 24h window for internal daemon only and no assumption for external; OpenAPI 3.1 foundation and 3.2 backwards consensus flags; MCP 2025-11-25 stable basis and 2026-07-28 current revision published with dual support; A2A TaskState = 9 values.
- **Reason:** The presence of standards in multiple places with divergent descriptions creates inconsistency that confuses implementation and testing; And a single source makes automated scanning possible.
- **Consequences:** Log conflicts `C-01…C-08` in `24` §6.2; The verification script fails when old scripts are returned; Each new standard is recorded with its version, date and status (✅/🟡) in `23` §5 only.

### ADR-0044 — Value crispness test: W01–W22, Q01–Q40, and ROI gate before any power
- **Status:** Accepted (December 2026; `25` §1–§7).
- **Decision:** Before building any capability/transformer/feature fill the value equation (`R×N×(t_saved×c_h + p_err×c_err) − C_learn − C_maint − C_review − C_infra`); A capability is only built if `R≥100/month` or the cost of error justifies it; Target maintenance budget ≤2h/quarter/capacity (measured hypothesis); risk-graded consent decisions; Receipts must be consumed (export/investigation/audit); Freeze documents and features before vertical slide; Pre-announced stop criteria (<50% supply or no buyer/repeat ⇒ pivot or stop). Assumptions W01–W22 and questions Q01–Q40 are recorded in `25` and updated after each pilot.
- **Reason:** The plan is technically strong but the biggest risk is value failure (recurrence market, maintenance TCO, approvals friction, buyer ambiguity, planning bloat); Pre-gated prevents building features that no one pays for.
- **Consequences:** `G-Value` becomes a pre-expansion portal; Each experiment/pilot uses `pilot-scorecard` with a standardized baseline; Don't market unmeasured numbers; Review weak points every quarter.

### ADR-0045 — Physical integration: Proven support levels and on-the-wire mechanisms, no untested “off-the-shelf adapters”
- **Status:** Accepted (December 2026; `26` §0–§4).
- **Decision:** Every true integral has an explicit support level: `described` → `authored` → `contract_tested` → `live_read_verified` → `write_canary_verified` → `pilot_proven`, and is recorded in the `integration.support_level` manifest with `contract_digest` and `conformance_digest`. A system is not described as “supported” before `pilot_proven` for that system/protocol version/environment; And the `23` matrix §6 is a map of integration objectives, not a list of delivered adapters. Each family (HTTP/OpenAPI/Arazzo, Webhooks/CloudEvents/AsyncAPI, MCP/A2A client and server, gRPC, SCIM, OAuth, Browser Fabric, workflow/CI, CLI/fs) has an on-the-wire mechanism documented in `26` and local tests G1–G13. No out-of-the-box adapter for every SaaS, no live GraphQL/SOAP/DB in v1, no event brokers in v0.1, no cloud Webhook with no reachable address, and no exactly-once. Webhooks/Cloud services do not reach `127.0.0.1`; An intermediary/address managed by the local organization or operation is required.
- **Reason:** Mentioning the criterion is not integration; The gap between “we know the standard” and “it actually integrates with the system” produces untestable promises and a loss of trust.
- **Consequences:** New schema fields are mandatory for significance when `integration` exists (if a level is claimed, a corresponding level must be reported); Requirements Card `26` §1.1 required for each system; Degradation when drift/version changed; Review all “integrates with” statements in each release.

### ADR-0046 — Overlooked Dimensions: Cryptographic Resilience, Optional External Transparency, Modernized Supply Chain, and Agent/Compliance Threat Correlation Without Scope Amplification
- **Status:** Accepted (December 2026; `27` §0–§6).
- **Decision:** The `GAP-01…GAP-14` record is adopted at `27` as a design reference: OWASP map ASI01–ASI10 ← Controls and regression tests at `07`/`11`; Resilience `crypto_suite` with PQC under NIST IR 8547 (RSA/ECDSA/EdDSA deprecated after 2030 and deprecated after 2035) without default PQC in v1; Optional external transparency anchor (SCITT RFC 9943/9942/9995 or RFC 3161 TSA) for hash/commitment only and no PII; Supply chain update to SLSA 1.1, CycloneDX 1.7, SPDX 3.0.1, Sigstore bundle v0.3, and OpenSSF Scorecard; DPoP (RFC 9449) is optional when the server declares support; Keep SPIFFE/SPIRE, RATS RFC 9334/EAT RFC 9711, VC 2.0, and PQC implementation deferred with gates; WebAuthn L3 (August 2026 Recommendation) High-risk dependency reference; CRA Map (notification 11 September 2026, full application 11 December 2027) and AI Act after Regulation (EU) 2026/1744 (Annex III 2 December 2027, Annex I 2 August 2028) Documentary not certification; Privacy retention/classification policies, UX specification for consent/access, bare OTel, and WASI/Wasmi outside the core TCB. Denies: Default PQC, mandatory anchor/blockchain, TEE/SPIFFE in kernel, mandatory DPoP, C2PA as a conclusive proof, OTel GenAI installation, and all non-existing claims.
- **Reason:** The 2025–2026 review showed real dimensions (Proxy Threats, Quantum Transmission, External Transparency, CRA/AI Act Compliance, Privacy, Human Relevance) that were not gated; Ignoring it creates later surprises, and entering it as an immediate execution violates the value/range rules (`25`/`ADR-0037`).
- **Consequences:** Update `07`/`17`/`19`/`20`/`21`/`11` before writing the code; Test at least one crypto suite migration before claiming readiness; No PII in any external commit with documentation that crypto-shredding does not erase the external commit; Legal review is external; Do not add features before the vertical slide.

### ADR-0047 — `evifact` Repository: Identity and Licensing (Apache-2.0 + CC-BY-4.0), Bilingual README, Launch Design Preview, then M0 with Demo
- **Status:** Accepted (December 2026; `28` §0–§11).
- **Resolution:** Repository name `evifact` under `Omix01` organization or owner account (with tag/domain checked before launch; `valymirauta/Evifact` is in a different domain); English description: “Local-first capability compiler + evidence ledger: turn real interactions into sealed, verifiable, reusable tools.”; Apache-2.0 code, machine specifications, templates, narrative documentation CC-BY-4.0, separate `TRADEMARK.md`, contributions to DCO no CLA; `README.md` Basic English + `README.ar.md` Arabic; Community, governance, security and automation files (CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, GOVERNANCE, SUPPORT, AGENTS, CODEOWNERS, ISSUE_TEMPLATE, workflows for docs-verify/license-check/scorecard); Publish a public Design Preview (`v0.0.1-design-preview`) and then push the real launch at M0 with `v0.1.0` and a real Demo; Any unmeasured or counterfeit badge/number/output (marked `Target UX (planned for M0)`) is prohibited; Move `verify-docs.mjs` to the repository and run it in CI; Protection `main`/tags `v*` and special security disclosure.
- **Reason:** The project has a deep plan but no repository/identity/license/attractive offer; Choosing Apache-2.0 + CC-BY-4.0 + DCO reduces adoption and contribution friction, bilingual README serves global reach and Arabic audience, and honesty in status prevents loss of trust before M0.
- **Consequences:** Create community files, licenses and visual identity before launch; External legal/mark check; No declaration “runs” before M0; Review `README` with each teacher; Attraction is measured by the user's first success, not by stars alone.

### ADR-0048 — Repository configuration, bots, and templates: tiered rulesets, minimal permissions, SHA pinning, admin bots, and templates that enforce executable information
- **Status:** Accepted (December 2026; `29` §0–§6; ready package `templates/github/`).
- **Decision:** `29` §1 settings are supported: only squash merge and linear date; Ruleset on `main` (prevent deletion/force-push, mandatory PR, **0 approvals in Design Preview for one moderator then 1 when there is a second moderator**, checks `docs-verify`/`dco`/`pr-title` then `ci-gate`, resolve conversations, empty bypass) and Ruleset on `v*` tags; `GITHUB_TOKEN` By default read and approve external workflows and allowed Actions list pinned to commit SHA; Activate private advisors, Dependabot alerts/updates, secret scanning/push protection, then CodeQL and dependency review at the code. Bots with classes: now `docs-verify` (our script), DCO check with bash, semantic PR title, `actions/labeler`, OpenSSF Scorecard, `first-interaction` optional, Dependabot; When code `release-please`, CodeQL, `cargo-deny`/`cargo-audit`, `markdownlint`, `lychee`/`zizmor` periodically, auto-merge for **patch/minor updates only** after a green CI; Deferred Stale (on `needs-info` only), Renovate (instead of Dependabot not with), Allstar, backport, coverage, Harden-Runner. Denied: starbots/default LLM, PAT/write to `main`, `pull_request_target` with checkout for PR code, auto-merge for humans or major deps, auto shutdown AI. Templates from `templates/github/`: PR template (What/Why/Type/Scope/Verification/Risk/Checklist), five Issue Forms (bug/feature/design_rfc/integration/docs ≤7 core required fields; feature related to value gate, L0–L5 integration), `config.yml`, Labels/Milestones/Projects/Discussions, and Conventional agreements Commits/DCO. `29` §5.2 indicators are measured and any bot that increases noise is extinguished.
- **Reason:** The warehouse needs protection, consistency, and automation that reduces friction without overwhelming the supervisor/contributor; Forcing a single approval with a single supervisor stalls work, deferring heavy tooling (wide Stale/LLM/auto-merge) prevents early errors, and templates that ask for the core of the problem make the first response useful.
- **Consequences:** Settings are applied manually from `29` and tested by opening a trial PR/push/Issue (Rulesets/Security are not all stored in the repository); Replace placeholders `Omix01/evifact` and `@Omix01`; All Actions are installed with SHA before activation. Quarterly review of powers/bots; Repository creation and CI not yet implemented (plan and templates).

### ADR-0049 — Standards and verification for free PRs, issues, and bots: check matrix, two local auditors, visible references, and gap registry
- **Status:** Accepted (December 2026; `30` §0–§6; package `templates/github/` with `scripts/validate-github-kit.mjs` and `scripts/verify-docs.mjs`).
- **Decision:** `30` matrix is adopted §1: Conventional Commits for PR title (because squash title is date message), DCO via bash on every commit, PR template with mandatory sections, Issue Forms YAML checked locally, Labels consistent with `labeler`, workflows with minimal permissions and no `pull_request_target` with checkout, `docs-verify` running `verify-docs.mjs` `validate-github-kit.mjs` and `typos`/`lychee` are optional (non-disruptive weekly lychee). No external service is added to the critical integration gateway; Native GitHub takes precedence over stateless Actions pinned with SHA. Free bots according to `30` §2: Now native GitHub (Actions on public runners, Security, Dependabot) + DCO + pr-title + labeler + Scorecard + `first-interaction` optional + `typos`/`lychee` optional; At CodeQL/dependency review/cargo-deny/audit/release-please; Later with pre-commit.ci portal, Renovate (instead of Dependabot), Codecov, SonarQube Cloud OSS, Harden-Runner Community, Allstar Self; CodeRabbit/LLM Review Cloud and hype bots are rejected by default. Visible references are added inside templates, gaps GAP-30-01…GAP-30-15 are recorded and processed before release (SHA installation, placeholders, community files, DCO in squash, actionlint/zizmor, trace measurement).
- **Reason:** “Free forever with no hassles” is not a verifiable promise; Security, privacy, minimal permissions, and deterministic checks are what make the repository reliable and maintainable, and references within templates reduce contributor questions.
- **Consequences:** Each Action is pinned to the SHA before activation; `docs-verify.yml` `scripts/verify-docs.mjs` and `scripts/validate-github-kit.mjs` need to be present in the warehouse; CI is not declared successful before it is actually run; Freebies terms and conditions are reviewed quarterly; “Free” here is a condition documented on December 2026, not an eternal guarantee.

### ADR-0050 — Free plan hardening: Documentation GitHub Pages, auto-generation of `docs/`, missing community files, and CI git skip before code
- **Status:** Accepted (December 2026; `31` §0–§7; package `templates/github/`).
- **Decision:** The repository remains **public on GitHub Free** with only GitHub-hosted standard runners, no external service in the critical integration git, and no paid feature required; Added a free documentation page on **GitHub Pages** Build with `scripts/build-pages.mjs` (zero dependencies: HTML/CSS/search/`llms.txt` from `README.md` + all `docs/*.md` automatically) and deploy with `workflows/pages.yml` (separate `contents: read` build from `pages: write` + `id-token: write` `github-pages` environment, with `include-hidden-files: true`, check setting Source=GitHub Actions). Official GitHub Actions are updated to `actions/checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, and `deploy-pages@v5` (with SHA installation still mandatory); `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `TRADEMARK.md`, `.gitignore`, and `workflows/ci.yml` templates are added (Rust/Node gateway gracefully bypasses until there is `Cargo.toml`/`package.json`). Vulnerabilities W31-01…W31-20 and priorities P0 are logged before release (repository creation, LICENSE/README.ar/ROADMAP, SHA installation, placeholders, Social Preview, Milestones/Projects/Discussions/Issues stubs, Pages activation) and what remains deferred/denied.
- **Cause:** The package had no location/find/auto-generation, Node 20 actions would fail, no community files, `.gitignore` or CI gate; Using Pages' free (≤1 GB, ~100 GB/month lean, 10-minute deployment, no build limit with custom workflow) adds significant value with no cost or external services.
- **Consequences:** Manual Pages setup once (`Settings → Pages → Source = GitHub Actions`); Not a legal “free forever” guarantee, but a design without the need for a fee and periodic review of limits; The generator is simplified (not full CommonMark) and the site is stable with no API docs until M0; No actual repository/site has been created yet and workflows on GitHub are not running.

## 2. Glossary

| Term | Meaning |
|---|---|
| **Capability** | Combined implementation capacity (IR + auditors + manifest + evidence) |
| **Evidence** | Immutable semantic observation record with verifiable identifier |
| **EvidenceID** | `evd_` + legal hash of (target ID + observation type + data hash + product type) |
| **Ledger** | Hashed and signed evidence ledger |
| **Trajectory** | The raw track recorded for the mission |
| **IR** | Classified intermediate power representation (typed task graph) |
| **Manifest** | Signed Statement of Guarantees, Impacts and Limitations |
| **Receipt** | Signed operating receipt |
| **Pack** | Archive `.evifact` Verifiable/publishable |
| **Grant** | Granting a limited scope/duration power |
| **Effect** | Declared effect (network/session/write/file/execute/UI) |
| **Bridge/Adapter** | Access adapter (CDP, Add, BiDi, MCP/CLI, WebMCP, HTTP…) |
| **Context Compiler** | Library to Cards/Search/Code Mode conversion layer with minimal context |
| **Clean replay** | Replay without session/profile to verify independence |
| **Witnessed determinism** | Percentage of behavior accurately reproduced across replays |
| **Fail-closed** | Assumption when in doubt = block/reject |
| **WAL** | SQLite Write-Ahead Logging |
| **JCS** | JSON Canonicalization Scheme (RFC 8785) |
| **MCP** | Model Context Protocol |
| **WebMCP** | A proposed W3C interface for providing web tools for agents |
| **BiDi** | WebDriver BiDirectional protocol |
| **Handoff** | Hand over control to user when CAPTCHA/2FA/payment/decision |
| **Studio** | Optional separate UI based on daemon |
| **Ev** | Evifact Ability Language (`.ev`): Holistic, Ranked Effects, Ability-Based, Contracted (`14`) |
| **AST / Program v1** | A legal JSON representation of an Ev program (`evifact.program/v1`) parsed with JCS |
| **Bytecode `evc/v1`** | Small VM instructions running sans LLM/Node with fuel and memory/time limits |
| **Proof Obligation** | Obligation arising from a contract: `proved` / `runtime` / `replay_tested` / `open` |
| **TCB** | Trust rule: components we explicitly trust (`16` §7) |
| **Fuel** | VM pedometer ensures completion and rejects overtaking (`E5003`) |
| **Object-capability** | No surrounding authority; Capabilities are passed as runtime values only |
| **`Secret<T>`** | Secret type Not printed/serialized/embedded None `declassify` Checked |
| **`Data<T>`** | Untrusted content (page/widget/module) does not reach command/policy/URL with no explicit conversion |
| **`do`** | Converting natural language intent into an Ev plan with inspection and presentation before execution (`15` §5) |
| **Alias / Recipe** | Local shortcut for call/script/intent; It does not add any validity |
| **Resource profile** | `auto|minimal|standard|full` To adjust resources (`16` §5) |

## 3. Open-ended questions that require a decision from the owner/team

1. **End License:** Apache-2.0 or MIT? (Affects acceptance of institutions/contributions.)
2. **Domain/Package Name:** Do we reserve `evifact.dev`/`@evifact/*`? We check the tag before launching.
3. **Studio Language/Framework:** Tauri (lightweight), Electron (widest compatibility), or native web only? (Recommendation: Tauri or local web first.)
4. **Default approvals policy:** Per write-up or grant/temporary cap? (Recommendation: Default confirmation in interactive mode + grant with optional cap.)
5. **Local Storage Limits:** Default retention policy for evidence/logs (suggestion: 30 days for unused objects + adjustable rotation).
6. **Browser support in 1.0:** Is Firefox/BiDi a requirement or feature of 0.9? (Recommendation: 0.9.)
7. **Default model when help is activated:** No default (no provider) with easy setup?
8. **Future business model:** Free/open + institutional/private registry support? (Does not affect kernel v1.)
9. **Name of the skill/tag tool:** `evifact` / `@evifact/skill`.
10. **Shall we add `pi`/Swift/Go runtimes?** later via WASM/switches; No now.

## 4. Thoughtful name alternatives (if the owner desires pure Arabic)

| Name | Meaning | Reason not to choose it now |
|---|---|---|
| **Bayyina / Evidence** | Clear evidence / proof | Close to legal “evidence”; Possibilities of use; The English name is clearer for international publishing |
| **Tawatur / Frequency** | Retransmission/multiple emphasis | Semantically beautiful (multiple retransmissions) but more difficult to pronounce and market |
| **Musnad / Musnad** | A collection with complete chains of narrations | No clear programming results, but it has a religious/specialist character |
| **Sijil / Register** | Register | Used on other platforms |
| **Baraheen / Proofs** | Baraheen | It may be pronounced/written in multiple ways; There is no clear Arab preference globally |
| **Evifact** | Evidence + Artifact | No published test results; The essence is expressed in a universal programming language |

## 5. Sources of decision in this plan

- `00` Summary; `01` References and analysis; `02` producer; `03` Architecture; `04` browser; `05` formulas; `06` Intelligence; `07` Security; `08` interfaces; `09` registry; `10` plan; `11` Quality.
- December 2026 update: `13` Search and link; `14` Ev language; `15` Flexible commands; `16` Light operation and verification; And the decisions `ADR-0015…0022` above.
- Added December 2026 (2): `17` Register of global standards and technologies; `18` Intelligent integration and synthesis of conditions; `19` Default values ​​and limits; All of them are binding implementation references for the above ADR.
- Addendum December 2026 (3): `20` Comparative study, G01–G20 gaps, their solutions, and open questions; And decisions `ADR-0023…ADR-0030`.
- Added December 2026 (4): `21` Technologies and ideas from real projects (T01–T21) with application and acceptance tests; And decisions `ADR-0031…ADR-0036`.
- Addendum December 2026 (5): `22` Use in real projects, value and barriers R01–R22, proof plan and value model; And decisions `ADR-0037/ADR-0038`.
- Added December 2026 (6): `23` Reliability, end-to-end integration and fine-grained standards (SLO/error budget, OpenAPI/Arazzo/AsyncAPI/CloudEvents/Standard Webhooks/MCP/A2A/gRPC/SCIM adapters); And decisions `ADR-0039…ADR-0041`.
- Addition of December 2026 (7): `24` the global layer close to the LLM, unifying quality standards and eliminating conflicts (C-01…C-08); And decisions `ADR-0042/ADR-0043`.
- Added December 2026 (8): `25` Value stress, weak points W01–W22, intensive questions Q01–Q40, and answers to the best projects; And the decision is `ADR-0044`.
- Addendum December 2026 (9): `26` Physical integration, L0–L5 support levels and on-the-wire mechanism for each system family and what is not claimed; And the decision is `ADR-0045`.
- Addendum December 2026 (10): `27` Overlooked Dimensions and Emerging Technologies GAP-01…GAP-14, Now/Later/Rejected and Risks of Addenda; And the decision is `ADR-0046`.
- Added December 2026 (11): `28` GitHub repository schema, identity, licenses, bilingual README, hook, release, and security settings; And the decision is `ADR-0047`.
- Added December 2026 (12): `29` Configure repository, bots, templates, settings and prepackage `templates/github/`; And the decision is `ADR-0048`.
- Added December 2026 (13): `30` Standards and Verification for PRs, Issues, Free Bots, Template References, GAP-30 Gap Registry, and Validators `templates/github/scripts/`; And the decision is `ADR-0049`.
- Added December 2026 (14): `31` Free plan hardening, W31 vulnerabilities, GitHub Free policy, GitHub Pages, auto-generation, missing community files, must-have priorities; And the decision is `ADR-0050`.
- External references and links: References section at `01`.
- Local files: `C:\Users\Node\Desktop\api anything\api-anything\docs\research\browser-extensions.md` and bridge code in `feat/browse-extension-bridge` branch (read-only).
