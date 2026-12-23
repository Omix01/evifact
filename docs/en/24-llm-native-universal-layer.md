# 24 — Near-World AI Layer: How Evifact works with any LM in any domain, standardizing quality without conflict

> **Purpose:** Define the complete contract that makes **any language model (i.e. LM: large/small/on-premises/cloud)** work with Evifact as best as possible in any domain and on any system — with high intelligence and minimal errors — and unify all standards and values ​​into **one, conflict-free source of truth**.
> **Status:** December 2026; No code plan. Every internal number here is a **design target for measurement** 🔵 (sourced `16`/`19`) and every external standard **with its version and status** (sourced `23` §11); No actual measurements yet.
> **Relationship:** Builds on `13`–`23`, and enables `ADR-0042` (Model Proposes and Evifact Executes) and `ADR-0043` (Single Standards Authority and Conflict Removal) into `12`.
> **Fairness Claim:** Evifact **does not guarantee absolute zero errors** nor does it make the model “infallible” in open-ended tasks; It **takes determinism out of the model**, limits error to stated, measurable and reversible limits, and makes reuse non-LLM.

## 0. The highest principle: “Model proposes, Evifact disposes.”

```text
LM (Any Model) Evifact World/Systems
─────────────               ─────────                             ─────────────
Understands intent ──────► Search + Context Compiler ◄── Ability cards
Suggests Ev plan ──────► Static check: types/effects/contracts/limits ──► Early rejection + fix ≤150 tokens
Requires writing ──────► preview + policy + linked consent ──► Converters/Browser/OS
(No Authority) ──────► VM/Bytecode Deterministic No LLM ──► Network/CLI/Events/gRPC
See short result ◄────── verification + receipt + evidence + trace_id ◄── response/trace
(Optional) ◄────── re-learn when drift only ◄── watch/drift
```

**Fixed roles:**
- **LM:** Understanding intention, discovering ability, writing an Ev program, formulating a limited explanation/classification. **He has no enforcement authority and does not touch secrets.**
- **Evifact:** Enforces traces, verifies, signs, preserves evidence, detects anomalies, executes determinism **without any LLM call**.
- **Human:** Grants grants, approves sensitive writings, and receives `handoff` when needed.
- **Third Party/Site:** Always treated as untrusted data (`Data<T>`), not commands.

## 1. LLM-Native Contract: What Evifact looks like from the mind of the model

### 1.1 Context Budget (Progressive Disclosure)

| Layer | What the model sees | Boundary (from `16`/`19`) |
|---|---|---|
| L0 Ability Card | Name, `when_to_use`, Relics, Short In/Out, `claim_level` | ≤60 tokens |
| L1 Search | Best results + brief reason for suitability | `search` ≤500 tokens |
| L2 | Contract Description/Traces/Examples/Limitations/Common Mistakes | `describe` ≤1500 tokens |
| L3 Run | Compressed final result + `next` | `run` Result ≤800 tokens |
| Raw Evidence | **Never submit the form**; Denoted by ID/hash | 0 token |
| Error | `{code, message, fix?, next}` | ≤150 tokens |

- **No model name in iCash key** (Ability/Card/Context): Results are consistent across models.
- **Progressive Disclosure**: The form requests details only when needed; Do not inject dozens of schemes initially.

### 1.2 One surface for all models and doors

- **MCP v2:** Seven Tools (`evifact_status/search/describe/run/learn/verify/evidence`) — same engine behind CLI/HTTP/SDK/A2A; There is no door beyond politics.
- **`evifact_run`:** Ev program accepts text/AST or `capability + input`; The model chooses what suits him: writing a short program or a capacity appeal.
- **Ev a language any LM will understand:** Familiar little syntax (Python/TS/Rust-like), constant values, no `while`/self-calling/`eval`/threads/inheritance; Errors carrying `fix` are written by the compiler, not the model.
- **Contracts are part of the signature:** `when`/`requires`/`ensures`/`approve`/`limits` in the program; The model cannot “drop” a condition.
- **Model neutral:** No provider/volume differentiation; A small local model is sufficient for classification/routing; A large model that helps in learning and composing; One implementation.

### 1.3 Structured outputs and proposal limits

| Item | Rule |
|---|---|
| Input/Output | JSON Schema 2020-12 Mandatory Before and After; Reject the “near” form |
| The position of the LLM | `model.suggest`/`model_classify` in a `uncertain` contract is explicit only, with restricted outputs, trust threshold, fail-closed, and recorded with tokens; **Zero LLM in deterministic path** |
| repair loop | ≤2 repair attempts for the model per intent; Then `handoff`/`learn`; **No write-back** due to failure to interpret |
| Command injection | Pages/API/Tools/Documents output = data; They are not obeyed as instructions; A context separated from system instructions and there are no secrets in the prompt |
| Leaking | Redacting secrets before any context/record; `Secret<T>` does not appear in `argv`/context/output |

### 1.4 Errors as repair instructions

- Each error is labeled (`ok|input|auth|rate|error|drift|blocked|unknown` — `23` §2.2) and displayed to the model in a standardized short form of ≤150 tokens bearing `code`, `fix`, and `next`.
- Static errors (type/impact/contract/budget) are converted to **specific modification proposal** (example: add `net` target or change `limit`) No general message.
- `drift` = **No blind retry**: `relearn`/`handoff` signal with abbreviated diff.

## 2. Universal Loop for any LM in any task (Universal Loop)

| Step | Who does it | Output/Guarantee |
|---|---|---|
| 1. Discover | LM + Context Compiler | Cards ≤60 tokens + Best Ability/Build |
| 2. Written by | LM | A short Ev program or capability call with a JSON Schema |
| 3. Examination | Evifact (translator) | Types/Effects/Contracts/Limits; Reject or `fix` ≤150 tokens |
| 4. Preview/Approval | Evifact + Human | If written: `preview`/Diff + Policy + Contextual Approval (TTL ≤120s) |
| 5. | VM implementation + adapters/browser/OS | imperative; fuel/memory/time; idempotency and at-most-once |
| 6. Verify | Verifiers | `postconditions` + Planner + Verifiers |
| 7. Receipt/Evidence | Record | Signed Receipt + Immutable Evidence + `trace_id` |
| 8. Monitor/Learn | `watch` + Optional LM | Drift detection → Repair/Relearn with approval; No silent adjustment of sealed capacity |

### 2.1 The three styles

| Style | The role of the LLM | What it does |
|---|---|---|
| **Learn** | Helps with understanding/generation | `init → learn` Collects evidence from session/API |
| **Run** | **Zero** | `verify → seal → run` Deterministic Fast Cheap No Tokens |
| **Heal/Watch** | Optional for diagnosis/reassembly | Deviation detection, repair suggestion, approval, new signed version |

## 3. Any LM in any field: Uses matrix

| Domain | Example Ability | Role of LM | Evifact Guarantee | Limit/Barrier |
|---|---|---|---|---|
| **Software/DevOps** | `deploy_status`, `open_pr_check`, `ci_failure_triage` | selects capability and understands error | deterministic operation No LLM + receipt + post-deployment verification | Does not execute commands outside of an allow list; Do not push code without approval |
| **Data/Reports** | `sales_report_v2`, `export_invoices` | Understands report and selects fields | Deterministic extraction + schema verification + deviation | Does not exceed rate/condition limits |
| **Finance/Backoffice** | `reconcile_invoices`, `update_vendor` | Explains exceptions | at-most-once + reconciliation + audit receipt | No high-risk financial writing without a human |
| **E-commerce** | `sync_failed_orders`, `update_product_price` | Understanding the reason for failure | Preview + approval + idempotency | No unauthorized push/withdrawal |
| **Research/Knowledge** | `collect_public_sources` | Generate query and summarize results | Attributed evidence + check outputs | Do not exceed CAPTCHA/conditions |
| **Offices/Documents** | `fill_tax_template`, `merge_pdfs` | Understanding the structure | Check plan/contracts + receipt | No validity on files out of scope |
| **Customer Support/CRM** | `create_ticket`, `sync_contact` | Rating & Routing | Approval/Limits + Recurrence Prevention | No High Risk Automatic Recovery Decision |
| **Health** | `export_report_status`, `sync_roster` | Aid to understand/navigate | Scrutable evidence + data reduction | Neither a diagnosis nor a clinical alternative; Compliance with the organization |
| **Legal/Compliance** | `collect_contract_clauses`, `track_deadlines` | Summarize/Classify | Attributed Evidence + Change Log | Not a legal opinion; User responsibility |
| **Education** | `export_grades`, `schedule_class` | Guidance/coordination | Verification + approval | Absolutely no control over students’ assessment |
| **Industry/IoT** | `read_sensor_status` (Read only by default) | Status explanation | Restricted reading + drift alert | No industrial control commands No channel/authorized approval |
| **Public Sector** | `submit_form_status`, `sync_employees` | Understanding requirements | Receipt + availability of audit | Respects the identity/authorities of the organization |
| **Communication/Support** | `sync_ont_status`, `service_roster` | Diagnostic Assistant | Verification + Receipt | No change in critical network without approval |
| **Personal/Browser Automation** | `bridge_invoice`, `collect_prices` | Understands the page and helps with learning | Custom browser/CDP/BiDi + handoff | Respects and anonymizes CAPTCHA/2FA |

> **Meaning:** The field changes **politics and borders** not the engine; The same cycle (§2) and the same routers operate in all classes. Classes It's not a claim that Evifact "understands" all knowledge domains — it implements reliable procedures within them.

## 4. “Anywhere”: light and spacious

- **Hardware limited:** `minimal` mode (no daemon/no browser if not required); Resource targets in `16` (binary ≤8MiB, `check` ≤50ms, RSS CLI ≤6MiB…) are measured in CI.
- **Operating systems:** Windows/macOS/Linux with a single Rust kernel; OS isolation as available (Landlock/seccomp/AppContainer/Seatbelt — declare `enforced|unavailable|unverified` and not claim on unsupported ones).
- **Offline:** Reading/converting/files work locally; The network has a declared effect; Registry is optional.
- **Model:** Any local provider or model via ONNX/llama.cpp if `uncertain` is used; There is no dependency on the model in deterministic implementation.
- **Interface:** MCP/CLI/HTTP/A2A/SDK/Webhook/Browser Add-on — same capability, same delivery.
- **Systems:** HTTP/OpenAPI/Arazzo/AsyncAPI/CloudEvents/Standard Webhooks/gRPC/SCIM/MCP/A2A/Browser (`23` §4–§6).

## 5. “Faultless” architecture: multi-layered defense (Defense in Depth)

| # | | layer handles | what remains in the hands of the third party/reality |
|---|---|---|---|
| 1 | Learn Once/Deterministic Play | Model Hallucination in Iteration | New Open Mission |
| 2 | Static check (types/effects/contracts) | Wrong program/excessive validity | Invisible contract change |
| 3 | JSON Schema verification before/after | “Nearby” form/missing fields | Server violates contract |
| 4 | Runtime (fuel/memory/time/zero threads) | Resource drain/abnormal behavior | Physical device limits |
| 5 | Isolating traces (sandbox/prefixes) | Validity escalation/target bypass | OS isolation `unavailable` ⇒ Deprecated capability |
| 6 | preview + context-bound consent | Wrong typing/TOCTOU | Wrong human consent |
| 7 | at-most-once + idempotency + reconciliation | Duplicate writing/interruption | Third party key not supported |
| 8 | Receipt + evidence + signature + STH | Loss/damage/denial | User device hacked |
| 9 | `watch` + drift + relearning | Site/API change | Fundamental change requires a human |
| 10 | Honest measurement (Wilson LB95 + `pass^k` + clean replay) | Unsubstantiated reliability claim | Small samples/variable environments |
| 11 | SLO/error budget/burn (`23` §1) | Silent degradation | External provider failure (calculated separately) |

- **The remaining error is reported** in the manifest (`limits`/`unsupported`/`reliability_lb95`/`claim_level`) and in the results `drift`/`handoff`.
- **Acceptance rule:** No seal/publishing unless successful verification and gate `G-Trust`; Unreliable capacity remains `smoke`/unsealed for writing.
- **No “exactly-once” and zero global error**; The goal: **One order of magnitude fewer errors + the ability to detect, repair, and undo**.

## 6. Unifying international quality standards and eliminating conflicts (Single Source of Truth)

### 6.1 Authority of sources (in case of any conflict)

| Topic | Exclusive source | Al-Qaeda |
|---|---|---|
| Architectural Decisions and Rules | `12` (ADRs) | Highest authority; Any conflict will be resolved by a new decision |
| Numeric values/limits/ratios | `19` | A virtual number is not mentioned in another document without reference to it |
| External standards, their versions and status (✅/🟡) | `23` §5 + `17` | `23` governs fine details; `17` General references; Support | is not guessed
| Decision states (`decide()` and I1–I12) | `18` | are only consumed and not processed specifically in each document |
| Commands and surfaces | `15` + `08` §10 | One interface terminates for the same engine |
| Error/verification behavior | `23` §2 + `16` | One classification, one boundary |
| Statistics and Claims | `20` + `22` + `19` | Wilson LB95 + `pass^k` + claim_level; No claim without environment/sample |
| Ev language | `14` + EBNF | The rules and scheme are the arbiter |

### 6.2 Conflict Register — implemented in documentation

| Symbol | Previous conflict | Unified resolution (Canonical) | Amended files |
|---|---|---|---|
| **C-01** | `01`/`17` names WebMCP “W3C” on December 22; `23` Mentions it as Draft CG 16 December | **W3C Web ML CG Draft (revision December 2026; 16 December), not a W3C standard; Experimental only** Behind `adapters.webmcp=experimental` with runtime probe; The name “W3C” is always preceded by “CG Group” | `01`, `17`, `23` |
| **C-02** | `17` OAuth 2.1 defers to “M4+ and does not enter the kernel”; `23` Forces it for MCP authentication | **RFC 9700 (BCP 240) is stable and required for any remote server**; OAuth 2.1 draft used for MCP/registry adapters when enabled (M2/M4+); Do not enter the local kernel | `17`, `23` |
| **C-03** | `17` says “default 24h where original supports”; `23` says “duration is documented by server” | **for internal daemon: 24h window of our contract**; **For external servers: There is no assumption of enforcement/respect unless documented** | `17`, `08`, `23` |
| **C-04** | `10` “Full OpenAPI 3.1” plans; `23` Mentions 3.1/3.2 | **3.1 Import Basis**; **3.2 Behind a compatibility flag** (query/streaming `itemSchema`/tags) after matching test | `10`, `17` |
| **C-05** | `23` MCP marks 2026-07-28 as «🟡/✅»; `13`/`17` They call it the current revision | **2025-11-25 ✅ stable basis**, **2026-07-28 ✅ current published revision**; Double support; **OAuth 2.1 itself is still a draft 🟡** | `23` |
| **C-06** | `23` Refers to “§14” for the sources, which are §11 | Correct the referral to **§11** | `23` |
| **C-07** | WebMCP Changed (`navigator.modelContext` Removed from Chrome 152, `document.modelContext`, `window.toolManager`) | **No interface surface is guessed at build time**; runtime probe + experimental science; No Critical Path | `23` (Installed) |
| **C-08** | A2A state count may be confused (8 vs. 9) | **TaskState = 9 values** (`UNSPECIFIED` + 8); `A2A-Version: 1.0`; `AUTH_REQUIRED` Out of range | `23` (fixed) |

- **Rule:** Any new conflict recorded in this table with the symbol `C-xx`, is resolved in one source, and then all affected documents are modified in the same change; The verification script fails if it returns old text.

### 6.3 International quality standards for the project (Quality Policy)

| Standard | Reference | Mandatory application in Evifact |
|---|---|---|
| **Requirements Language** | RFC 2119 + RFC 8174 (`MUST/SHOULD/MAY`) | Every binding requirement in the specification uses these words; No ambiguity |
| **Correctness (Correctness)** | JSON Schema 2020-12 + Ev contracts + L0–L4 | Check before/after; `when/requires/ensures` contracts; No claim of formal proof |
| **Reliability** | Google SRE Workbook (SLO/Error Budget) + Wilson LB95 + `pass^k` | SLO/Burn/Freeze (`23` §1); Numbers None `environment_digest`/`trials` Rejected |
| **Security & Privacy** | OWASP LLM Top 10, CaMeL, taint/`Secret<T>`, data encryption/shredding | deny-by-default, bound consent, sandbox, CAS encryption, crypto-shredding (`07`/`19`) |
| **Compatibility** | SemVer 2.0 + 2-version window + RFC 9745/8594 | Documented deprecation, alternative, and date; Reject an unsupported major version before submitting |
| **Observability** | W3C Trace Context + OpenTelemetry (optional) + | `trace_id` receipts in receipt; OTLP export is closed by default; No raw evidence/secrets |
| **Usability of LLM** | Agent Skills style + Budgets `16` | Cards ≤60, Errors ≤150 with `fix`, Incremental Context, Zero LLM in Play |
| **Compliance and Audit** | NIST AI RMF + NIST AI 600-1 + ISO/IEC 42001:2023 (References, Not Certification) | Receipts/Records/Manifest Audit material; No claim of full compliance |
| **Admission Gates** | `20` G01–G20 + `21` T01–T21 + `22` G-Value/G-Trust/G-Usability/G-Perf/G-Legal + `23` G1–G13 | No Issue/Seal bypasses gates; `G-Value` Without measurement stops expansion |
| **Continuous verification** | CI + `ev-sim` + property/fuzz/Miri/Kani + cargo-mutants (`21` T16–T17) | Each variant goes through simulation tests and fault injection; No >20% decline in performance |

### 6.4 Conflict prevention rules

1. **One number in one place**: Defaults to `19` only; The explanation is referred and not repeated.
2. **One version in one place**: External standards in `23` §5 (with `17` for general reference); No standard is complete without its status and history.
3. **Single Resolution**: Rule change = new ADR in `12` mentions the affected ADR.
4. **“No guessing”**: draft/change feature = 🟡 + flag/converted; No critical path.
5. **Automatic check**: `verify_evifact_plan.js` checks the index, the integrity of key numbers, the presence of terms, and the non-recurrence of old texts (`C-01…C-08`).

## 7. “An unrepeatable combination”: Moat of differentiation, honestly

We're not claiming that a competitor can't copy any **single feature**; The trench is **accumulated composition** and high imitation strength:

| Layer | Why is it difficult to imitate alone | Overlay that cannot be bought ready-made |
|---|---|---|
| Ev language + imperative compiler/VM | A small language with contracts, implications, and resource limits | Every path passes the same checks and implications |
| Immutable evidence/receipt record | Legal evidence identity + hash string + signed receipts | Every ability is interpretable and auditable |
| Measured reliability (Wilson/`pass^k`/SLO) | Statistical validity + environment/sample + error budget | Comparable claims |
| Standards adapter layer | OpenAPI/Arazzo/AsyncAPI/CloudEvents/Webhooks/gRPC/SCIM/MCP/A2A | Integration with live systems without system-specific code |
| Browser Fabric | Custom profile + MV3 add-on + BiDi + OS UI with secure handoff | Access to systems without API or with add-ons |
| Built-in security (attenuable grants, taint, sandbox, consent) | Security Acceptance requirement No suffix added | Secure auditable writing |
| Trusted distribution (TUF/OCI/Sigstore/DSSE) | Deploy/pull verifiable signed capabilities | Auditable trust across organizations |
| LLM-native protocols | Cards/bugs/context with strict budgets | Any LM runs smoothly without special training |
| Registry + Measurement/Pilot Data | Verifiable Data Network + Proven Capabilities | Quality and value improve with use |
| Governance and audit (receipts + policy + compliance) | Technical link to audit requirements | Selling to organizations without empty compliance promises |

- **Complex Relay:** Every sealed capability enriches the record, every receipt strengthens trust, every adapter expands the systems supported, and every measurement replaces assumptions. This **compounding** is not copied to a single file.
- **Limit:** Differentiation is proven by the market and the pilot (`22`); We do not declare “the impossibility of competition,” but rather **high imitation difficulty + network learning speed**.

## 8. Construction Priorities (Reconciled to ADR-0037)

| Phase | What is being built | Internal standard |
|---|---|---|
| **M0** | Ev + IR + VM Deterministic + Evidence/Receipt Log + CLI + 1 HTTP Read Capability | Full Vertical Slice `init→learn→verify→seal→run` |
| **M1** | HTTP/OpenAPI Adapter 3.1/3.2 + RFC 9457 + webhooks/CloudEvents + Retry/Break/Reconciliation + Health/Readiness + Initial SLO | G1–G4, G8–G11, G13 |
| **M2** | MCP Server (2025-11-25/2026-07-28) + A2A 1.0.x + Browser Fabric (CDP/Add/BiDi) | G5–G6; Cards/errors with budgets `16` |
| **M3** | gRPC + AsyncAPI + SCIM 2.0 + Deprecation/Sunset + Optional OTel + Arazzo 1.1 | G7, G12; Enterprise Integration |
| **M4** | WebMCP Demo + SLO/Review Export + TUF/OCI Registry + Studio | G-Value/G-Trust before any expansion |

## 9. Explicit boundaries

- **Absolutely zero errors** and no “faultless intelligence” in open tasks; Evifact only guarantees what is stamped/verified/measured, and declares the rest.
- **No independence from the quality of ability/evidence**: A poorly learned ability remains `smoke` and is not used for writing.
- **No bypassing CAPTCHA/2FA/conditions/limits** No isolation breaking is not supported on OS.

- **No NIST/ISO Certifications**; Evifact produces audit and accreditation evidence for an organization.
- **Draft standards** (OAuth 2.1, Idempotency-Key, RateLimit, WebMCP) are subject to change and are not guaranteed.
- **Performance/Token/SLO Numbers** Defaults are measured; No commercial promise before the pilot (`22`).

## 10. Sources

- Internal: `12` (ADRs), `13` (MCP 2026), `14` (Ev language), `16` (runtime/token budgets), `17` (standards), `18` (decision), `19` (values), `20` (statistics and gaps), `21` (technologies T01–T21), `22` (value and pilot), `23` (details of external standards and their sources §11).
- External (as in `23` §11, December 2026): Google SRE Workbook (Error Budget Policy / Alerting on SLOs), RFC Standard Webhooks 1.3.0, JSON-RPC 2.0, gRPC Health v1, MCP 2025-11-25 and 2026-07-28, A2A 1.0.x, WebMCP CG Draft (December 2026), OAuth 2.1 (draft), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001:2023, OWASP LLM Top 10 (2025/2026), OpenTelemetry GenAI/MCP semconv, W3C Trace Context.
- Inference rules: RFC 2119/8174 for requirement words (`MUST/SHOULD/MAY`).
