# 10 — Roadmap and implementation

> The goal of the plan: **A practical first wedge with production quality** and then expansion without architectural debt. Each phase has a testable output and an indisputable exit criterion.
>
> December 2026 update: The approved map after introducing Ev and the Rust kernel is **§9** below (ADR-0022). §2–§8 A pre-modern historical reference.

## 1. Implementation strategy

1. **Inspirate the domain first:** Logged in web + HTTP read, then authorized write, then extensions.
2. **Protocols/Contracts First:** Charts and evidence log before compilation; No "temporary" code breaks formulas.
3. **Verify Before Features:** No shutdown phase before reboot/security tests.
4. **Everything via engine:** CLI/MCP/UI/client agents; No duplicate logic.
5. **Cross-platform quality** from day one (Windows/macOS/Linux, Node 22/24).
6. **Default security:** No writing/secrets/protocols are closed by design, not by review.

## 2. Milestones

### Phase 0 — Foundation and Specification (2 weeks)
**Output**
- monorepo repository (`packages/*`) + CI (lint/typecheck/test) on 3 systems.
- `packages/domain`, `canonical` (JCS/SHA-256/Ed25519), `specs/*.schema.json` + Zod/TS generator.
- `evidence` basic ledger (SQLite WAL, append, hash string, independent verification) + tamper tests.
- Structural daemon (health/status/serve/token/single lock) + CLI `init/doctor/version`.
- `docs/` published, `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE` (according to the decision).
- Add Evifact architecture (manifest + service worker + WebSocket/pairing mock) with documented message nodes.

**Exit criterion:** `npm test`/`pnpm test` Green on three; `init → doctor → bridge pair (mock) → evidence append → verify-ledger` flight is running; Error-free blueprint checking; Any modification to a record is detected.

### Phase 1 — Wedge: Recorded reading via browser + HTTP (4–5 weeks)
**Output**
- `adapters/http` (GET/POST templates, Basic/Bearer/session refs, redirects, limits) + HAR/OpenAPI import (read).
- `browser-cdp` (attach on Chrome/Chromium, tabs, observe/click/type/extract, grid/Fetch intercept/abort, screenshots, dialogs) with safeguards rule.
- `browser-extension` + Add full MV3 readability (association, debugger per-tab, capture, DOM/a11y, input) + popup status/grant.
- `learn`guided/observed: Capture read path from tab/HTTP, classify steps, reject/cancel write.
- `compile` Initial imperative: IR v1 + HTTP templates/semantic selectors + key conditions + secrets/selectors checking.
- `verify`: Replay N times, clean replay (optional), report; `seal` Signed (implicitly or by command).
- `call` without LLM + receipt + `evifact mcp --stdio` with 4 tools (`status/search/describe/call`).
- Evidence log including step events; Cards ≤ 60 tokens.

**Exit standard (gate):**
- 10 minute trip on a Chrome machine running: learn → compile → verify (≥ 20 attempts) → seal → call via MCP from a real proxy.
- 0 LLM tokens at `call`; 0 Secrets leaked in screening tests; An attempt to write/an undeclared effect is rejected 100% in exams.
- 20/20 success on two local fixture tasks (table read, session API read) on Chrome, and unit/node tests for each bridge.
- CLI+MCP interface works from the same repository; No modification to `api-anything`.

### Phase 2 — Full Trust: Deep Verification + Box + Context (4–5 weeks)
**Output**
- `verifier` Full: holdout, generated countertests, failure rating, p50/p95/deterministic statistics, environment.
- `runtime/sandbox`: Orphaned process, enforcing network/files/session, preventing unannounced trace, resource limits, signed receipts.
- `seal/pack`: `.evifact`, independent examiner (`inspect`), extended secrets examination, signature/verification.
- `context`: `search/describe/evifact_code` (Code Mode), token/time limits, prompt pack + Skill.
- `daemon` REST/WS/SSE + Jobs + Approvals + Grants + `mcp` All 8 tools + SDK TS.
- `watch` essential (idempotent reads) + `heal --propose-only`.
- OpenCode/Hermes/Claude Code/Codex integration via MCP documented and tested.
- `watch`/Monitoring + report “unless proven.”

**Exit Criterion:** A box that prevents an undisclosed impact in penetration tests; Code Mode returns a final value only; 3 agent integrations working; Token reduction ≥ 90% versus browser-MCP baseline on internal benchmark.

### Phase 3 — Secure Typing and Daily Operation (3–4 weeks)
**Output**
- Certified write capabilities: automatic classification, intercept/cancel during learning, verify dry-run, `allowWrites` + write approvals + limits + idempotency, trace receipt.
- Handoff (CAPTCHA/2FA/Push) in CLI/MCP/UI + Notifications.
- Periodic Watcher + Deviation Detection + Repair Suggestion; Fix interactive reads after check(policy).
- Added Evifact: grant/approval popup, connection recovery, optional permissions, Edge/Brave support.
- E2E testing of the writing flow on the fixture + internal security audit.
- Durability improvements: idempotency, timeouts, limits, cleanup, backup/migration.

**Exit criterion:** Writing cannot be done without `allowWrites`+approval; 0 unauthorized writing in tests; Detected and corrected deviation with re-verification; Stable daily usage experience on Windows/macOS/Linux.

### Phase 4 — Expansion and Conformity (4–6 weeks)
**Output**
- `browser-bidi` (Firefox) and WebDriver/Safari (depending on feasibility) + Updated capabilities matrix.
- Official `tool-bridge` converter for OpenCode Browse (reading/declared limits) + Playwright MCP/chrome-devtools-mcp as optional reading sources.
- WebMCP consumer (behind experimental science); import/export OpenAPI 3.1/3.2 (3.2 behind compatibility flag after conformance test); SDK Python; `evifact pack` and Webhook/CI converter.
- `adapters/cli-pty` + `fs` restricted + CLI instances.
- `Studio` UI (MVP): library, directories, approvals/grants, monitoring, registration/verification.
- Registry (self-host Worker/Node) + publish/pull/revoke + trust tiers.
- Raw binary adapter (optional via REA MCP/CLI server) — proof of expansion.

**Exit Standard:** Version 0.9 is team usable; Publish/Withdraw/Revoke works; Separate UI that manages everything via REST/WS; Advertised browser compatibility tests.

### Phase 5 — Distillation, Performance, and Readiness 1.0 (4–6 weeks)
**Output**
- Optional local distillation (T2) with sample and evaluation card.
- `wasm` capabilities (optional) and boot/memory optimization; Performance standards.
- External security audit/review; Incident response exercise; SBOM/Provenance; Repeatable construction.
- Complete documentation: specifications, manuals, examples, maintenance tutorials; API location/reference.
- Install 1.0 contracts and backward compatibility guarantees.

**Exit Standard 1.0:** All security/quality gates; CI Green 3 systems; At least 3–5 real users/teams rely on it for a workflow; No open P0/P1 issues; Backup/Migration/Recovery tested.

## 3. Workstreams

| Stream | Main tasks | Owner |
|---|---|---|
| **Specifications and kernel** | domain, canonical, schemas, IR, policy, errors | 1–2 engineer |
| **Evidence and verification** | ledger, evidence IDs, verifier, counterfactual, metrics | 1–2 |
| **Browser and add-on** | CDP, MV3 add-on, broadcast/pairing, interception, BiDi | 1–2 |
| **Assembler/Intelligence** | deterministic extraction, model assists, distillation, benchmark | 1–2 |
| **Operation and Security** | sandbox, capability implementers, receipts, daemon, grants/approvals | 1–2 |
| **Interfaces** | CLI, MCP, REST/WS, SDK, UIs | 1–2 |
| **Registry/Ecosystem** | Worker/D1, examination, search, docs/community | 1 |
| **Quality** | CI, Contract/E2E, Security, Release | 1 |

> Realistic minimum team: 4–6 engineers + full-time tech lead for Wedge 1.0. A single developer can implement M0–M2 for a longer period; Arrangement and matching are more important than size.

## 4. Sprint 0/1 — First Two Weeks Plan (Executive Detail)

**Week 1**
- [ ] Create the repository (pnpm workspaces, tsconfig references, Biome, node:test).
- [ ] `packages/canonical`: JCS + SHA-256 + Ed25519 + vectors tests.
- [ ] `specs/`: Transferring schemas from `specs/` to the repository + schema tests.
- [ ] `packages/domain`: types/errors/identifiers + zod generator.
- [ ] `packages/evidence`: schema ledger + append/verify + SQLite WAL (migration 0001) + tamper tests.
- [ ] `packages/daemon` Structure: health/status/token/lock + unit test.
- [ ] `packages/cli` first: init/doctor/version + print JSON/errors.
- [ ] CI: 3 systems x Node 22/24; lint/typecheck/test.

**Week 2**
- [ ] Evifact add-on nodes + mock relay + message tests (pairing/auth/size/schema).
- [ ] Add MV3 structure: manifest/background WS/popup case + build package.
- [ ] `adapters/http` (GET/POST/redirect policy/limits) + local fixture server + tests.
- [ ] `packages/capability/ir`: Diagram + capacity example + loader/validator.
- [ ] `packages/seal`: hash/sign/verify + initial secrets check + tests.
- [ ] `learn` CLI: Import HAR → Simple IR Draft (Read) + Evidence Record.
- [ ] `mcpserver` stdio structure: `evifact_status` only (proof of connection to a proxy).
- [ ] End of Sprint 0 Architecture Review (ADR-0001..0010) and Risk Update.

**Sprint 1 (next 2 weeks, start of M1):** browser-cdp + browser-extension read, verify replay, call/seal, and bind MCP `search/describe/call`; E2E testing on fixture.

## 5. Risk and mitigation

| Risk | Likelihood/Impact | Mitigation |
|---|---|---|
| Band Dispersion (early binaries/desktop/cloud) | High/High | Web wedge+HTTP only up to M1; No new transformers before M2 gates |
| Complexity of adding MV3/browser policies | Medium/High | Starting with CDP and mock then adding; minimum powers; holding tests; Documenting restrictions |
| Miswrite/data loss | Low/catastrophic | Prevent during learning; `allowWrites`+confirmation+boundary; fund; Penetration tests; dry-run |
| Secret leak | Moderate/catastrophic | References only, mandatory checking, encryption, no publication when suspected |
| Poor Performance/Context | Average/High | Cards/Code Mode/Early measurement; CI budgets for token/time |
| Competing tool (Capability Compiler/Stagehand) expands to the same space | Medium/High | Solid Geometric Highlighting: Evidence+Standalone Inspector+Box+Context+Register; Early open launch and community building |
| Brittleness of DOM selectors | High/Medium | Semantic selectors, ambiguity rejection, waiting state, monitor/fix; Multi-version tests |
| Real browser test in CI | Medium/medium | fixture + Chrome headless isolated; CDP/WS simulation for most tests |
| Formula/migration complexity | Medium/high | First specification, releases, generated charts, compatibility tests/legacy simulations |
| Relying on closed addition behavior | Low/High | Explicit blocking policy; No exceptions; Security tests reject this |
| User overwhelm with approvals | Medium/Medium | Granted by parent/class with cap, remembers explicit options with no implicit expansion, clarity in UI |

## 6. Quality standards for each stage (Definition of Done)

- [ ] types/lint/greentests on Windows/macOS/Linux (Node 22/24 where CI supported).
- [ ] Unit tests + nodes + local E2E (localhost only) for the process.
- [ ] Updated documentation: Schema/example/`next` for errors + ADR on resolution.
- [ ] No secrets in tests/logs/packages; Self-security check.
- [ ] Tested measurements/operation history and failures; NO TODO IN SECURITY PATH.
- [ ] Migration test if SQLite/formula changes; Backwards compatibility.
- [ ] At least one code review for the paths: signature/verification, box, daemon auth, extension.

## 7. Indicator panel (measure progress)

- **Technical:** Number of `sealed` capabilities tested, verification success rate, average tokens/invocation, p95 per invocation, daemon start time, kernel/formula test coverage, CI open errors.
- **Security:** Undeclared trace tests rejected, secret leaks (0), high open vulnerabilities (0), message inspection coverage.
- **Usage:** Time to first ability, abilities summoned/week, active monitoring percentage, percentage of fixes achieved, frequent user errors -> `next` improvements.

## 8. “What don’t we build now” (discipline list)

- No cloud browsers/hosting capabilities paid before 0.9.
- No Ghidra/IDA adapter/binaries before wedge proof.
- Do not distill models before there is measured data/need.
- No rich UI before REST/WS and contracts are completed.
- Never integrate with closed extension protocols (ChatGPT/Claude).
- No Firefox/Safari support before Chrome/Chromium was stabilized.

## 9. Revised Roadmap (December 2026 — ADR-0022)

> This is the approved map; §2 Above is a historical reference to before the introduction of the Ev language and the Rust kernel. Order: **Contracts and language first, then light kernel, then browser, then validation/context, writing/monitoring, then registry/1.0**.

| Phase | Estimated Duration | Basic Outputs | Exit Criterion |
|---|---|---|---|
| **M0 — Language and Contracts** | 2–3 weeks | `specs/evifact-lang.ebnf` + `program.schema.json` + conformance fixtures; `crates/ev-syntax` (lexer/parser/AST legal/pretty) and `crates/ev-check` (types/effects/college/contracts/codes `E1xxx–E5xxx` with `span/fix`); Static “knot breaking” tests; `evifact check/fmt/ast` (no VM) | ≥ 95% of fixtures accept/reject as expected; Each static error carries `code/span/fix/next`; No `unwrap` in input paths |
| **M1 — kernel and operation** | 4–5 weeks | `ev-ir` + bytecode `evc/v1`; `ev-vm` (arena, fuel/memory/time); `ev-runtime` (relic distributor, grants/policy, JSONL+CAS, receipts); `evifact` CLI (`run/call/check/bench`); MCP stdio with basic tools (`status/search/describe/run`); HTTP adapter + local fixture; `evifact bench` | Ev script and read capability work without Node; Undisclosed impact/non-grant writing rejected; `16` §5 (volume/start/RSS) gates pass on Linux and Windows |
| **M1.5 — Basic Browser** | 2–3 weeks | `ev-bridge-cdp` (attach/interception/sessions) + structure `ev-bridge-extension` (MV3 + loopback WS + pairing + `chrome.debugger`); `evifact learn` from simple movement/path → draft IR/Ev + clues; MCP `evifact_learn` | Read user session physical/HTTP page with associated directories; Tokenless Bridge/Session Denied; No takeover of native hosts |
| **M2 — Verification and Context** | 4–5 weeks | `ev-verify` (differential replay/clean replay/counter); Seal/manifest/signature; `Context Compiler` (Cards/Research/Disclosure/Token Budgets); `evifact do --plan-only` (optional with auxiliary); `evifact test/verify/compile --seal` | A sealed ability that passes clean replay and is rejected when tampered with; `open` obligations prevent sealing; 0 Writing while learning; Token budgets pass through CI |
| **M3 — Writing and Monitoring** | 3–4 weeks | Impact `write` fail-closed (`allowWrites`+grant+approval/policy); `evifact bridge` to add Evifact/BiDi/Tool bridges; Monitoring (`watch`) and rated deviance; `heal` and re-verify; `par`/Advanced Resources | Writing that is not done without consent; Detect deviation ≥ 95% on fixtures; Reassemble/repair with guides; 0 Unauthorized writing |
| **M4 — Registry and Ecosystem 1.0** | 4–6 weeks | Worker/D1 Registry + publish/pull/revoke; `.evifact` packages; SDK JS/Python; Studio (Tauri/local web) via REST/WS; `auto/minimal/standard` resource patterns; Optional isolated WASI; external audit/SBOM/reproducible build | deploy/pull with clean replay and secrets git; CI Green 3 systems; 3–5 real users/teams; No P0/P1; Copy/Migrate/Restore Tested |

### 9.1 Sewers and Team (Revised)
- **Language/Verifier (Rust):** EBNF/AST/conformance/Types/Effects/Contracts/Diagnostics.
- **Kernel/Operation:** IR/VM/broker/grant/receipts/log+CAS storage.
- **Bridge/Browser:** CDP, MV3 add-on, BiDi, HTTP, CLI-Tool, WebMCP.
- **Verification/Evidence:** replay/counter/clean replay/seal/log.
- **Context/Intelligence:** Cards/Ev card/`do`/Optional Assistant/Measure Tokens.
- **Register/Interfaces:** Worker/D1, SDK, Studio, Agent Skills.
- **Quality/Security:** Multi-platform CI, contract breaking testing, budgets, auditing.
> Realistic minimum team: 4–6 engineers (including Rust) + technical lead; A single developer can implement M0–M2 at a slower pace.

### 9.2 Sprint 0/1 Revised
**Week 1 (M0):**
- [ ] Install EBNF/AST schema + 30+ conformance fixture (accept/reject) + copy/version rules.
- [ ] `crates/ev-syntax`: lexer/parser/pretty-printer + legal AST JCS + tests.
- [ ] `crates/ev-check` (first stage): basic types/records/lists/exhaustiveness + `E1xxx/E2xxx`.
- [ ] CI Rust (fmt/clippy/test) + Node (SDK/registry later) on 3 systems.

**Week 2 (M0→M1):**
- [ ] `ev-check`: Effects/Capabilities/College/Contracts → Commitments `proved/runtime/open` + `E3xxx/E4xxx/E5xxx`.
- [ ] Tests for breaking static nodes (`16` §9: undisclosed trace, secret, taint, recursion, infinite loop).
- [ ] `ev-ir`: Reduce AST → IR/capability + `evc/v1` + signature/hash.
- [ ] `ev-vm` Minimum: tagged values, fuel, function/capacity calls, registers/lists, match.
- [ ] CLI: `check/fmt/ast` + `bench --size` + Start/RSS measurement.
- [ ] Review ADR-0015…0022 and update it with what is discovered in the implementation.

**Sprint 1 (M1):** `ev-runtime` (broker/grants/log+CAS/receipt) + `http.get` + `run/call` + MCP `status/search/describe/run` + local fixture + performance gates.

### 9.3 What is dropped or postponed from §2
- SQLite/better-sqlite3 time as mandatory → optional (ADR-0020).
- `packages/runtime`/`compiler`/`ir`/`cli`/`mcp`/`daemon` with TS → crates Rust (TypeScript remains for SDK/Studio/Registry/Scan Tools only).
- JS Code Mode (`evifact_code`) → Ev via `evifact_run`; JS compatibility is optional.
- WASM capabilities → optional in M4 behind isolated `wasmi`, not in critical path.
