# 06 — Context & AI Engine

> Goal: **Less tokens, lowest time, highest accuracy, and interpretability**. Evifact treats the LLM as a **collection/exploration tool** not as a permanent executor.

## 1. The philosophy of “the inevitable first”

| Time | Who works? | Consumption |
|---|---|---|
| **Learning/compiling time** | User + Agent + Evifact (may help Model when ambiguous/planning) | Limited model calls are intended, recorded as “suggestions” |
| **Verification Time** | Evifact is fully deterministic (reboots/tests) | 0 tokens |
| **Repeated Usage Time** | Aggregated Capacity (IR/Code/Spec) | **0 Tokens** In the deterministic path; ≤ 2 calls only when ambiguity is rated |
| **On Deviation** | Controller + Regroup | Limited calls after approval/policy |

**Critical question:** “Can this step/reading be proven deterministic via replay?” Yes is extracted into imperative/IR code. If `uncertain` is not explicitly labeled, it is treated with a restricted lowercase or the user is asked for an explanation.

## 2. Model Tiers

| Level | Function | Example | Restricted Output | Notes |
|---|---|---|---|---|
| **T0 is imperative** | Implement, match, extract JSON/HTTP, selectors, check | No model | — | Anything can land here |
| **Local/small T1** | Small field/decision classification, routing, summarization/normalization | ONNX/llama.cpp/small local model or cheap model provider | JSON schema strict | Used at compile time or for limited uncertainties |
| **T2 Distilled specialist** | Frequently ambiguous part (e.g. highlighting interface state) | Distilled model on user project examples | Restricting classes/outputs | Optional, has evaluation card and limits however passes through verification |
| **T3 Frontier (Frontier)** | Explore new task, plan assembly, generate repair proposals | Any provider (Claude/GPT/Gemini/large local) | Draft only behind the examiner | Called with minimal context and explicit budget |

**Guidance rules:**
- Default: T0 then T1; T2 only when there is an assessed drip; T3 only when “task not covered” or “verification failure requires replanning” or explicit request.
- Any outputs from T1/T2/T3 are marked `producer: model` and are subject to the same check; **No authority** of the model (no signature or seal).
- Explicit ceilings: `max_calls`, `max_tokens`, `max_wall_ms`, `max_cost` for each learning/repair operation; It is recorded on the receipt.
- The provider is interchangeable (adapter); Everything works without any server (T0 only).

## 3. Assembly pipeline (technical detail)

```text
Trajectory
  ├─ 1. Normalization and refinement: noise removal/absolute paths/non-semantic timestamps
  ├─ 2. Semantic segmentation: Every step/exchange → Observation + Diff + Classification
  ├─ 3. Building an initial IR: task graph nodes with types + conditions + effects
  ├─ 4. Separating the deterministic: through repetition of observation or analysis of the structure:
  │ - HTTP: URL/headers/body templates with input injection
  │ - DOM: semantic identifiers via role/name/label/testid/textual proximity
  │ - Conversions: JSONPath/XPath/safe expressions
  │       → nodes deterministic
  ├─ 5. Synthesis of conditions: extracting pre/post from observed differences and fields
  │ + Suggest counterconditions to be tested
  ├─ 6. The ambiguous part: classification of uncertain + limits;
  │ (Optional) T3 suggests a plan/expression; It goes through the scheme and verification
  ├─ 7. Secrets check + Completed effects check + Unique markers check
  ├─ 8. Check: differential restart + counter + holdout + clean
  └─ 9. Seal or fail with report and "unproven"
```

**Details of inevitable extraction:**
- **HTTP:** Inferring variables from different exchanges (same resource with different inputs); Authentication headers remain session references; No cookies included.
- **DOM/Accessibility:** Preference `getByRole`/Name/Named/`data-testid`; Eliminate random categories/time tokens; Verifying uniqueness by re-observation; When multiple → `ambiguous_selector`.
- **WAIT:** Always a condition (`visible`, `attached`, `text`, URL, `activeElement`); **Forbidden** `sleep` Fixed before scanning; Deadlines are safety ceilings.
- **Dialogues/Transfers:** Explicit policy represented in IR (no surprises).
- **Write:** Secure/unsafe classification; Any `POST/PUT/PATCH/DELETE` or state change is announced `write`; During learning it is canceled and recorded as evidence of intention.

## 4. Differential synthesis and countertesting

- **Differential replay:** Execute N times (default 20 for `smoke`; ≥73 for `standard` claim for Wilson LB95≥0.95) comparing expected semantic differences; Non-noisy variations fail (`20` §5.1).
- **Countertests:** Generate parametric input (null, absent, large value, wrong type) and predict behavior (reject/structured error); It fails if a write trace or unexpected response appears.
- **Holdout:** Examples/tabs/records not used in the compilation.
- **Clean replay:** No profile/cookies (clean context); Determines whether the ability is “general” or “requires a session”; The result is included in the manifest.
- **Measurement:** `successes/trials`, `determinism.witnessed_fraction`, `latency p50/p95`, `environment`, and rated failure.
- **Seal thresholds (default, policy-settable):**
- Same environment: `smoke` = 20/20 (LB95≈0.839); `standard` requires LB95≥0.95 (≥73/73 at zero failure); `high` requires LB95≥0.99 (≥381/381); 99% of 20 attempts are not claimed (ADR-0023).
- clean replay: 20/20 minimum gate for session independence (LB95≈0.839); 73/73 for claiming ≥95% cleanliness; Otherwise `session_required: true` with `limits`.
- Any undeclared or secret effect = immediate rejection.

## 5. Distillation — voluntary and controlled

**When?** When:
- The `uncertain` part is frequently repeated in real runs,
- Deterministic extraction fails after several attempts/patterns,
- There is sufficient data (hundreds-thousands of labeled examples of achieved results),
- The user agreed to local training.

**how?**
- Sums pairs (status → decision/value) of only successful runs + negative ones.
- Train classifier/mini-model (scikit-learn/ONNX/llama.cpp LoRA by size) with train/val/test split.
- **Sample Card** Mandatory: Data, Task, Precision/Recall, Usage Limits, File Fingerprint, No Secrets.
- Use only inside `model_classify` node with restricted outputs; Result is subject to verification/conditions; fail-closed if it goes out of distribution or the confidence drops.
- **Not to be used** to make a final writing decision without confirmation/policy.

## 6. Context Compiler — How to actually reduce tokens

### 6.1 Cards
- Shortened ability cards (≤ 60 tokens, preferably ≤ 40) are injected into the agent context only when needed or in a small static partition.
- Fixed order + fixed content = **prompt caching prefix**.
- No full implementation details/guides/diagrams in the card.

### 6.2 Progressive Disclosure
```text
search(query) → cards/candidates only (top k, ≤ ~600 tokens)
describe(id) → short contract: inputs/outputs/effects/preconditions/limits/next (≤ ~1200–1500 tokens)
call(id,input)→ short result + receipt_id + evidence_refs (no raw evidence)
evidence(id) → bound summary + fields, paginated
```
- Each result carries a maximum size; Substantial evidence is extracted/summarized on demand (outside the primary context).
- **Code Mode** (`evifact_code`): The model writes a short JS/TS inside the Evifact box (no direct fs/network; only enabled interfaces), passes results between calls internally, and returns only the final need. example:
```js
const caps = await evifact.search("orders");
const orders = await evifact.call(caps[0].id, { status: "open", limit: 50 });
const total = orders.items.filter(o => o.due < "2026-12-31").reduce((s, o) => s + o.amount, 0);
return { count: orders.items.length, total };
```
- **Errors as a directive:** `{code, message, next}` Context padding; `next` One step process.

### 6.3 Search/ranking strategy
- Local index (SQLite FTS5 + optional local embeddings) on: name, `when_to_use`, input/output, trace, tags, success date.
-Order: textual/lexical matching + semantic (optional) + confidence + updating + cost/latency; Default `top_k` limit 5.
- The model is not shown too much; In the absence of appropriate capacity: `next: evifact.learn` with a proposal for a framework.

### 6.4 Default context budget for each proxy call
| Item | Target limit |
|---|---|
| Cards offered | ≤ 5 x 40–60 tokens |
| `describe` | ≤ 1500 tokens |
| Result `call` | ≤ 800 tokens by default (adjustable/numberable) |
| Error log/`next` | ≤ 150 tokens |
| Raw evidence | **Does not enter into context**; Retrieved with an identifier when needed |

## 7. Cache and reuse

- **Cash at ability level** with key: `hash(cap_id, version, JCS(input), env_fingerprint)` ⊕ Options such as `freshness_window`; Stored locally with permission; **Model name not included** (Inspired by Stagehand) because the inevitable ability does not depend on the model at all.
- **Card/Search Cache:** Updated when the library changes; Independent of changing model settings.
- **Evidence Cache:** The same note with the same `evidence_id` is not stored twice.
- **Exclusion:** Capabilities with written effects are not served from the cache except by explicit request/`if_none_match` according to policy.
- **Freshness:** Declared in the policy for each ability/summoner; Default for dynamic reads: no cache or short window.

## 8. Accuracy: Sources of risk and how we address them

| Risk | Example | Treatment |
|---|---|---|
| Ambiguity of specifiers | “Confirm” button in several windows | Reject ambiguity + suggest narrowing + recheck |
| Relying on a session | The route works because the user within | clean replay detects; `session` effect + `limits` explicit |
| Timing/Condition | Item appears late | Waiting Condition No Sleep + Timeout Cap + Safe Read Retry |
| Facade change | Company launches new design | Monitor + rated deviation + reassembly/repair after verification |
| Prompt injection from page/result | Text on the page that says “Ignore instructions” | Content **data** tagged source; It is not interpreted as policy; The model has no authority; The examiner/fund are independent |
| Hallucination/inventing fields | Extracting a non-existent field | Schema-constrained outputs + postconditions + restart + evidence review |
| Secret leaks | Cookie enters ability | Mandatory secrets check + debug + seal rejected |
| Wrong typing | Send a delete request | Classification + blocking while learning + `allowWrites` + confirmation + limits + box |
| Environment deviation | Different browser/system version | `environment` in the manifest; Optional revalidation; Declared borders |

**Accuracy measurement:** On an internal/user evaluation group:
- `task_success_rate` (automatic verification), `false_success_rate` (declared success despite cond failure), `drift_detection_rate`, `false_block_rate`, `tokens_per_success`, `llm_calls_per_run`, `p95_latency`, `evidence_traceability` (% fields with valid directories).
- Thresholds are updated from actual data, not estimates; The same scale appears in the manifest.

## 9. Strategy to integrate any model/dealer

- **Evifact does not depend on the model provider**; `ModelAssist` interface with tasks:
  `proposePlan(trajectoryOutline, constraints)`, `normalizeFieldNames(...)`, `mapValueToSchema(...)`, `suggestHeal(currentCap, diffSummary)` — all with JSON Schema output, budget and cost/token record.
- Small tasks are run via T1; Planning/repair via T3 on set-up; If no provider exists: disable this ability with `next` clear.
- **Agents' Favorite Tools:** Small Deck MCP + Code Mode + Skill Gradual Detection; We don't ask the agent to memorize huge charts.
- **Skill Utilities** (for OpenCode/Claude/Codex/Hermes): Short usage rules:
  1. Find an ability before you invent a method.
  2. Read `describe` before calling and follow `next` on failure.
  3. Do not use the `write` ability without user consent/grant.
  4. If there is no ability, use `evifact_learn` and do not keep secrets.
  5. Do not resubmit raw evidence; Cite identifiers.
- **Proxy Compatibility:** Any MCP (stdio/HTTP) client will work; OpenCode/Hermes/Claude Code/Codex/Cursor is officially tested in the array.

## 10. Benchmark scenario

1. **Task set:** 20 local tasks (simulators): read table, lookup form, export, read API with session, write with assert, CLI, add page.
2. **Baseline:** Proxy with browser only MCP (decides each step) vs Evifact `call` after compilation.
3. **Metrics:** Tokens/task, calls/task, time/task, 20-attempt success rate, anomaly detection rate, number of explainable errors, evidence citation rate.
4. **Target success criteria:** Token reduction ≥ 90%, LLM calls = 0 for deterministic path, downtime ≥ 5×, power reliability truth (LB95≥0.95 for claim ≥95%; 381/381 for ≥99%), skew detection ≥ 95%, no unauthorized write.
5. **Transparency:** Scripts/results are published with the release; Any number stated on the product must be reproducible.

## 11. Updated December 2026 — Ev as the primary intelligence language

> This section amends §6 in terms of Code Mode and surfaces; The basic principles and numbers (§2–§5, §7–§10) remain, with the addition of the language card budget.

### 11.1 Why Ev language instead of JS Code Mode?
- **Before:** `evifact_code` Allows writing short JS/TS inside a box; Multiple MCP tools (8) are invoked step by step.
- **Now (ADR-0016/0019):** The model writes **one Ev program** (`.ev`) that calls sorted capacity calls, checks statics (types/traces/totals/contracts), runs on a small VM, and returns a single JSON value + `receipt_id`/`evidence_refs`. `evifact_code` (JS) remains for compatibility only with no new features.
- **Benefits:** Less context (one `evifact_run` tool), higher determinism (no coercions/`any`), narrower authority (no `fs`/`fetch` except via declared capabilities), early static rejection instead of runtime errors, and structured change log (every trace passes through the trace parser).

### 11.2 How is context provided to the agent?
```text
evifact doc --ai → Ev language card ≤ 700 tokens + reference to references when needed
evifact search(q) → cards ≤ 5 (≤ 500 tokens)
evifact describe(id) → Contract capacity ≤ 1500 tokens
evifact run(source|cap) → 1 JSON result ≤ 800 tokens by default + receipt_id + evidence_refs
error → { code, message, span, fix, next } ≤ 150 tokens
```
- **Incremental Disclosure:** Detailed language/bug reference is only injected upon request (`doc --topic syntax|errors|patterns|capabilities`).
- **Fault vectoring only:** After a static/operational failure, `code`/`span`/`fix`/`next` is read and the program is repaired; Neither raw evidence nor page snapshots are brought back into context.
- **Forbidden in Skill/Guidance:** Weaken a contract, pass `--allow-open`, expand a trace, or reveal a secret to pass a check; Any writing requires express consent/grant; CAPTCHA/2FA/Payment → `human.handoff`.
- **Testing the contract by breaking:** Part of the CI is for the examiner/fund to reject the intended examples of error (`16` §9), so a “skill” that lacks these warnings is not accepted.

### 11.3 The impact on `ModelAssist`
- Helper tasks remain behind a single interface (suggest plan/normalize names/deviation report) but their proposed outputs are now formulated as a **draft Ev program** that is checked before any execution.
- `model.ask` inside Ev trace `assist` is declared, its result matches a map (`schema(T)`) and is tagged `Data`/origin `model`; It has no authority and cannot be implemented in writing on its own.
- `do` (natural language → Ev plan) does not work without a provider; He then returns a handwritten paper/suggestion with `next`.
