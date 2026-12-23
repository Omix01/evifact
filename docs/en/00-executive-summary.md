# 00 — Executive Summary

## 1. Name and promise

- **Name:** Evifact — from **Evidence + Artifact** (evidence + output/effect).
- **Phrase:** “Turn any interaction into a proven capability.”
- **Long Description:** Evifact is a local-first platform that monitors how a human or agent interacts with any program (logged-in browser, API, CLI, desktop application, and later even binaries), and turns that interaction into **signed execution capability** that holds: typed input/output, pre- and post-conditions, checksums, citable proofs, measured guarantees, and the effects of declared permissions that are actually enforced at runtime. The power is used from any agent via a separate MCP, CLI, SDK, or UI, with close to zero token cost when redundant.

## 2. The real problem

| Pain | Current Situation | What Evifact Does |
|---|---|---|
| The agent rediscovers the application on each run | Huge pages + frequent LLM calls + cost and time | Bulk capacity implemented without LLM; The model is recalled upon assembly only |
| Success once does not mean reliability | “I tried it and it worked” | Differential restart + counter tests + holdout sample + measured guarantees |
| No one knows what the agent based on | Unsupported conclusions | Immutable record of evidence + Evidence identifiers + Mandatory citation + “Unproven” |
| Fear of writing/powers | Either complete control is dangerous or complete blocking | The ability announces its effects and the sandbox imposes them; Write fail-closed + audit receipts |
| Recorded sessions and real browser | Isolated tools or compromised protocols Closed plugins | Layered Browser Fabric: CDP consent, Evifact companion plugin, WebDriver BiDi, MCP/CLI bridges, WebMCP |
| Context is overgrown with intermediate tools and results | Everything in the model window | Context Compiler: Cards ≤ 60 tokens, Code Mode, search/description on demand, clues by ID |

## 3. Why is there no equivalent currently?

Existing robust projects cover various parts (detailed at `01`):

- **api-anything**: Learn and share site reads, tiered, registry, reactive debugging, type safety — but not compiling behavior into signed capabilities with standardized guarantees, evidence log, and independent verification.
- **rea**: Excellent evidence logging, behavioral verification, and “unproven” — but it is an analysis/reverse engineering tool, not runtime capabilities with enforced permissions and context layer.
- **reverse-api-engineer**: Generate sorted API clients from browse — stops at code, no validation/manifest/skew/write-safe.
- **Capability Compiler**: conceptually closest (paths → labeled and documented capabilities) — Evifact adds on top of it: an independently verifiable proof chain, signed metered guarantees, boxed privilege enforcement, Context Compiler, browser session bridging, and a registry with a clean replay gateway.
- **Stagehand/browser-use/browser-agents**: decides the runtime with LLM; Evifact compiles them into an imperative program and only calls LLM on new ambiguities.
- **Auto: AGI Compiler / Proof-Carrying Agents**: Deep research ideas (observed determinism, IR with types and effects, measured guarantees, certificates verified by independent examiner) — Evifact turns them into a practical, everyday product for developers.

**Defensive Moat:** Open, machine-readable unified (Evidence + Capability IR + Manifest + Receipt) format + Independent Verification + Enforcement + Close to zero operating cost + Registry vetted evidence. The more a tool is used, the larger the library of installed capabilities, and the faster/secure/cheaper any agent that connects to it becomes.

## 4. Why “Strong for multi-million projects”?

| Requirement | How to achieve |
|---|---|
| Reliability | No capability deployed/upgraded without passing a differential restart; fail-closed; Receipts and deviation control |
| Security | Declared and imposed powers; There are no secrets in abilities; signed record; Prompt injection protection; Documented public browser interfaces |
| Auditability | Immutable hash string, Ed25519 signatures, Cite Evidence IDs, Frontiers of Knowledge Report |
| Compatibility | MCP (stdio + HTTP), REST/WS/SSE, CLI, SDKs (TS/Python), OpenAPI 3.1, HAR, WebMCP, OpenAI/Anthropic definitions export |
| Scalability | Adapters architecture, interface-independent driver, local daemon + optional CI/server mode |
| Persistence | Explicit versions of formulas (`v1`), semver, SQLite migrations, declared deprecation policy, per-bridge node tests |
| Interoperability | Windows/macOS/Linux, Node 22/24 LTS, Virtually No Network, No Telemetric, Optional/Recommended Local Encryption |
| Commercial niche | Postman 2026: 55.6% are using/trialling MCP, 23.8% in production, discovery unresolved; mozzo.ai reported 40% reduction in model calls and 2.2x tool errors in production |

## 5. Structure in one paragraph

TypeScript/Node engine (pure scope + directory registry + IR + wrapper + verifier + isolated runtime + context wrapper) behind **localdaemon** owns SQLite WAL, sessions, tasks and monitoring. In front of him:
- **Browser Fabric** To access the browser and extensions via adapters (CDP attach, Evifact MV3 add-on, WebDriver BiDi, MCP/CLI bridges like OpenCode Browse, WebMCP, then UI/OS fallback).
- **Interfaces**: CLI, small desktop MCP server, REST/WebSocket/SSE, SDKs, and a completely separate UI (Studio).
- **Registry** Optional for deployment, scan, and clean reboot.

Full details at `03-architecture.md` and `04-browser-fabric.md`.

## 6. Success goals (first six months)

| Measure | Goal |
|---|---|
| tokens for each successful transaction (after pooling) | ≈ 0 (no LLM); Total bottom 90% of agent decides each step |
| The number of LLM calls per iterative run | 0 in the deterministic path; ≤ 2 when ambiguity is rated |
| Stamped capacity reliability validity | **No claim no confidence interval:** `smoke` = 20/20 (Wilson LB95≈0.839); The “≥95% reliability” claim requires LB95≥0.95 (≥73/73 at zero failure); “≥99%” requires ≥381/381. clean replay: 20/20 minimum gate and 73/73 for claiming ≥95% clean; Live writing is tested in the sandbox (ADR-0023, `20` §5.1) |
| Leaking secrets to Qudra/Register | 0 |
| Unauthorized writing | 0 (enforced in the sandbox, not by text policy) |
| Anomaly detection time | ≤ 1 monitoring cycle + 1 restart |
| Ability card size in context | ≤ 60 tokens |
| CI platforms | Windows + macOS + Linux green before 1.0 |
| Time to first useful ability for a new user | ≤ 10 minutes on a device with Chrome |

## 7. MVP range (first wedge)

**Yes:** HTTP/API + Chrome/Chromium browser Logged in to read (CDP attach and Evifact companion extension), log path → compile → verify → seal → invoke via MCP/CLI No LLM, signed proofs, context cards, receipts, write protection.
**Later:** Authorized writes and assertions, fix and skew monitoring, expert distillation, CLI/desktop, Firefox/Safari, cloud registry, binary converters.

## 8. What is clearly rejected

- Hijacking native messaging hosts for closed extensions (ChatGPT/Claude) or their proprietary protocols — this is what dropped PR #386 (`api-anything`); We use their public interfaces if they exist, our accompanying add-on, or leave them alone.
- Unsubstantiated claims, a “silent fix” that promotes unverified behavior, or secrets within the specifications.
- Force user to cloud/account/telemetric.
- Executing a write during the learning phase (it is always intercepted and cancelled).

## 9. The next step after this plan

1. Review open decisions in `12-decisions-and-glossary.md` (license, final name, interface language/framework).
2. Configure a standalone Evifact repository (outside the `api-anything` branch) according to `PROJECT_STRUCTURE.md`.
3. Start Phase 0 and then Phase 1 (see `10-roadmap-and-execution.md`): Structure, Schemas, Directory Record, HTTP Converter, Add Escort, Ticket/MCP Call.
