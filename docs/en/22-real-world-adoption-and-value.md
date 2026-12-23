# 22 — Use in Real Projects: Value, Drawbacks, and Proof of Feasibility

> **Purpose:** Answer a practical question: **How is Evifact used in real projects, what is its value, what prevents it from live use today, and how do we make it robust and useful in most projects?** With a proof model and stated numbers and assumptions.
> **Status:** December 2026; No code plan. Each market/loss figure comes from its source in §11, and each Evifact figure is a **goal or hypothetical example with stated assumptions** measured in an experiment (not a promise).
> **Relationship:** Builds on `20` (gaps), `21` (real project techniques), `16` (budgets), `18` (consolidated decision); And the new decisions `ADR-0037/ADR-0038` in `12`. Experiment template in `templates/pilot-scorecard.template.md`.

## 1. Clear judgment first

**Evifact is useful and powerful where three conditions are met together:**
1. **Frequency:** The process is performed many times (tens to hundreds of thousands per month) and in approximately the same form.
2. **Required determinism:** The correct result is predetermined, and error is costly (money, data, reputation, auditing).
3. **Having an agent/human pay the price for ambiguity:** Either an LLM that consumes tokens and sometimes fails, a fragile RPA, or an employee repeating the same steps manually.

**Evifact is not useful (and should not be marketed) where:**
- The task is a one-time creative or exploratory task (open-ended analysis, new research, conversation).
- The website/interface changes substantially every day in a way that cannot be generalized.
- Required to bypass CAPTCHA/2FA/site policies or high-risk financial typing without a human.
- The team does not have enough repetition to justify learning and maintaining a capability.

**The honest marketing statement:**
> “Show Evifact a reaction once; Returns it later **without LLM**, **with limited permissions**, **with a signed receipt**, and detects when the site or API changes.”

## 2. What are the real problems that cost millions (with sources)

| The problem | Guide/source | How Evifact addresses it | Explicit limit |
|---|---|---|---|
| **Agentic AI projects are canceled due to cost, poor value, and weak controls** | Gartner (June 2025, via Reuters): **More than 40% of agentic AI projects will be canceled by the end of 2027** due to escalating costs, unclear value, and weak risk controls | Inevitable reuse zeros in on LLM's calls for iterative path; Receipts and measurements show value in numbers; Policy/Approval controls risk | does not guarantee the success of the client's project; Reduces cost and risk on **limited repetitive tasks** |
| **Access vulnerabilities to AI applications/models** | IBM Cost of a Data Breach 2025 (Ponemon): **13%** of organizations reported a breach of their AI applications/models, and **97%** of them lacked proper access controls for AI applications; Average loss globally **$4.44M** and US **$10.22M** | `Secret<T>`/`Data<T>` + abilities/effects + deny-overrides policy + write isolation + auditable receipt | Industry averages for all hacks not just AI hacks; Evifact reduces a specific risk area and does not prevent every hack |
| **Duplicate write failure (pay/request/mail twice)** | Stripe authenticates idempotency keys because retrying after an interruption is a daily reality; “exactly-once” is not guaranteed over the network | at-most-once + `unknown` + idempotency + read reconciliation + receipt (ADR-0025) | If the third party does not support the key, the reconciliation remains human |
| **AI & Automation Security Saves Millions** | IBM 2025: Organizations heavily using AI and automation in security operations saved **$1.9M** on average and reduced compromise cycle **80 days** | Signed evidence per trace + policy + deviation monitoring = automation-ready audit material |Evifact Automation tool/evidence No SOC platform |
| **Prompt Injection and Data Leakage** | OWASP LLM01/LLM02/LLM06 (2025/2026) | Control/Data Separation (CaMeL), blocking sinks, `declassify` Audited, No model in deterministic path (ADR-0024/0033) | Does not protect against false values Within a permitted path or from side channels outside the system |
| **Brittle Automation (RPA/Scripts) Breaks as Interface Changes** | Common practice in RPA/E2E testing | `watch` + `drift` + `heal` + Failure rating + `status/next` + Revalidation Wilson | Requires maintenance when radical changes; No “zero maintenance” |
| **Burden of proof and compliance (who did what with what permission)** | Escalating audit/privacy requirements (GDPR/ISO/SOC) | Signed receipt + `policy_hash` + `environment_digest` + hash-chain record + crypto-shredding | Not a certificate of compliance itself; Provides technical guides |
| **Token cost and single provider dependency** | Recurring API overhead and context share | Ev VM Local No default model + Card ≤700 tokens + Gradual search/hide | Learning/obscure features May need optional model |

**Financial Bottom Line:** Evifact does not sell a “technical advantage”; SELL **Reduce cost per run + reduce failure/redundancy + auditable proof + type security**. These four are translated directly into numbers in §7.

## 3. Where it's actually used: Ten live scenarios

| # | Domain/Project | Frequent interaction | What Evifact does | Value indicator | What it doesn't |
|---|---|---|---|---|---|
| U1 | **Team building AI Agent (OpenCode/Claude/Codex/MCP Client)** | “Know order status”, “Create invoice”, “Update CRM”, “Download monthly report” | `learn` times → Sealed ability called via MCP/Card ≤700 tokens No LLM at each step |LLM calls/run = 0; Tokens per transaction ↓≥90%; Measured success | does not solve open-ended tasks or complex planning |
| U2 | **Internal Operations/Backoffice (RPA Alternative)** | Invoice Entry, Employee Onboarding, Requisition Modification, ERP/CRM Sync | Ev Capability + Policy + Write Approval + Receipt | Employee Hours ↓; Input errors ↓; An immediate audit | does not replace the employee’s judgment in anomalous cases |
| U3 | **Quality and Testing (QA/E2E)** | Log in → Create item → Verify → Download | Register Real interaction → Deterministic verification capability that works in CI with evidence | Reduce flakiness; correction time; Auditable Coverage | Not a substitute for unit/contract tests |
| U4 | **E-commerce (your accounts)** | Check stock/prices/orders, update lists with approval | Periodic reading + deviation alert; Writing with approval and receipt | Monitoring time ↓; Duplicate writing = 0 | Does not exceed CAPTCHA/2FA and does not violate the site terms |
| U5 | **Finance and Payments (Run/Settle)** | Reconcile reports, bank/ERP reconciliation, create order/refund | Read and reconcile; writing at-most-once + reconciliation + receipt | settlement difference ↓; Duality ↓; Audit proof | does not control high-risk writing without a human |
| U6 | **Regulated sectors (health/law/insurance)** | Extracting/updating records within the powers of | Local first, data reduction, encryption, receipt with effect | Audit readiness; Reducing data exposure | is not a guarantee of legal compliance |
| U7 | **Agencies/Small Business (SMB)** | Repetitive tasks across browsers/customer portals | `evifact do` / HTTP / MCP with out-of-the-box templates | Automation cost ↓ from Zapier/custom scripts | No package per site; Maintenance required |
| U8 | **Data collection/research** | Pulling JSON/HTML reports from panels/portals | `learn` Exchanges → Schema extraction → Rerun on new input | Accuracy/determinism; LLM Cost ↓ | Does not exceed rate/term limits |
| U9 | **DevOps/Systems Administration** | Post-deployment browser/API checks, recurring administrative actions | Monitoring/verification capabilities running in CI/CD with receipt | Faster anomaly detection | `sh` Isolated with OS sandbox only (T18) |
| U10 | **Individual consumer/developer** | “Repeat this action in my browser” (report, hold, follow, input) | Evifact plugin learns from the user's browser; Custom Evifact file | speed; Local privacy | Not full automation for all of the web |

**A common pattern for all successful scenarios:** **repeated** interaction** + **declared parent/host domain** + **verifiable result** + **clear error value**.
**Common failure mode:** A one-time task, a site that refreshes the interface weekly, a target with no known origin/host, or no-human writing.

### 3.1 Complete flow example (U1 + U2): Invoice in an accounting system

1. The user displays the action once in a browser with the Evifact extension (`learn`); Any `POST` is intercepted and recorded as “writing intent” without transmission.
2. `evifact learn` builds draft Ev + traces `net:api.example/invoices` + `session:erp` + nodes `requires(amount>0, currency)` and `ensures(invoice_id)`.
3. `verify --claim standard` returns 73 attempts in sandbox/fixture: LB95≥0.95; clean replay by session; 5 holdout.
4. `seal` signs the manifesto and stamps the fingerprint; The card shows Ev ≤700 tokens.
5. The agent later calls `evifact_run` with new input: **0 LLM call**; The policy is achieved; Writing requires context-bound approval (nonce + TTL) and displays the user “Create an invoice #… for the amount… for…”.
6. After user approval: `dispatching` is installed with fsync, sent once, the result is recorded; When interrupted, `unknown` remains and is reconciled by reading — **No second transmission**.
7. Report to user: “0.4s time, 0 tokens, receipt #…, 0 duplicate submission.” This is the measured value not the logo.

## 4. How to make it usable in most projects (adoption architecture)

### 4.1 Five gates that every new user must pass

| The Gate | The Goal | How to achieve it | A common failure to avoid |
|---|---|---|---|
| B1 Install | ≤ 2 minutes | 1 binary `evifact` No Node/Account; `evifact init` | Complex toolchain/browser installation |
| B2 Binding | ≤ 2 minutes | Add Evifact with a click or a custom Evifact file; Association with QR/File | Manual CDP setup or secrets on the command line |
| B3 First ability | ≤ 10 minutes total | `learn --dry-run` → `verify` → `seal` to perform a simple read | Require the user to type Ev manually |
| B4 First integration | ≤ 10 minutes | `evifact mcp --print-config` or `serve` or CLI/SDK | Documentation starting with internal details |
| B5 First measured value | ≤ 24 hours | Report: Cost/Run, Tokens, Success LB95, Recovery Time | “Cool Feature” No Number |

### 4.2 Integration Patterns: Meets the project where it is

| Project type | Preferred integration style | Capabilities offered | Note |
|---|---|---|---|
| MCP supported agent/assistant AI | **MCP server** (`serve`/stdio) | `find_context`, `describe`, `run`, `status` | single deck; Cards ≤700 tokens; OutputSchema |
| Proxy/Script/CI | **CLI** (`evifact do`/`run`) | JSON/NDJSON output + receipt | No runtime dependency |
| Application/SaaS/Backend | **Local HTTP/OpenAPI** or SDK | REST endpoints with loopback token | No mandatory cloud |
| n8n/Zapier/Workflow | **HTTP** via `serve` or CLI step | Read first then write capabilities | No need to add Node |
| User browser | Add Evifact + daemon | Learn/run with user session | handoff for 2FA |
| QA/CI | CLI in the pipeline | Verify/replay/watch | local fixtures |

### 4.3 Ten engineering rules that make it “work in most projects”

1. **Value before clues:** After the first run `evifact` displays a saving report (tokens/time/success/duplicate transmission) = 4 numbers that the manager understands.
2. **API before the browser, and the browser when needed:** The same ability prefers `net` if there is a declared API; Browser for non-API actions; This reduces fragility and maintenance.
3. **Zero Ev writing for normal user:** Generation from `learn`/HAR/OpenAPI then human review; Ev for applicants only.
4. **Compatible with existing (import/export):** `learn --from har`, OpenAPI import, MCP/OpenAPI/SDK export; We do not ask you to abandon your tools.
5. **Guided self-repair:** `watch` detects deviation and suggests partial relearning; `status` `next` displays one for each problem.
6. **Default Security:** Read-only by default; Writing requires `allowWrites` + policy + consent; `--yes` does not exceed high risk.
7. **Real sessions:** `session_required` Explicit tagging; A capacity that requires a session and is not sold as “clean”; Handoff session renewal does not store raw cookies.
8. **Respect the site:** Do not bypass CAPTCHA/stealth; challenge detection = handoff; modified limit; It is documented that the use is authorized by the user.
9. **Real lightness:** `minimal` no daemon/modem; Separate cargo features (`http`, `browser-cdp`, `daemon`, `sqlite`, `wasm`); No Node runtime.
10. **Portability:** `.evifact` 1 package (manifest + bytecode + card) + optional registry; The team shares capabilities internally even without a cloud.

### 4.4 Capacity Distribution and Reuse (Network Engine)

- **Capability Packs:** For each domain 10–30 common capabilities (ERP/CRM/stores/banks/government portals/mail) are published signed; The user installs the package and then learns the differences.
- **Incremental registry:** Start local (`local`) → Team packs (`organization`) → Global (`community` no documented replay) → `replayed` after quarantine (ADR-0030/0032); Don't wait for the registry to provide value.
- **Cross-site reuse:** Generalization from **form** (API/schema/contract) not from name; What shares the flow shares the template; What is different is taught.

## 5. Real barriers to live use (Register R01–R22)

> These are not theoretical flaws; Each obstacle alone is capable of thwarting adoption. “Evidence” is what convinces or rejects.

| # | The obstacle | Why is live use prohibited | The commercial impact | The solution/action | The stage | Evidence of success |
|---|---|---|---|---|---|---|
| R01 | **Neither code nor installable product** | Value cannot be tried; All documents are promises | No trust, no adoption | **Vertical Slice** In 2-4 weeks: `learn→verify→seal→run` on 1 reading task + 1 API | Immediately | 5 users complete R3 |
| R02 | **No performance/reliability measurements** | “Fast and reliable” No number kills trust | No commercial contract | Measurement on reference hardware + Wilson/pass^k + public report | M0–M2 | `BENCHMARKS.md` Restartable |
| R03 | **Unclear who is buying and why** | Team may build evidence that no one pays for | Product with no market | Sell the result (cost/operation, secure writing, auditing); Evidence is a trust enabler; Specific ICP segment (§8) | Before M0 | 5/8 Partners sign pilot |
| R04 | **Setup friction (add/profile/association)** | The first 10 minutes decided to adopt | Losing 70%+ of testers | `evifact init` + QR + profile ready + no-write demo mode | M1–M2 | 4/5 users First read ≤10 minutes |
| R05 | **Chrome/MV3 behavior is experimentally unresolved** | Browser bridge may crash on first build | Live rendering fails | spike Chrome/Edge/Brave/Firefox in M0/M1; Custom File + Add + BiDi; No claim without measurement | M0/M1 | Matrix report + ADR updated |
| R06 | **Change locations/APIs (drift)** | Capacity becomes `stale` and turns into continuous maintenance | Maintenance cost eats away value | watch + drift rating + partial relearning + `status/next`; LB95 declared; freeze/refresh with approval | M3 | Implant DOM/API changes: ≥95% detection; MTTR measured |
| R07 | **Authentication (2FA/SSO/Session Expiration)** | Cannot be automated What stops at challenge | Abort and fail writes | handoff task position; `session_required`; political renewal; No storage of raw cookies | M2–M3 | Resume after 2FA without losing step |
| R08 | **Legal/site terms/anti-bot** | A project that may be accused of violating the terms | Legal/reputational risks | Authorized by the user; No CAPTCHA/stealth bypass; modified limit; handoff; Legal review before 1.0 | Ongoing | Overlap testing: Challenge → handoff no override |
| R09 | **Ev language means a learning curve** | The general public will not write a language | Slow adoption | `learn` generates Ev; `describe`/Studio for display; `run` Doesn't require seeing Ev; Ev for applicants | M1–M2 | 0 Writing Ev is required for the first ability |
| R10 | **Cross-platform browser engine cost** | Each browser/system doubles testing | Wasted time and engineering | Start Chrome/Edge on Windows/Linux; Firefox BiDi later; Safari out 1.0 | M2 | matrix 2 browser x 2 system at v0.5 |
| R11 | **Strong, compact competition** | Playwright/Stagehand/Browser Use/Codex/n8n is improving rapidly | “Why you?” | Differentiation: Imperative No LLM + Policy/Secure Writing + Signed Receipt + Local/Light; Integration instead of substitution | Permanent | Comparison §3/`20` Updated; An experience that exceeds a stated standard |
| R12 | **They don't need it for rare tasks** | Evifact value requires iteration | Smaller market than “All Projects” | Aim for a frequency index of ≥100/month/capacity; Measure each customer's ROI | before M0 | ROI>(cost per usage) in pilot |
| R13 | **Chicken's egg: a registry without capabilities** | No network is worth it without demand | Slow deployment | Local values that do not depend on the registry + first packages from our team + manufacturing partners | M2–M4 | 3 packages published/used |
| R14 | **Trust/Reputation/Mark/Licensing** | Enterprises don't adopt a tool without a license/security/signal | Reject purchases | Apache-2.0 + SECURITY.md + SBOM + Signature + Check tag and package name before launch | M1/M4 | External security review before launch 1.0 |
| R15 | **Enterprise Requirements (RBAC/SSO/Monitoring)** | Tool may be operationally rejected | Loss of | multiple user trades in `serve` later; Export OTLP/W3C trace; `policy` Institutional; No virtual telemetry | M4 | Institutional checklist |
| R16 | **Lightness not measured** | Weak devices Declared goal | Vision discrepancy | Measure ref-low/ref-arm; Separate cargo features; CI Gates | M1 | Numbers ≤ Targets `16` |
| R17 | **Multi-user/team use** | One user just trying it out | Slow to scale | Start as an individual; Then project/team (shared policy, internal registry) | M4 | 5-person team experience |
| R18 | **Responsibility for failure when writing** | Who bears the damage if writing fails? | Legal concerns | at-most-once + consent + receipt + `unknown` + reconciliation; No promises of compensation; Declared limits | M1/M3 | 0 accident record in pilot; Cutting scenarios succeed |
| R19 | **Sensitive data in evidence** | Clients afraid to upload screenshots/texts | Security withholding | CAS encrypted + crypto-shredding + reduction + 0 raw evidence in context + 30 day retention | M1 | Passes deletion/encryption test |
| R20 | **No business model/pricing** | May remain a hobby project | Sustainability | Free OSS core + post paid teams/registry/corporate auditing; Does not affect v1 | M4 | first 3 paid customers after pilot |
| R21 | **Capacity ≠ Product: True for one site only** | User wants “everything” and gives up | Disappointed | Capabilities packages + import path; clarifying boundaries; Circular strength is measured in circular | M2/M4 | 3 different locations/flows, conditioning ≤? Minutes |
| R22 | **Any early security error kills trust** | Security/evidence project is unforgiving | Product death | threat model + attack tests + fuzz/Miri/Kani + responsible disclosure + audit | Continuous | 0 critical vulnerabilities in audit |

## 6. Proof of feasibility: falsifiable hypotheses and declared experiment

> “Proof” of the future before construction is impossible; What is possible is to **design a falsifiable experiment** so that if the value is fictitious, we can show it quickly and at the lowest cost.

### 6.1 Hypotheses (H1–H8)

| # | Hypothesis | Measure | Minimum threshold for success | Method/sample |
|---|---|---|---|---|
| H1 | Deterministic operation reduces operation cost/tokens | LLM/operation calls; tokens/process; $/1000 run | LLM=0; Tokens ↓≥90%; Cost ↓≥80% | Same quests: LLM agent vs. Evifact ability (≥5 quests x 20 runs) |
| H2 | Power is reliable on a stated sample | Wilson LB95 + pass^k | `smoke` 20/20; `standard` 73/73 → LB95≥0.95 | Isolated verification experiment on a real fixture/environment |
| H3 | Adoption is easy | Time to first reading ability | ≥4/5 new users ≤10 minutes | 5–8 users with no prior training |
| H4 | Deviation quickly detected | Implanted changes detected; MTTR | detection ≥95%; Fix ≤30 minutes for simple action | injection of DOM/API/language/viewport changes |
| H5 | Writing is safe | Unauthorized/duplicate writing incidents | 0 in 1000 sim seeds + 30 attack tests | `ev-sim` + attack set + harness idempotency |
| H6 | Context Cheap | Card Tokens/Result | Card ≤700; Score ≤800; 0 raw evidence | A set of real Arabic/English texts/codes |
| H7 | The lightness is real | Volume/start/RSS | Within targets `16` | ref-low/ref-arm, hyperfine/RSS |
| H8 | Generalization is useful | Success rate on new inputs/languages/environments | ≥95% LB95 on generalization group or tag `limited` | 73/73 on various inputs |

### 6.2 Comparison design (before/after/alternative)

For each of 5–8 real-world tasks, run three paths on the same input and environment:
- **A — Raw LLM Agent** (same model/tools) No Evifact.
- **B — Traditional script/tool** (Playwright/handwritten API request).
- **C — Evifact ability** (learned/sealed).

Record for each path: success/failure (with rating), tokens, cost $, time, number of steps/retries, number of human intervention, write incidents, repair time after a planted change, size of evidence.
**Methodological note:** C is no faster to learn than B (two setups are needed), but C does assume its superiority in: **lower running cost, higher long-term success, manuals, writing policy, and iteration across tasks** — these are measured, not claimed.

### 6.3 Decision Gates (Go/Pivot/Stop)

| The portal | When | If it fails |
|---|---|---|
| **G-Value** | After mini-pilot (4–6 weeks) | If ≥50% cost/time savings are not achieved or security value is not paid for → reselect the SIM or stop |
| **G-Trust** | On first write test | Any policy bypass/secret leak/duplicate submission = **No write in v1** and redesign |
| **G-Usability** | After 5 users | <4/5 Within 10 minutes → Simplify onboarding before any new feature |
| **G-Perf** | After M1 | Lightness budget overrun >20% → ADR and simplification No silent overrun |
| **G-Legal** | Before any public release | Unresolved ToS/privacy risks → Limit use to authorized + handoff |

### 6.4 90-Day Plan to Prove Value (Post Implementation)

| Week | Work | Provable Output |
|---|---|---|
| 1–2 | Vertical Slice: `evifact init` + API/single browser + `learn→verify→seal→run` on one read | 3-minute live demo works without LLM |
| 3–4 | Measure: Wilson 20 and 73, cost/time vs proxy, report `BENCHMARKS` | Replayable number sheet |
| 5–6 | MCP/CLI + Ev Card + first 5 users | 4/5 ≤10 minutes; 3 abilities |
| 7–8 | write fail-closed + `ev-sim` + | 1000-seed attack set without breach; 0 violations |
| 9–10 | pilot with 3–5 partners on their real missions | scorecard for each partner (`templates/pilot-scorecard.template.md` template) |
| 11–12 | Analysis, G-Value/G-Trust/G-Usability, expansion or contraction decision | Decision Document + Plan Version 0.2 |

## 7. Unit economics: How interest is translated into numbers

**Equation of monthly value for a recurring transaction:**
```text
Value/month = N × (Agent_Cost − Evifact_Cost) [Run Savings]
           + N × ΔSuccess × FailureCost [less failure]
           + saved_employee_hours × hourly_wage [time]
           +weighted_losses_avoided [risks; It is calculated once and is not doubled]
           − Capacity_maintenance − Licensing/operating_cost
```

### 7.1 Hypothetical calculation examples (with stated assumptions — not promises)

| Scenario | Assumptions | Calculation | Monthly value |
|---|---|---|---|
| **A — AI Team** | 50,000 runs/month; Raw LLM Proxy $0.20/run; Evifact $0.001/run; Maintenance $500 | 50,000×(0.20−0.001) = $9,950 − $500 | **≈ $9,450** |
| **B — Manual Operations** | 8 employees x 2 hours/day Repetitive tasks x 22 days x $30/hour; 70% automation; Maintenance $800 | 8×2×22×30 = $10,560; 70% = $7,392 − $800 | **≈ $6,592** |
| **C — Duplicate/write error** | 10,000 operations/month; 1% requires manual intervention at a cost of $200; Evifact Reduce Preventable Failure 50% | 10,000 x 0.01 x 200 = $20,000; ×50% | **≈ $10,000 exposure avoided** |

### 7.2 Industrial context (not attributed to Evifact)

- IBM 2025: Average data breach loss **$4.44M** globally and **$10.22M** in the US; **97%** of those exposed to an AI breach lacked proper access controls; Heavy security automation saved **$1.9M** and **80 days** (Source §11).
- Gartner 2025: **>40%** of agentic AI projects will be canceled by the end of 2027 due to cost, unclear value, and weak risk controls (Source §11).
- **Sales Conclusion:** Evifact is not an “all-loss insurance”; It is a **machine that reduces operating costs + reduces writing errors + produces manuals**; These are exactly the three that are mentioned as reasons for failure/loss.

### 7.3 Initial pricing model (hypothesis not decision)

- **Core Free OSS (Apache-2.0):** CLI, VM, Learn/Verify/Stamp/Run, Local MCP — their full individual value.
- **Postpaid (after verification):** `serve` Multi-tenant, registry/enterprise packages, RBAC/SSO policies, extended audit/retention export, SLA support.
- **Willing to Pay Standard:** Team originally paying ≥$500/month for API LLM or maintenance employee/script, needs proof/policy.

## 8. First slide and expansion (Beachhead then Expansion)

- **Senior ICP (suggested):** Teams of 5–200 people building agents/in-house automation on top of browsers and repetitive APIs (operations, e-commerce, finance/insurance), and have pain points in: agent failure, token cost, or need for write validation.
- **Buyer:** Team Leader/Platform Engineer/Operations Manager; **Daily User:** AI agent or analyst.
- **Wedge:** “Teach a procedure once; Call him an MCP/CLI without an LLM with a writing and receipt policy.”
- **Export/Expansion:** Capability packages for each domain → Team registry → Organization.
- **What we're putting off from v1:** OS UI fallback, Safari, visual Ev editor, WASM, full Studio, virtual template assistant, multi-user, active global registry — all not decided before G-Value/G-Trust is proven.

## 9. Ten decisions that make the project “extremely powerful and useful”

1. **Vertical slice runs before any expansion** (`ADR-0037`): No new feature until `learn→verify→seal→run` is proven in practice.
2. **Measurement always visible** (`ADR-0038`): Each tag/ad has a `trials/‌LB95/pass^k` and a savings report.
3. **Value before ideals:** By default Evifact runs modelless, registryless, and cloudless.
4. **No high-risk humanless writing**, and no blind retransmission after `unknown`.
5. **Import then Excel:** MCP/HTTP/CLI/OpenAPI/HAR then incrementally optimize; We do not require replacement of tools.
6. **Absolute truthfulness in claims:** No “formally verified”, no “exactly-once”, no “99% of 20 attempts”; The limits of §10 are stated.
7. **Security is a benefit, not a burden:** Every R22 barrier is managed with attack testing and auditing, not a logo.
8. **Lightness fixed by measurement** at `ref-low`/`ref-arm`; Heavy features behind flags.
9. **Repairability and Diagnostics:** `status` + `next` + watch/drift + error messages ≤150 tokens.
10. **Early design partners:** 5–8 real users testing on their tasks rather than on a demo.

## 10. What Evifact won’t do (boundaries that protect credibility)

- Will not solve open/creative tasks without a model or human.
- We will not guarantee “exactly-once” or final validity via a third party.
- CAPTCHA/2FA/fingerprinting/stealth will not bypass or violate the terms of the sites.
- “sandbox” will not be guaranteed on a system that does not support isolation (declared `unavailable`).
- It will provide zero maintenance; Provides faster and cheaper maintenance and manuals.
- It will not prevent every leak/hack; Reduces a defined area and leaves documented boundaries.
- Performance will not be proven until measured against reference hardware.

## 11. Sources

- IBM Newsroom (2025-07-30): *IBM Report: 13% Of Organizations Reported Breaches Of AI Models Or Applications, 97% Of Which Reported Lacking Proper AI Access Controls* — `https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls` (average loss $4.44M/$10.22M and saving $1.9M/80 days).
- Reuters (2025-06-25): *Over 40% of agentic AI projects will be scrapped by 2027, Gartner says* — `http://www.reuters.com/business/over-40-agentic-ai-projects-will-be-scrapped-by-2027-gartner-says-2025-06-25` (and Gartner statement: `https://gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027`).
- Internal sources: `16` lightness and verification; `18` Unified Resolution; `19` defaults; `20` Gaps; `21` Technologies; `ADR-0023` (Wilson), `ADR-0025` (at-most-once), `ADR-0037/0038` at `12`.
