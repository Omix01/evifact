# 25 — Value Stress Test: Weak Spots, Intense Questions, and Answers to the Best Projects — and Exactly Where Value Breaks

> **Purpose:** Explicit adversarial testing of the Evifact plan before writing any code: **Where can the value fail** (not just the technical)? What intense questions must we answer? What practical answers can we extract from **the best existing projects and standards**?
> **Status:** December 2026; No-code schematic analysis. External facts based on `21`–`23` and its sources (December 2026); Every Evifact number or limit here is a **hypothesis for measurement** 🔵 not a promise.
> **Relationship:** Expands `22` (barriers R01–R22, assumptions H1–H8, gates G-Value/G-Trust/G-Usability/G-Perf/G-Legal), `20` (gaps), and `21` (technologies); `ADR-0044` is activated in `12` (Value Fragility Testing Gateway and Continue/Stop Criteria).

## 0. Brief ruling first

**Evifact is not often killed by a technical weakness; He is killed by three value equations:**
1. **Frequency x Error Severity**: If a task is rare or a cheap error, learning/maintenance is more expensive than the benefit.
2. **Total Cost of Ownership (TCO)** vs. cheaper alternative: live script/API, n8n/Zapier, modern browser/desktop agent, or even a cheaper LLM model.
3. **Confidence of use**: If the setup is >10 minutes, each type has a long wait for human approval, or the manuals are not read by anyone, operational value evaporates.

**Most Valuable Point Now (Green):** Repetitive, high-error processes in **API/browser** Within an organization/team, you need **imperative + secure typing + auditable receipt**, such as: invoice/order synchronization, recurring reports, backoffice entry/update, price/inventory monitoring, repetitive CI/deployment tasks.
**Weakest Value Points (Red) now:** One-off/creative/exploratory tasks, simple one-shot calls for which one SDK or MCP tool suffices, registry as a market from day one, selling “Ev language” or “evidence registry” as a standalone product.

## 1. Value Equation and Equation Limits

$$\text{Annual net worth} = R \times N \times \big(t_{saved}\cdot c_h + p_{err}\cdot c_{err}\big) - \big(C_{learn} + C_{maint} + C_{review} + C_{infra}\big)$$

| Symbol | Meaning | Note |
|---|---|---|
| \(R\) | Repetitions per year for capacity | Hypothesis `22` R12: Target ≥100 runs/month/capacity |
| \(N\) | Reliability factor: The percentage of runs that succeed without human intervention | decreases with drift/2FA challenges |
| \(t_{saved}\) | Human time saved per run | Measured against baseline Not guessed |
| \(c_h\) | Hourly cost (salary/opportunity cost) | By client |
| \(p_{err}\cdot c_{err}\) | Error frequency x cost | Includes fines/correction/reputation |
| \(C_{learn}\) | Cost of first learn/verify/seal | Time + LLM tokens + Review |
| \(C_{maint}\) | Annual maintenance cost (drift/refresh/relearn) | Largest item usually overlooked |
| \(C_{review}\) | The cost of human approvals/checking | increases with sensitive writing |
| \(C_{infra}\) | Store/playback/registry if used | Often local ≈ zero |

**Break-even limit:** \(R_{\min} \approx \frac{C_{learn}+C_{maint}}{N\cdot(t_{saved}c_h + p_{err}c_{err})}\).

**Illustrative examples with stated assumptions (not measurement):**

| Scenario | Frequency | Time Saved | Expected Error | Estimated Net Annual | Judgment |
|---|---|---|---|---|---|
| Frequent API report for | team 20/week (1040/year) | 5 minutes | Low | Clearly positive (4h learning + 8h maintenance) | **Green** |
| High Error Invoice Sync | 100/month (1200/year) | 10 minutes + error 0.5%×$200 | High | Very positive if determinism holds | **Green** |
| Weekly Personal Quest | 1/week (52/yr) | 3 minutes | Low | Negative After Learn/Maintenance Cost | **Red** |
| One simple API call | Any | Seconds | Low | One cheaper SDK/MCP tool | **Red** |

> 🔵 Guideline: **Do not build Evifact capacity unless \(R\ge100\)/month or \(p_{err}c_{err}\) is large enough to justify learning and maintenance**; This is measured in the pilot.

## 2. Weak spots detected (W01–W22)

| # | Weakness | Why does it kill value | Severity | The signal/evidence | The proposed fix | The falsification test |
|---|---|---|---|---|---|---|
| **W01** | **Recurring market is smaller than “all projects”** | Exploratory/creative tasks are more numerous but out of scope | 🔴 Critical | `22` §1 Requires redundancy + determinism + error cost | Narrow ICP slice first (backoffice/reports/sync) then Expand | if 5 trials do not achieve ≥5 uses/week ⇒ Change chip |
| **W02** | **The cost of learning may exceed the benefit** | `learn` On a complex context (sessions/2FA/navigation) that takes time | 🔴 Critical | R04 (first 10 minutes), R09 | LM-assisted learning + 1 reading ability first + setting ≤10 minutes | Measure the time of the first ability sealed for 5 users |
| **W03** | **Maintenance drift may eat ROI** | Every site/API change = relearn/verify/review | 🔴 Critical | R06 | `watch` + early detection + partial relearn + `status/next`; Announced maintenance limit | Monthly drift rate x repair hours |
| **W04** | **Desktop/browser agents are improving rapidly** | “AI fails to iterate” may become weaker as models improve | 🟠 High | R11; Playwright/Stagehand/Codex/wave from browser agents | Differentiation: None LLM in operation + determinism + writing security + delivery + local lightness; Complementarity, not substitution | Announced benchmarking (same task/model) every 3 months |
| **W05** | **Ev language may be an adoption barrier** | User/Team will not learn new language | 🟠 High | R09 | Ev hidden behind `learn`/`call`/`do`/MCP; No Ev writing required for normal use | 0 Ev writing required for first 3 abilities |
| **W06** | **Approvals friction is killing writing automation** | Human approval per write = no real time savings | 🔴 Critical | R03/Policy ADR-0026; IBM Incident Cost | Risk scaled approvals + scope/budget limited pre-grants + sandbox/canary | Measure approval wait time and number of automatically approved writes |
| **W07** | **Evidence record may not be consumed by anyone** | Readerless storage/signature = worthless cost | 🟠 High | ADR-0023/0032; Audit software doesn't pay for the tool alone | Link receipt to output: Reduce payment duplication, speed up investigation, prove audit, export CloudEvents/OpenAPI | If no receipt is exported/read in 5 experiments ⇒ Redefine value |
| **W08** | **Register is a two-sided market with no early demand** | Not enough capacity/users; Early retinal failure | 🟠 High | R13 | Local first; registry after proving an individual value; Initial packages from the team/partners | 3 packages used before investing in the market |
| **W09** | **Breadth of standards threatens depth and quality** | MCP/A2A/gRPC/SCIM/AsyncAPI… are all maintenance and testing surface | 🟠 High | `23` §5–§8; G1–G13 | M0–M1: HTTP/OpenAPI 3.1/webhooks only; Every transformer goes through compliance and feature testing | Every new transformer proves a real customer need before it's built |
| **W10** | **Rust kernel + new language = smaller contributor environment** | More TS/Python developers; Suggestion and improvement barrier | 🟡 Medium | SDK/Studio/Registry/TS package in `PROJECT_STRUCTURE` | Thin SDKs + MCP/OpenAPI + TS documentation/examples; Rust for the kernel only | First time External Pull Request |
| **W11** | **Token Savings/Performance Unproven numbers** | Unmeasured “faster/cheaper” loses credibility | 🟠 High | `16` Unmeasured targets; R02 | Local counters for tokens/time + A/B with the same model + `BENCHMARKS.md` | No marketing claim before reproducible measurement |
| **W12** | **User Device Threat Model (Sessions/Secrets)** | 1 breach = reputation/liabilities; Organizations fear local storage | 🟠 High | R14; OWASP LLM Top 10; IBM Report (97% no AI access controls) | Session references No values; OS keys; encryption; revision; No telemetry by default; External review before 1.0 | Penetration testing/independent security review |
| **W13** | **`unknown` Human reconciliation is an operational cost** | Write interruptions require manual checking; “Automation Failure” may be considered high | 🟠 High | ADR-0025; R06/G06 | Automatic reading reconciliation where possible + `next` clear + receipt plate + training; True: No exactly-once | Measure the proportion of `unknown` that resolves automatically |
| **W14** | **Cross-platform distribution and signing is a huge burden** | SmartScreen/notarization/firewall/versioning may delay adoption | 🟡 Medium | R10/R16; Multiple OS | Windows/Linux first; Signature/CI cross-platform; Declared support matrix; Safari out 1.0 | time first clean install on all OS |
| **W15** | **Measurement bias in pilot** | Enthusiast experiences + self-reported numbers = wrong decision | 🟠 High | G-Value/G-Trust in `22`; H1–H8 | Codified pre-start baseline + automatic meters + advance stop criteria | Independently reviewable pilot report |
| **W16** | **Dilution from Embedded Platforms** | Browser/OS/Proxy/MCP Tool may swallow “Call Capacity” | 🟠 High | WebMCP/Chromium; MCP/A2A is evolving; R11 | Competition on **capability layer/portable evidence across vendors** not on access to the tool; Integration with MCP/WebMCP (beta) | Any view/agent that actually imports Evifact capabilities |
| **W17** | **Pre-Product Planning Bloat** | 25 documents and 44+ ADR no code = slow and frustrating | 🔴 Critical | R01; ADR-0037 Vertical slide | requires documents to be frozen after the slide; Time 2–4 weeks; No ADR except for a real obstacle | The first working SIM before any new feature |
| **W18** | **Buyer/Budget Ambiguity** | Who Pays? Ops/Finance/Security/Eng? One letter does not sell to all | 🟠 High | R03 | One letter: “High error repetitive processes + audit evidence”; Sell ​​the result, not the language; ICP in `22` §8 | 5/8 Partners sign paid/binding experience |
| **W19** | **Improved models/reduced tokens may reduce pain** | If a cheap proxy is 95%+ reliable then why Evifact? | 🟠 high | trends agents/models; pass^k | Value remains: ensure determinism/impact/audit/policy and tokenless replay; Measure on repetitive tasks | Reassess the “cheaper model” threat every quarter |
| **W20** | **Legal/Terms of sites and anti-bot** | Project may be legally rejected or banned | 🟠 High | R08 | Official API first; No CAPTCHA/stealth; rate limits; legal review; User ownership of the ability | Legal review before 1.0 and denial of overrides |
| **W21** | **Private vs. collective learning** | No telemetry = slower learning of defects; Telemetric = loss of trust | 🟡 Medium | “No telemetric by default” in `22` R15 | Local user analytics + optional anonymous measurements only + no data/secrets | Explicit consent and voluntary participation |
| **W22** | **Isolation variation between systems** | A security gap on an unsupported OS that may prevent write capabilities | 🟡 Medium | T18 (`ev-sandbox`); R10 | announce `enforced|unavailable|unverified` and turn off unprotected power; Support Matrix | Physical isolation testing on each supported OS |

## 3. Intensive questions (Q01–Q40) and answers from the best projects

> **How to read the table:** “The answer from the best project” is the lesson learned from the practice of that project/standard as we documented in `21`–`23`. The “meaning of Evifact” defines what we should determine/measure; If the aforementioned risk is not achieved.

### a) Value and market (Q01–Q08)

| # | The question | The answer from the best project/practice | The meaning of Evifact (and the danger if we do not improve) |
|---|---|---|---|
| Q01 | Who actually pays and why? | **Stripe/Temporal/Google SRE:** People pay for the reliable outcome (reduced error/cost/time, auditability) not the language/tool ​​| Sell “High Error Repetitive Processes + Secure Writing + Receipt” for Ops/Finance/Security; Selling the logo “Ev language” = no buyer |
| Q02 | What is the lowest iteration worth building capacity? | **SRE/automation break-even:** Automation is due when savings + cost of error exceeds cost of learning and maintenance | Goal ≥100 runs/month or high cost of error (`R12`/§1); Below that: SDK/LLM directly |
| Q03 | What is the cheapest alternative to the task? | **Stripe API/Zapier/n8n/Script:** A direct API call + scheduling is enough for simple | If the task is a single call or a simple transformation, do not sell Evifact; Compare ROI explicitly |
| Q04 | Does the user bear the preparation? | **Chrome 136:** Remote playback on the default file is not available; Requires a custom profile or add-on, with setup cost | First 10 crucial minutes (`R04`): ready-made file/add + read only first + no writing |
| Q05 | Is evidence an independent value? | **TUF/Sigstore/NIST/ISO Audit:** Evidence is purchased for a specific audit/investigation/dispute need, not as a record per se | Link the receipt to a payment incident/dispute/audit/recurrence; Record without reader = cost |
| Q06 | Is the registry a condition for the value? | **TUF/OCI/ORAS:** Reliable distribution becomes essential when capabilities are shared across teams/businesses, not for the individual user | Local first; registry in M2–M4 after request; Avoid the chicken-and-egg trap (`W08`) |
| Q07 | Are we targeting exploratory missions? | **CaMeL/Agents LLM:** Exploration/Creativity The field of agents; Is their protection better than their inevitability? | is explicitly out of scope (`22` §1); No marketing “everything” |
| Q08 | What is the northern value index? | **SRE/Stripe:** Hit indicators (Used/Reliable results) No absurd indicators (Downloads/Stars) | North Star Suggested 🔵: **Number of successful sealed runs reused per week** + Cost/Tokens saved |

### b) Reliability and Feasibility (Q09–Q16)

| # | Question | Answer from best project/practice | Meaning of Evifact (and danger) |
|---|---|---|---|
| Q09 | How do we guarantee an inevitable reboot as code/capacity changes? | **Temporal:** Deterministic kernel + explicit releases/migration + no time/network logged; **FoundationDB/TigerBeetle:** Deterministic emulation and fault injection | Small, deterministic Ev kernel, non-modifiable copy sealed capabilities, `ev-sim` mandatory for every write/restart path change |
| Q10 | What is the most difficult engineering part? | **Chrome 136 + MV3 + Playwright:** File/extension identification, SW status and actionability; Chrome restricts default file automation | Browser is the biggest risk (`R05`/`R07`/`R10`); M0/M1: HTTP then browser; spike customers before any promise |
| Q11 | How do we deal with changing websites/APIs? | **Playwright/Temporal:** Select the state and wait state, not sleep; **SRE:** Error/alarm budget | `watch` + drift classification + partial relearn; The monthly drift exceeds a capacity limit of ⇒ `stale` and is not used for writing |
| Q12 | How do we prevent double writing permanently? | **Stripe:** `Idempotency-Key` with safe retries; But the third party may not support | at-most-once + state machine + `unknown` + reconciliation; Not exactly once; Test outage after transmission before ack (`ADR-0025`) |
| Q13 | How can we trust that the code/bridge is correct? | **FoundationDB/TigerBeetle:** Intense simulation/randomization; **Firefox/rust:** Kani/Miri/fuzz/mutants (`21` T17) | CI gateways are mandatory; No merge with secure path change without pruebas; The limits of honesty in `reliability_lb95`/`pass^k` |
| Q14 | Can we really stay light? | **Rust drivers and CLI drivers:** One binary with no Node running; But performance is measured not claimed | committed to measuring `16` in CI; mode `minimal`; Node only for SDK/Studio/Registry |
| Q15 | How do we ensure that the standards are correct and not invent them? | **OpenAPI/AsyncAPI/CloudEvents/W3C/MCP/A2A:** Official specification + conformance tests | G1–G13 tests + mock servers; No adapter without matching package; Start with just two standards |
| Q16 | What if isolation is not available on the OS? | **Landlock/seccomp/AppContainer/Seatbelt:** Different capabilities for each system; Not identical | `ev-sandbox` probe declares `enforced|unavailable|unverified`; Unprotected capacity is not written (fail-closed) |

### c) Economy and maintenance (Q17–Q22)

| # | Question | Answer from best project/practice | Meaning of Evifact (and danger) |
|---|---|---|---|
| Q17 | What is the cost of capacity per year after construction? | **Stripe/Temporal:** The real cost in maintenance, documentation and compatibility is not in the first release | Enter `C_maint` in the ROI model; Goal: ≤2 hours/quarter/capacity, otherwise redesign the capacity |
| Q18 | Who maintains capabilities? | **TUF/Sigstore:** Ownership/Signature/Review required for long-term distribution | Owner of each capability, release signing, `watch` + `next`, deprecated under RFC 9745/8594 |
| Q19 | What is the possible pricing model? | **Stripe (usage) + Temporal (open source + cloud/managed):** Free kernel + enterprise/cloud value | Apache-2.0 kernel; Potential income from Registry/Corporate Policy/SSO/Support/Studio (Hypotheses `22` §7) |
| Q20 | Why would anyone pay for open kernel? | **Open-source infrastructure:** Trust and spread of open source; Pay for Institutional Operation/Commitment/Support | Do not sell user lock-in; Sell administration, compliance, support, certifications, and a private registry |
| Q21 | How do we measure value without violating privacy? | **SRE/Google/IBM:** Local metering + optional bulk reporting | Local counters for token/time/success + `pilot-scorecard`; Do not send values/clues/secrets |
| Q22 | When do we stop or shift? | **Stripe/SRE:** Decisions based on pre-announced indicators | Stop Rules 🔵: G-Value failure (<50% savings), no buyer after 90 days, <2 of 10 repeat users weekly |

### d) Security, trust and law (Q23–Q28)

| # | Question | Answer from best project/practice | Meaning of Evifact (and danger) |
|---|---|---|---|
| Q23 | How do we protect sessions and secrets? | **OWASP/TUF:** Data reduction, key separation, no secrets in registers/commands | References `session:` No cookies; OS keys; encryption; revision; No telemetry by default; External review before 1.0 |
| Q24 | How to prevent command injection/spoofing? | **CaMeL:** Separation of control flow from data + trace contamination; It cost him lower accuracy (77% vs. 84% according to their experiments) | `Data<T>` + `control/data separation` + `model.suggest` isolated; Isolate writing abilities; Do not obey the content of the page/widget |
| Q25 | Does “secure write” mean zero errors? | **Stripe:** idempotency switches reduce redundancy but do not guarantee exactly-once across the network | truthfulness in the contract: at-most-once + state `unknown` + reconciliation + agreement; No absolute promises |
| Q26 | Legality of website terms? | **Chrome/robots/ToS**: Respecting the terms is legally and institutionally important | Official API first; No CAPTCHA/2FA/stealth bypass; user ownership; Legal review before 1.0 |
| Q27 | Is the evidence subject to tampering/deniability? | **TUF/Sigstore/STH:** Signing + hash chain + tamper detecting STH installation/return | Signed receipts and hash fields + optional external STH; There is no claim of “full disclosure” without an external witness |
| Q28 | What about NIST/ISO/GDPR? | **NIST AI RMF/AI 600-1 and ISO/IEC 42001:** Audit and management controls guides; Certification is for the organization, not for the tool | Issue auditable reports/receipts; Do not say “Evifact compliant/certified” without an independent evaluation |

### e) Adoption and the LLM experience (Q29–Q34)

| # | Question | Answer from best project/practice | Meaning of Evifact (and danger) |
|---|---|---|---|
| Q29 | Why use LM Evifact instead of direct MCP tools? | **Code Mode/Rattle:** Single program versus call chain reduces tokens and errors; But a single call is sufficient for MCP | to display `evifact_run` + `call` efficiently; Do not force LM on Ev for a single call; Ev for installation/contracts |
| Q30 | Do the models know the Ev language? | **Agent Skills:** Short description + gradual disclosure + references when needed; **Rattle:** Custom language No trainers Additional cost | Brief grammar reference + `fix` ≤150 + ≤2 repair attempts; No reliance on “prior training” |
| Q31 | How much tokens do we actually save? | **No reliable project verifies your numbers**; Performance figures are measured by (SRE/Temporal) | meters + A/B + `BENCHMARKS`; If the savings is not ≥50% in Al-Tayyar ⇒ stop the message |
| Q32 | What if the model/provider changes? | **MCP/A2A/OpenAI-compatible tools:** Standard layers protect against binding to a model-neutral | provider; Zero model in production; Names/Description/MCP are enough to switch |
| Q33 | What is the meaning of “without errors”? | **SRE/Stripe/TUF:** No serious project promises zero errors; Promises measured risks and fast recovery | 11 layers of defense + stated limits (`24` §5); No “infallible” slogan |
| Q34 | What was the first user experience? | **Stripe test mode/Playground:** Proof before real writing | `init→learn→verify→seal→run` Read in ≤10 minutes, no Ev writing, no keys |

### f) Competition, moat, and strategy (Q35–Q40)

| # | Question | Answer from best project/practice | Meaning of Evifact (and danger) |
|---|---|---|---|
| Q35 | What if browsers/platforms add built-in proxies? | **WebMCP/Chromium:** Announced site tools change rapidly (CG beta draft, `navigator.modelContext` removed from Chrome 152) | Be **integrated** not a competitor: Take WebMCP/MCP behind the flag; Sell the capabilities/portable directories layer via resellers |
| Q36 | What prevents the feature from being imitated? | **Stripe/Temporal/TUF:** Every feature is imitable; The moat is accumulation, reliability, trust, and data | Don't pretend to be impossible; Win by installing: Ev+Guides+Measurement+Converters+Browser+Distribution |
| Q37 | Why Rust + Ev instead of TS? | **Lightweight CLI/rust**: A single Nodeless binary that facilitates distribution/security/lightness; TS is better for SDK/UI | Don't force user to see Rust/Ev; Everything it sees: MCP/CLI/Studio/JSON |
| Q38 | Why not a complete automation platform? | **n8n/Zapier/ERP:** Cheaper to integrate with than replace | Evifact “capability that runs within” their platforms via HTTP/CLI/Webhook/MCP; Don't build a workflow coordinator |
| Q39 | What is the biggest regulatory risk to the project? | **Lean Startup/vertical slice:** Teams that build horizontally before the slice die in adoption (`22`/ADR-0037) | Freeze documentation after `24`/`25`; Build the slide; No ADR except for an obstacle; Shortest delivery time |
| Q40 | What is the success/failure indicator after 90 days? | **Google SRE/Stripe:** Pre-announced trends + error budget + value gate | 🔵: 5 users complete a read, ≥2 abilities used ≥5 times/week, ≥50% savings vs. baseline, ≥1 party consumes receipts, ≥2 are willing to pay; Other ⇒ Pivot/Stop |

## 4. Map of “exactly where the value breaks” (Value Failure Map)

| Slide/Use | Value driver | Where it breaks | Judgment | Least proof required |
|---|---|---|---|---|
| **Recurring Backoffice Automation (Invoices/Orders/Reports)** | Duplication + Costly Error + Auditing | Setup/2FA/Policies + Drift | **Green** (Strongest) | 5 Experiments: ≤30m learning time, ≥5 runs/week, ≥50% savings |
| **High-fault synchronization APIs** | Deterministic + secure write | 3rd party redundancy/no idempotency support ⇒ `unknown` Human | **Amber** | Measuring `unknown`/reconciliation and surface usage |
| **Browser tasks without API** | Access + Behind the scenes | ToS/CAPTCHA/DOM change + Enterprise trust | **Amber** | Drift detection ≥95% + 0 challenge bypass + security approval |
| **Monitoring/Audit/Corporate Compliance** | Receipts + Evidence | Long Sale + Anticipation of ISO/NIST Certification | **Amber→Green** | 1 audit body accepts receipt as material; No certificate promises |
| **Individual Developer/CLI Scripts** | Lightness + Speed | Ev/Setup/Live Script Replacement | **Amber** | MCP/CLI runs first 10 minutes; Talking about “ability” not language |
| **Exploratory/Creative Automation** | LLM Flexibility | Determinism is not its core | **Red** | is out of scope; Don't spend engineering/marketing on it |
| **Single API call/simple transfer** | Nothing beats the SDK | Evifact Extra overhead | **Red** | Don't build an adapter for it |
| **General Registry/Capabilities Market** | Network | Egg and Chicken | **Red Now** | 3 team packs actually used before any market |

## 5. Lessons from the best projects (what we take and what we take note of)

| The project/standard | What it proves in favor of the value | What we take in Evifact | What it warns against (we will not repeat it) |
|---|---|---|---|
| **Stripe** | Secure typing interface + idempotency + test mode + clear documentation/versions sells to developers | idempotency keys, write state machine, preview before writing, error messages with `next` | No underscore «exactly-once»; Do not assume that the server supports the key |
| **Google SRE** | Measured goals and error budget protect trust and stop degradation | SLO/Error Budget/Burn-rate and freeze component change | No SLA/promises before measurement |
| **Temporal** | Separating a deterministic kernel from a long-term format + explicit versions gives reliability | A small deterministic engine + sealed capabilities + explicit migration | Doesn't make the kernel unnecessarily huge/dynamic |
| **FoundationDB / TigerBeetle** | Simulation and fault injection find bugs that regular tests don't | `ev-sim` + VOPR/fuzz/Miri/Kani in CI | Don't call “exhaustive testing” with no measured coverage |
| **TUF / Sigstore / OCI/ORAS** | Reliable distribution and supply chain is a requirement for organizations | Signing/roles/TUF/OCI referrers | No distribution complexity before users exist |
| **CaMeL** | Separating control from data + contamination prevents attacks even at the cost of accuracy | `Data<T>` + isolation `model.suggest` + deny-by-default | Don't claim complete security without attack testing/Prompt injection |
| **Biscuit / Cedar** | Reducable grants and auditable deny-overrides | Context-bound grants/policies/approval | Don't build a complex policy engine before need |
| **Playwright / Chrome 136** | Browser automation is possible, but the fragility/limitations are real and require precise status waiting | Actionability/strict mode/status waiting + profile/add | No “CDP on default user profile” and no stable sleep |
| **Agent Skills / MCP / A2A** | Standard short decks play with any LM and carry a rating | Cards ≤60 tokens, MCP tools, A2A instances | No dependency on draft (WebMCP) and no pre-order market |
| **Rattle** | The idea of “contracts/verification before execution” is real value | Contracts + L0–L4 + explicit TCB | No AnTT/dependent types and no “formally verified” claim |
| **IBM / Gartner (2025)** | 13% of breaches due to AI, 97% of breaches without proper AI access controls; >40% agentic projects may be canceled by 2027 | Security/Governance/Evidence Condition of Acceptance Not Addition; Start with a clear value segment | Don't build a horizontal presentation with no proven value |

## 6. Immediate decisional fixes (proposed and approved in M0)

1. **first single value slice**: redundant backoffice/report/sync API (no browser in first slice); If the value is not proven here, do not generalize.
2. **ROI gate is mandatory before building any capacity/converter**: Table §1 with measured/declared figures; If \(R<100\)/month and the error is cheap ⇒ reject.
3. **Declared maintenance budget**: ≤2h/quarter/capacity (assumption), otherwise the capacity needs to be redesigned or neglected.
4. **Risk-graded approvals**: Reading without approval; Low-risk writing with a limited grant/budget; High risk with tied approval + revalidation.
5. **Receipts are consumed**: OpenAPI/CloudEvents export + ready audit/investigation report; If the receipt is not read in the pilot ⇒ Redefine its value.
6. **Documentation and Build Freeze**: No new documentation/new features before vertical slide; Time 2–4 weeks; Review after measurement.
7. **Pre-announced discontinuations** (`G-Value` gate): Failed to save ≥50% or no repeat users/buyers ⇒ Segment pivot or discontinued No continued optimism.

## 7. What we don’t know yet (Unknowns measured in M0–M2)

| The unknown | is measured by | the affected decision |
|---|---|---|
| Actual learning time for the first ability | Timing of 5 users from `init` to `run` | W02/R04; Do we need Studio/simpler education |
| Real drift rate per site/API | `watch` for 4 weeks + fix counter | W03/W06; Feasibility of maintenance |
| Providing tokens/time in exchange for an agent/script | A/B with the same task/model + counters | W11/G-Value |
| `unknown` ratio and automatic reconciliation | `ev-sim` + writing experiments in sandbox/canary | W13; Is writing even marketed in v1 |
| Approval time and its impact on automation | Record `approval.requested`→Decision | W06; Design of graduated approvals |
| Willing to pay/buyer | 8 partners talks + pilot binding | W18/Q19/Q22 |
| Cross-system distribution cost | CI signing/packaging + installation on 3 systems | W14/R10 |
| Does anyone use receipts? | Number of receipt exports/inquiries in the pilot | W07 |

## 8. The honest conclusion

- **Evifact has real defensible value** only at the intersection of: high frequency + deterministic consequence + costly error + agent/manual/script pain. This is a real and broad intersection in organizations, but it is not “all tasks.”
- **The top three risks to value:** Approval/onboarding friction (`W06/W02`), maintenance drift (`W03`), and buyer/replacement churn (`W18/W04`).
- **The biggest organizational risk:** Planning instead of the slide (`W17`).
- **BEST PROJECT ANSWERS** Don't make Evifact a “guaranteed success”; It makes its design **truthful and measurable**: Stripe in secure writing, SRE in scaling, Temporal in determinism, FoundationDB/TigerBeetle in emulation, TUF/Sigstore in trust, CaMeL in security, Playwright/Chrome in realism—not promises.

## 9. Sources

- Internal: `12` (ADRs), `16` (budgets), `17` (standards), `20` (G01–G20 gaps and statistics), `21` (T01–T21 and project sources), `22` (R01–R22, H1–H8, G-Value/G-Trust/G-Usability/G-Perf/G-Legal, financial model), `23` (reliability/integration and sourcing), `24` (LLM-Native contract and standardization).
- External (as in `21`–`23` sources, December 2026): Stripe idempotency, Google SRE Workbook (Error Budget/Alerting), Temporal, FoundationDB/TigerBeetle, TUF/Sigstore/OCI, CaMeL, Biscuit/Cedar, Playwright, Chrome 136/MV3, Agent Skills, MCP 2025-11-25/2026-07-28, A2A 1.0.x, WebMCP CG Draft, Rattle, IBM 2025 (13% AI breaches / 97% unchecked / $4.44M and $10.22M; AI+automation saved $1.9M over 80 days), Reuters/Gartner 2025 (>40% agentic projects To be abolished by 2027).
