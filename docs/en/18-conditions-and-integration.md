# 18 — Intelligent Integration and How Conditions Work Together (Integration & Condition Composition)

> This document answers: **How ​​do all the conditions (language, implications, grants, politics, consent, resources, quality, bridges, evidence, context, intelligence) fit into one decision?**
> Rule: **One unified decision (`decide`) executed in one place (`ev-runtime`) and invoked by all doors.** Neither CLI, MCP, add-on, nor `do` re-evaluates the policy on its own; They all send the request and receive `Decision`.

## 0. Single Decision

```text
Request {
  door: cli | mcp | http | sdk | do | watch | test,
  kind: run_script | call_capability | learn | verify | seal | publish,
  program | capability_ref,
  input,
  flags: { allow_writes, dry_run, profile, token_budget, ... },
  caller: { session_id, agent_id, user_id, grants, origin },
}
```

Each condition reduces to a per-condition function: `{subject_key, scope, condition_id, kind, check, evidence_ids}` — and conditions are stored with the capability (`preconditions/postconditions/limits/effects`), in the log (grants/approvals/policies) or derived at check time (replay/clean replay/drift).

**Possible outcomes of the decision:**

| Decision | Meaning | What follows |
|---|---|---|
| `allow` | All conditions passed | Execute; Signed receipt + evidence |
| `deny` | Critical condition Failed | Error `{code, message, next, evidence_refs}`; Evidence of an attempt may be recorded |
| `ask` | Needs human/policy approval | Creates approval request bound with JCS(input)+hash capacity+TTL; No implementation until acceptance |
| `handoff` | Needs browser intervention (CAPTCHA/2FA/push/resolution) | Stop/Hold; Resume after user confirmation |
| `degrade` | narrower declared alternative path | alternate bridge/cache/read selection; It is recorded as `degraded_from` |
| `retry` | Transient fail safe | Retry only read/idempotent with backoff + jitter |

**The rule of non-contradiction (Monotonicity):** Each party restricts and does not expand:
1. **`deny` beats any `allow`.**
2. **`dry_run` beats `allow_writes`** (no external effect).
3. **`profile` (e.g. read-only) restricts.** Not raised by the CLI flag.
4. **`grant` can only harden or activate what is declared in the approved ability/version** — does not add an undeclared effect.
5. **Policy/allowance list restricts grants.** Local grants cannot override institutional policy.
6. **`limits` Actual = `min(value declared in capability/program, grants, profile, policy, CLI flags)`** For each resource (fuel/memory/time/attempts/tokens).
7. **`open` obligation `seal`/`publish`** is prohibited, except with the explicit knowledge of `--allow-open`, tagging `limited-guarantees` and publishing is prohibited.
8. **No knowledge `--yes` goes beyond writing requiring approval**; `--yes` For insensitive questions only.

## 1. The four layers of conditions

| Layer | When is it examined | Examples of conditions | Responsible for failure |
|---|---|---|---|
| **C1 — static ** | Before any execution/before storage | Syntax, types, exhaustiveness, class traces ⊆ declared, totality (no recursion/infinite loops), bounds of types (`Text(max=...)`), `requires` statically fixed | `E1xxx`/`E2xxx`/`E3xxx`/`E5xxx` |
| **C2 — Authority & Policy** | Before starting each impact (and before building the plan) | Impact coverage (host/curriculum/session/scope/command), grant expiration/revocation, profile, institutional policy, `approve`, `allow_writes`, `dry_run`, resource limits | `E4xxx`/`E7xxx` (`policy_blocked`, `write_requires_consent`, `approval_required`) |
| **C3 — Runtime Guards** | at each step/trace | `requires` not installed → guard before, `ensures/assert` after, check output scheme, check actual trace inside, `fuel`/memory/time/rate/circuit breaker, `Secret`/`Data` sinks | `E4xxx`/`E5xxx`/`E6xxx`/`E7xxx` |
| **C4 — Empirical & Evidence** | During collection/verification/deployment/monitoring | 20 (smoke) or ≥73 (standard LB95≥0.95) replays, clean replay, counter input/holdout, Wilson LB95, drift/watch, signature/string/evidence size, human review | reduces Trust/prevent seal or publish `stale` |

**Short-circuit evaluation order:** `C1 → C2 → C3 → C4` with two exceptions:
- **During `learn`/assembly:** C1 is always required; C3 in “Monitor/Intercept” mode: Any trace of writing is intercepted, canceled and recorded as evidence of intent (`write_aborted_learning`), and is not considered a learning failure.
- **While `dry_run`/`verify`:** C2 evaluates with `dry_run=on` (`write` is declared to occur and not sent), and C4 may produce only `replay_tested`.

## 2. Decision Tables Matrix

### 2.1 Writing (`write` effect) — final judgment

`W` = declared, scoped write impact on capacity, `G` = valid write grant covered, `A` = `allowWrites` explicit in the request, `P` = valid human/political consent bound to the request, `D` = `dry_run`, `R` = profile that allows writing (not read-only).

| W | G | A | P | D | R | Result |
|---|---|---|---|---|---|---|
| No | — | — | — | — | — | No declared write → No observed write trace = `deny` Immediate (`E3001 effect_not_declared`) |
| Yes | No | Yes | Yes | No | Yes | `deny` (`policy_blocked`/`grant_required`) + `next` To request a grant |
| Yes | Yes | No | Yes | No | Yes | `deny` (`write_requires_consent`) |
| Yes | Yes | Yes | No | No | Yes | `ask` (requesting approval) or `deny` (`approval_required`) in non-interactive |
| Yes | Yes | Yes | Yes | No | No | `deny` (`policy_blocked`: Profile is read-only) |
| Yes | Yes | Yes | Yes | Yes | Yes | `allow`但是由于 `dry_run` Transmission is not sent; A `dry_run` | receipt is produced.
| Yes | Yes | Yes | Yes | No | Yes | `allow` — executed once; `Idempotency-Key` is required if the original supports |
| Yes | Ended/invalidated during operation | Yes | Yes | No | Yes | `deny` On next trace (`grant_expired`) and receipt `partial` |

**Additional rules:**
- **Linking consent:** `P` includes `cap_hash + JCS(input) + effects_hash + expiry`; Change any → Consent is void (`approval_mismatch`).
- **Writing during `learn`:** W is detected → intercepted and canceled regardless of any flag (`E7004`/`write_aborted_learning`).
- **Writing inside `do`:** `do` does not automatically put `A/P`; Displays the plan, traces and writes, then the user needs `--run` + the normal write path.

### 2.2 Impact of Reading/Network/Session — Verdict

| Condition | Failed | Result |
|---|---|---|
| Host and method within `effects` and within `grant` (valid expiration) | Not covered | `deny` `E3001`/`policy_blocked` |
| Session/Profile Granted and identical to Granted `session(...)` | Not granted | `deny` `session_required`/`policy_blocked` |
| The bridge supports the required guarantee (`intercept-write`, `signed-in-profile`, ...) | is not supported | `degrade` to a narrower bridge if permitted; Otherwise `deny` `unsupported_bridge_feature` |
| Parent returns `401/403` | Session ended | `auth_required` + `next: re-import/handoff`; No blind retry |
| Parent returns `429` with `Retry-After` | Temporary compression | `retry` (read only) after `min(Retry-After, 60s)` or `degrade`/classified failure |
| origin returns `5xx`/network | transient | `retry` ≤ 3 read attempts (backoff+jitter) then fails `bridge_unavailable`/`upstream_error` |
| `TLS`/Invalid certificate, SSRF (private IP/data link) | Risk | `deny` Immediate No Retry |
| Cash is present and fresh and not `write` | — | `allow` From the cash (`cache: hit`) with no external trace, with registration `cached_from` |

### 2.3 Contracts and Obligations

| Status | Classification | What’s happening |
|---|---|---|
| `requires` fixes from type/bounds/literals | `proved` | No additional guard; Registered in the manifest |
| `requires` | `runtime` | runtime value needs guard before execution; It fails `E4001 precondition_failed` and writing does not start |
| `ensures` is held still | `proved` | No guard; Registered |
| `ensures` Not installed | `runtime` | Guard after the result before releasing it; Failed `E4002` + invalidated successful receipt |
| A contract based on behavior that cannot be proven or guarded | `replay_tested` If it passes restart + anti + holdout; Otherwise `open` | `open` Prevents stamping/publishing by default |
| failed `assert` internal | — | `E4002` (verification failure); Failed receipt, no additional writing |
| Consent required (`approve`) | — | Translates to `ask`/`handoff` before any trace of writing |
| Weak Contract/Bypass Check | — | Prevented by CI (`16` §9); There is no silent `--skip-verify` |

### 2.4 Resources and limits

| Condition | Application | When overtaking |
|---|---|---|
| `fuel` | VM instruction/repeat counter | `E5003 fuel_exhausted`; Failed receipt; No completion of partial writing without record |
| Memory | arena/operation ceiling | `E5004 memory_exceeded` |
| Time | Bridge Timer + Total Timeout | `E5005 timeout` (Unless awaiting `handoff`/human approval — counting stops) |
| concurrency | bulkhead per bridge/origin | `retry`/queue; Max queue limit then classifier fails |
| Tokens | `--token-budget`/`--fields` | Trim/dump to blob + summary, tag `truncated` |
| Size of output/directories | inline 1MiB by default then CAS | The blob is stored with a hash + receipt reference; Raw context is not passed |

## 3. Request Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Received
  Received --> StaticCheck: parse + type + effects + totality
  StaticCheck --> Denied: E1/E2/E3/E5
  StaticCheck --> AuthorityCheck: AST/IR intact
  AuthorityCheck --> Denied: grant/policy/profile/token
  AuthorityCheck --> AwaitingApproval: approve/write
  AuthorityCheck --> AwaitingHandoff: CAPTCHA/2FA/payment
  AuthorityCheck --> Executing: allow (+ dry_run? simulate only)
  AwaitingApproval --> Executing: approval valid+nonce
  AwaitingApproval --> Denied: expiry/mismatch
  AwaitingHandoff --> Executing: resumed by user
  Executing --> PostGuard: effect ok + budget ok
  Executing --> Failed: error/budget/effect violation
  PostGuard --> Failed: ensures/assert/schema
  PostGuard --> SealedReceipt: output valid
  SealedReceipt --> [*]
  Failed --> [*]
  Denied --> [*]
```

- Each transition produces a recorded event (`run_event`); The final receipt contains: `run_id`, `cap_hash`, `program_hash/code_hash`, `input_hash`, `effect_events[]`, `obligations[]`, `verdict`, `determinism_class`, `limits_effective`, `signature`.
- `AwaitingApproval`/`AwaitingHandoff`: The stop is timed and does not count against the execution timeout; Approval power is `120s` by default (settable in `19`).

## 4. Integrated flows (how everything works together)

### 4.1 Reading via `evifact run script.ev`
1. **`ev-syntax`** Analyze the program; **`ev-check`** Calculates the inferred types and `effects`, compares them with the declared ones, and checks the totality/contracts.
2. **`ev-runtime`** constructs `Request`: program unsealed (`unsealed`); active session/user grants; Profile.
3. **`decide()`**: C1 successful; C2 verifies that each inferred effect is covered by a grant (if not → `policy_blocked` with `next` to request a grant or write a program without that effect).
4. **`ev-ir` → `evc/v1`** and execute on VM within `fuel/memory/time`.
5. Each power call (`http`/`page`/…) goes back to **broker** which rechecks the trace/grant/rate/circuit breaker before passing it to the correct bridge (CDP/Add/BiDi/HTTP/CLI/MCP).
6. The broker records impact events and evidence; `ensures` guards operate; The result is trimmed according to the budget and returned with `receipt_id`/`evidence_refs`.
7. **No LLM** at any step.

### 4.2 Summon Sealed Write ability (`call issue_refund`)
1. Download capacity from the store using hash; Verify the signature of the manifest/IR and match `code_hash`/`ir_hash` (`integrity_error` if tampered with).
2. Check `input` for `inputs_schema` (JSON Schema 2020-12) and threshold values; Check `requires` (`proved` excluded, `runtime` guard executed).
3. `decide` For the write case from Table 2.1: `G + A + P + R + !D` is required.
- If `A` → `deny` is absent with `next: retry with --allow-writes...`.
- If absent `P` → `ask`: creates a consent request containing a human summary + traces + `input_hash` + `effects_hash` + TTL; Upon acceptance a single-use nonce is stored.
4. At `allow`: broker opens `write` trace linked to grant/approval; `http.post(... auth=secrets.get(...), idempotency_key=...)`:
- The secret is resolved inside the broker only to a header; Does not enter VM/receipt/log.
- `write` is checked before sending; Any undeclared effect = immediate `deny` and receipt of rejection.
- No automatic rewriting; If the connection fails before a response and `idempotency_key` exists/the origin supports it, one attempt with the same key is allowed (`19` policy).
5. After response: Check `outputs_schema` + `ensures`; Success → signed receipt + evidence; Fail → `E4002` and communicate a failure, without releasing the result as a success.
6. For monitoring: The baseline is recorded for the next reading/deviation detection.

### 4.3 Learning, grouping, and sealing (`learn` → `verify` → `seal`)
1. **`learn`**: Opens a session/bridge by granting the read/write necessary for the note; **Every `write` trace is intercepted and canceled** (`Fetch` interception/CDP or add-on responses) and recorded as evidence of intent; No real writing ever.
2. Raw path → `Trajectory` (includes snapshots/exchanges/directories with names `evd_`).
3. **Deterministic extraction** first (HTTP exchange/semantic selectors/state machine); The model (if activated) is only proposed in plans and does not sign or announce effects.
4. Draft capacity (IR/Ev) is constructed + contracts + verifiers (`requires/ensures/assert`) + `effects` are inferred.
5. **`verify`**: 20 attempts (smoke) or ≥73 for standard by `--claim` + clean replay (20 minimum gates; 73 for ≥95% clean claim) + 5 counter inputs + 5 holdout; Liabilities are classified `proved/runtime/replay_tested/open`; `reliability` and `Wilson LB95` are calculated and `claim_level` is recorded (`20` §5.1); live write canary in sandbox no 73 live write.
6. **Seal Gate**: Any `open` → Deny seal except `--allow-open` (`limited-guarantees`, prohibits publication); clean replay failed for a read claiming independence from the session → rejected; secret leak (`E7001`) → reject; `write` Requires user consent to allow later.
7. **`seal`**: JCS + SHA-256 + Ed25519 signature → manifest/receipt/record; Text `.ev`/AST/bytecode saved in the content.
8. **`publish`** (optional): shared check (`vetShared`-form), secrets check, clean replay at registry, then signed upload.

### 4.4 `do` (Intent → Plan Ev)
1. `search` None LLM: Best Sealed Abilities; If there is a high match → suggest `call` directly.
2. If not: If the assistant is activated, it generates **Draft `.ev`** from the language card (≤700 tokens); Otherwise `next` to activate Assist/write a program.
3. The draft goes through **C1 in its entirety** (Type/Effect/College/Contracts); Error → `{code,spans,fix,next}` is returned and is not executed.
4. Plan presentation: Program + Expected Impacts + Required Grants + Writings/Approvals + `estimated_tokens`.
5. `--plan-only` stops; `--run` calls the same path as `4.1/4.2` (including all C2-C3 conditions); No automatic writing.
6. The hash saves the program/receipt for the inevitable reboot later.

### 4.5 MCP stateless (2026-07-28) and 2025-11-25
1. The request arrives via stdio/Streamable HTTP with `_meta` (version/capabilities/client ID) in the new revision; Or `tools/call` in old.
2. Server checks local protocol/volume/token; No protocol session; `server/discover` announces the seven tools (`18` §5 / `08`).
3. `evifact_run` converts `source`/`program`/`capability+input` to the same `Request` via `decide()`.
4. Output: `structuredContent` corresponding to `outputSchema` + `{ok, receipt_id, evidence_refs}` within the token budget; If the request exceeds the timeout → `job_id` (authorized ID) is an open wait.
5. The names of v1 (`evifact_call`/`evifact_code`) translate to `evifact_run`.

### 4.6 Monitor, Deviate and Repair (`watch` → `drift` → `heal`)
1. After sealing, the fingerprints `environment` + `baseline` (values/evidence) + `success_rate` are preserved.
2. `watch` Restarts the capability (read-only by default; writes are not performed in monitoring) with an interval + jitter ±10% and a rate limit.
3. `classify`: `ok | drift | auth | rate | blocked | input | error`:
   - `ok` → Update timestamp/freshness.
   - `drift` → deviation receipt + evidence + `status: stale` + suggestion `heal`; No automatic resealing.
   - `auth` → `next` Re-import human session/handover; No blind retry.
   - `rate/blocked` → backoff/circuit breaker; alert; No try rings.
4. **`heal`**: Interactively relearns the objection (no typing), suggests a new version; Must be new `verify` + `seal` (and clean replay gate when deployed). No silent adjustment to sealed capacity.

### 4.7 Installation of capabilities (`par`/writings series)
- Program Impact = **Union** Effects of Called Capabilities; C1 rejects an undeclared union, and C2 requests grants covering the union.
- `par`: Results in branch order; Only pure reads are executed in parallel; External traces are concatenated for each bridge/origin (receipt determinism); `write` inside `par` requires either declared independence or conversion to serialization, and each write carries its own consent/idempotency key.
- Partial failure of a write thread: `partial_failure` receipt containing what was executed; The declared `compensate` is executed only if it exists and is declared; No "magic retreat".

## 5. Interaction network between systems

| System | Called from | Forces/produces | Depends on |
|---|---|---|---|
| `ev-syntax/ev-check` | CLI/MCP/daemon/context | C1 + commit classification + errors `E1–E5` | EBNF/AST |
| `ev-runtime` (broker/PDP) | All sections | C2+C3 and unified decision and grants/approvals/receipts | Grants, Policy, Profile |
| `ev-vm` | runtime | Deterministic execution within fuel/memory/time limits | bytecode `evc/v1` |
| `ev-bridge-*` | broker | Implementing the effect within declared guarantees | Sessions/Browser/Network |
| `Context Compiler` | CLI/MCP/do | Cards/Research/Disclosure + token budgets | Sealed library, no raw evidence |
| `ev-verify` | CLI/MCP/learn/seal | C4 Demo + Measurement Reports | Guides/Log/Bridges |
| `ev-store` | runtime/CLI | JSONL+CAS persistence/index + append only | filesystem/keychain |
| `watch` | daemon | C4 continuous + drift + notifications | sealed/bridged abilities |
| `registry` | CLI/MCP (optional) | Publish/pull with scan and hold gateway | Sign/clean replay |
| `ModelAssist`/`model.ask` | `do`/Compilation/`assist` | Data suggestions only (C1 checks) | Optional provider + budget |

## 6. Fallback matrix and conditions for choosing the bridge

| Priority | Bridge | Used if | Not used if | Synchronization/Limit |
|---|---|---|---|---|
| A | CDP Attach | Chromium Browser Available + Authorized Session/File + `profile` Allowed | Unavailable/Not Authorized; Or Firefox | one session per tab is required; Sequential commands |
| B | Add Evifact MV3 | User installed and paired + `chrome.debugger` Allowed | Not paired/not allowed; or a policy that blocks extensions | messages ≤ size limit; Token/Origin |
| C | WebDriver BiDi | Firefox/Safari with BiDi support identical to need | Unsupported feature | Same tab restrictions |
| D | Tool bridge (read) | External bridge is declared and covers feature read | Any write/object/undeclared warranty | Read only; Rate limit |
| E | WebMCP | Site declares compatible tools | Undeclared/unstable | Same grants/impacts |
| F | OS UI fallback | Explicit grant + no alternative + human supervision | Automatic no grant; CAPTCHA/2FA/Payment | Full sequence + Delivery when in doubt |

**Rule:** The choice does not change the conditions: any bridge chosen must declare its guarantees; If he cannot ensure that the writing is intercepted while learning or reading the required evidence → `deny`/`degrade` is declared (`unsupported_bridge_feature`).

## 7. Security constants (Invariants) and how they are proven

| # | The constant | Where is it imposed | How do we test it |
|---|---|---|---|
| I1 | No unannounced impact on power | C1 at rest + broker running time | Contract break: `http` in pure function / Observed undeclared impact |
| I2 | No Writing None `G+A+P+R` | `decide()` In broker | Complete Table 2.1 + missing scenarios for each column |
| I3 | No secret in stdout/stderr/receipt/record | Type `Secret<T>` + debug + broker | Inject secret into `trace/print` and http request and record; 0 leak |
| I4 | No untrusted content reaches command/link/policy | `Data<T>` + sinks | Page/model that says “ignore and do” → reject `E7002` |
| I5 | No unlimited expiry/unlimited consumption | C1 total + fuel/memory/time | Adversarial programs + limits tests |
| I6 | No replay/deployment No clean replay and secrets portal | `verify`/`publish` | Capacity dependent session/secret → reject/tag |
| I7 | No modification/spoofing of record or capacity | hash/signature/JCS + string | Tampering with file/record → `integrity_error` |
| I8 | No silent modification of contracts/relics/transactions to pass inspection | CI + review + break contract | Expected change in fixtures/durability checks |
| I9 | No model authority | Compilation/verification/execution separation + `assist` Effect | Model output attempts to grant/sign/write → rejects |
| I10 | Determinism is interpretable | Recording `clock/rand/model/net` in the receipt + classes of determinism | Restart with the same recorded values ​​→ same result |
| I11 | Every decision/impact is explainable | `receipt_id`/`evidence_refs` + `explain` | Trace any field/error back to evidence/reason |
| I12 | Subordination/reduction does not change the decision | `decide()` one; fallback does not extend | alternate bridge does not allow unauthorized trace/write |

## 8. Errors → Resolution → `next` (reference examples)

| Status | `code` | Resolution | `next` |
|---|---|---|---|
| Undeclared impact | `effect_not_declared` (`E3001`) | `deny` Immediate | Announce the impact on `effects` and recheck, or remove the call |
| Write None `allowWrites` | `write_requires_consent` (`E7004`) | `deny`/`ask` | Retry with `--allow-writes` after approval/grant write |
| Write No Grant | `policy_blocked` | `deny` | Create grant covering host/domain (`evifact grant add ...`) |
| pre contract failed | `precondition_failed` (`E4001`) | `deny` | Check input against declared `requires` |
| Contract post failed | `postcondition_failed` (`E4002`) | `failed` | See evidence; Recompile/verify; Do not depend on the result |
| Open Commit on Seal | `open_obligation` (`E4003`) | `deny` | Complete tests/add guards or use local draft without seal |
| Out of fuel/memory/time | `fuel_exhausted`/`memory_exceeded`/`E5005` | `failed` | Simplify the program/reduce data or increase the limit within the validity |
| CAPTCHA/2FA/Push | `handoff_required` | `handoff` | Complete in the browser window and try again |
| Bridge not available | `bridge_unavailable` | `degrade`/`failed` | `evifact bridge status` Or an announced alternative bridge |
| Specified conflict | `ambiguous_target` (`E6002`) | `deny` | Narrow the specified (role/name/section) and try again |
| JSON model does not match | `schema_mismatch` (`E6004`) | `failed` | Reclaim the schema; Do not use an unverified part |
| Observed deviation | `drift_detected` | `stale` | `evifact heal <cap>` Then `verify/seal` |
| Session ended | `auth_required` | `ask`/`handoff` | Re-import session/log in browser |
| Tamper signature/hash | `integrity_error` | `deny` | Reload from a trusted source; Do not run the modified version |

## 9. How is the integration visible to the user/agent?

- **Single deck:** `evifact run`/`call`/`do`/MCP `evifact_run` all return the same shell `{ok, data|code, receipt_id, evidence_refs, next}`; Behavior is identical across sections (standardized contract tests).
- **Incremental disclosure:** The agent sees the error + `next` only on failure; Upon success, he sees the result + identifiers (no raw evidence, no intermediate details).
- **Interpretability:** `evifact explain <receipt_id>` Displays: program/capacity (hash), declared/observed impacts, grants and approvals used, actual limits, commitments and their statuses, evidence, and decision at each point.
- **No surprises:** Each condition is evaluated in a declared place (`17` §12); Each default/ceiling value is in `19`; Any change in it passes ADR and `18` tests §7.
