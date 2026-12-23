# 16 — Lightweight operation, resource limitations, and multi-layer verification

> This document answers two questions: **How does Evifact work on any computer with minimal resources?** and **What do we actually guarantee and how do we prove it without pretensions?**
> Published digital facts about other engines at `13`; The goals here are **design budgets to be measured later in CI** and are not provided as current measurements (no code yet).

## 1. Operational objective

- **One binary** `evifact` (and optional `evifactd` for daemon) runs on x86-64 and ARM64 in Linux/macOS/Windows **No Node, no Python, no V8**. Running a one-time script/capability does not require a daemon.
- **Less than 10MB RSS idle** for minimum mode and **startup in tens of milliseconds**, to run on weak hardware/containers/legacy computers and even small embedding environments.
- **Zero network dependency** on the critical path; Everything is local, registry/cloud are optional.
- **No additional intelligence load:** Implementation without LLM; Inference only when optional `do` or assembly/auxiliary.

## 2. Why is Rust+VM small? (Summary of evidence from `13`)

| Option | Size/Deployed Footprint | Why/Why Not |
|---|---|---|
| Node/V8 | ~36.6MB added (and ~20MB RSS) | Not an option for limited hardware nor a quick start option; Only SDK/Studio/Register remains |
| Lua 5.4 | Binary ~1.6MB, RSS ~2.3MB | Small but no types/effects/contract system; Weaker insulation |
| QuickJS | hello ~367KiB, added ~1MiB, RSS ~2.16MB | ES is modern but JS semantics are hard to check (coercion/non-deterministic) |
| wasmi | Added ~1.4MiB, RSS ~2.13MiB | Excellent for isolated WASI; Not an authoring language for agents |
| wasm3 | ~64KB code/~10KB RAM (setting) | for very small modulation/WASI optional |
| Rhai/Starlark | +2.6MB / +5.6MB | Language included but less convenient isolation/size/semantics |

**Resolution (ADR-0015):** Ev is compiled to **small private bytecode** running on a private VM in **Rust kernel**; No JIT, no JS compiler, no GC. The results posted above show that the size/memory targets are realistic for a custom engine, and not a measure of Evifact itself.

## 3. Components of the kernel (Crates)

| Crate | Responsibility | Prohibited items |
|---|---|---|
| `ev-syntax` | lexer/parser/pretty-printer, AST legal | No I/O, No Network |
| `ev-check` | Types, effects, totality, contracts, obligations, generating errors `E1xxx–E5xxx` | No implementation, no grant |
| `ev-ir` | AST conversion → IR/capability & bytecode (`evc/v1`), JCS/hash | No I/O |
| `ev-vm` | Small VM + fuel/memory/time | No direct global access |
| `ev-runtime` | effect broker, grant/policy, seal, record (JSONL+CAS), bridges | does not trust model/web input |
| `ev-stdlib` | Pure functions + capabilities protocols (`http`, `page`, `secrets`, `human`, `model`, `fs`, `sh`) | Hidden/global functions |
| `ev-bridge-*` | CDP, add MV3 (loopback WS), BiDi, MCP/CLI, WebMCP, HTTP, OS UI | Private protocols/takeover |
| `evifact-cli` | Commands, setup, completion | No business logic |
| `evifact-mcp` | stdio + HTTP (via daemon) with limited tools | No protocol sessions on 2026-07-28 |
| `evifact-daemon` | REST/WS/SSE + Jobs + Watcher + Context Compiler | Called locally only (127.0.0.1) |

**TS/Node** Remains for: SDK, Studio, registry service (Cloudflare Worker), and development/inter-test scripts. Do not enter into the running path of Ev.

## 4. VM and bytecode (`evc/v1`)

- **Values:** Tagged (`tagged`): unit, bool, int(64), num(bounded decimal), text(UTF-8 NFC), bytes, list, map(deterministic key order), record, secret(encapsulated), data(marked as unreliable), option, error/time/duration/url.
- **Memory:** arena + re-initializes area for each call/block; No GC; Mandatory memory cap; No usable indicators of Ev.
- **Control:** Ev program none `while`/recursion; Bytecode does not contain a free back-jump — only loops through `ITER_NEXT` instructions over finite groups or `REPEAT` with a fixed limit. `fuel` is decremented at each instruction/iteration; Bypass `E5003`.
- **`par { ... }`:** Limited concurrent execution (cap branches of type/grant); Results in branch order; External traces are serialized for each bridge (determinism), and pure reads can be parallelized only if the bridge declares them safe.
- **clock/random/time:** Not a VM instruction; They come from capabilities (`clock`, `rand`) and their values ​​are recorded in the receipt for replay.
- **No `eval`/Dynamic Module Loading/Native Ev Invocation.** The WASI plugin (if enabled for untrusted components) runs in **wasmi** with no host capabilities other than what the trace parser passes.

## 5. Resource and budget positions

### 5.1 Modes
| Mode | Behavior |
|---|---|
| `auto` | Calculates from device resources (memory/cores): on limited devices selects `minimal`, otherwise `standard` |
| `minimal` | CLI only; No daemon unless requested; watcher/summary disabled; slow/minor memory; JSONL only |
| `standard` | CLI + local daemon + optional watcher + SQLite if feature is enabled; Medium limits |
| `full` | All features (isolated WASI plugins, optional assistant, UI skins) with same fail-closed rules |

### 5.2 Announced budgets (measurement targets imposed in CI; **not yet measured**)
| Metric | Goal | Ceiling of rejection in CI | How is it measured |
|---|---|---|---|
| Size `evifact` stripped (Linux x86-64) | ≤ 8 MiB | 12 MiB | `evifact bench --size` on build version |
| `evifact --version` (cold start) | ≤ 15 ms | 40 ms | 100 runs, median/p95 |
| `evifact check` for a 200-line file | ≤ 50 ms | 120 ms | Same approach |
| `evifact run` Little pure script | ≤ 100 ms | 250 ms | Unstored cold start ID |
| RSS CLI Idle | ≤ 6 MiB | 10 MiB | Peak Working Set/RSS for a single process |
| RSS idle daemon `minimal` | ≤ 12 MiB | 20 MiB | after 30 seconds idle |
| RSS idle daemon `standard` (no bridges) | ≤ 40 MiB | 64 MiB | after 30 seconds idle |
| Virtual Capacity Memory | 64 MiB | — | Flag `--memory`/Grant |
| fuel Default | 10,000,000 | — | Flag `--fuel`/Grant |
| Default time | 30 s for power (as per supplement) | — | `--timeout` |
| Language card token (`doc --ai`) | ≤ 700 | 900 | Returned token counter (approximate) |
| Static error token | ≤ 150 | 220 | Same counter |
| Result Token `run` By default | ≤ 800 | 1000 | `--token-budget` |
| Number of runtime dependencies | 0 (standalone binary) | — | Build/licensing check |

> Methodology: `13`'s published numbers (Lua/QuickJS/wasmi/Rhai) support the realism of these goals; Evifact starts with M0/M1 and will actually measure them. Any deviation >10% from baseline fails the CI, and >20% requires a decision in ADR.

### 5.3 Interchangeable Light Storage (ADR-0020)
- **Default `log`:** JSONL append (evidence/receipts/state) with hash chain + blob files stored with content (SHA-256) under `~/.evifact/blobs/`; No reliance on heavy C library.
- **`sqlite` Optional:** compile-time/runtime feature for large library queries; The same schemes and contracts.
- **Press/Hold:** Default rotation (30 days for non-reference objects) adjustable; No modification to records, just external appending/accepting.

## 6. Verification Ladder

| layer | What to check | When | Failure result |
|---|---|---|---|
| **L0 grammar/types** | AST, types, fields, exhaustiveness, boundaries | `check`/`run` at rest | `E1xxx`/`E2xxx` with `span`/`fix` |
| **L0.5 traces/total** | traces row ⊆ declared; No recursion; Finished loops | at rest | `E3xxx`/`E5xxx` |
| **L1 contracts** | `requires/ensures/assert` → `proved` or guard `runtime` or `open` | consonant on conjugation | `E4001–E4003` |
| **L2 implementation** | Runtime guards + schema matching + resource limits | Time per call | `E4xxx`/`E500x`/`E7xxx` |
| **L2.5 replay** | N replay, clean replay (no session), counter variations/holdout inputs | `verify` (compilation/deployment time) | Reduces guarantee score and prevents sealing |
| **L3 Seal and Evidence** | JCS hash, signature Ed25519, evidence chain, receipt | `seal`/`call` | `E4xxx`, refuses to upload |
| **L4 optional** | SMT/refinements heavier via out-of-core feature | Later, optionally | Does not change the kernel |

### 6.1 Proof Obligations — Rattle Lesson
Each contract is registered in the Capacity Manifest with one status:
- `proved`: Prove static with simple conservative rules (literals, types, null/schema checking, exhaustiveness, known comparisons). **No approved proof/general appearance.**
- `runtime`: Added an explicit execution guard (failed by `E4xxx` error); The guard is part of the bytecode/IR and is counted.
- `replay_tested`: passed differential replay + clean replay + counter input (the number of attempts is recorded).
- `open`: Not sufficiently proven or tested; **prevents sealing/publishing by default**; `--allow-open` can be flagged as `limited-guarantees` for local draft only.

**The rule of honesty:** We do not use the word “formally verified”; Our system **practical verification**: static check + guards + reboot + signed evidence. Optional SMT/proof out-of-core (L4).

## 7. Trust Base (TCB) and what we do not guarantee

**We trust it (it must be audited and tested):**
- Ev parser/verifier (syntax/check) — we trust that it rejects what does not require acceptance (no proof-checker).
- VM and relic distributor/policy (prevents undeclared/ungranted relics).
- Storage/sealing layer (hash/signature/ledger, session encryption) and standard cryptographic libraries.
- Ed25519/OS keychain, host file system/memory.
- Trusted bridges to virtually everything you do (MCP/Bridge = extension of trust in scope).
- Local daemon (token/origin/host guards).

**Out of trust (we do not guarantee):**
- Operating system/host/browser and external websites and extensions (we isolate them by permission, not OS proofs).
- Models (their outputs are unreliable data) and data from the Internet (`Data<T>`).
- External libraries (subject to signature/copy/licenses checks upon construction).
- Validity of the specification/proof against telegrams: We do not provide proof from the source to the hardware.
- OS level isolation for tainted processes: the private VM is a language box for the EV and not a full OS container.

## 8. Determinism

- Every non-deterministic source passes through a power: `clock.now()`, `rand.*`, `model.ask`, `net`, `page`, `human.*`; The values/responses are recorded in the receipt (or their references) for replay (`replay`).
- deterministic `Map` order (insertion order/legal key order); `json.stringify` adopts a legal arrangement (JCS) upon seal; NFC texts; Decimal numbers are of limited precision and are normalized.
- `http`/bridges returns compressed/slipped responses based on boundaries with a tag; Failure is a mistake, not a silent product.
- The receipt declares the deterministic class: `deterministic` / `seeded` / `replayable-with-response` / `nondeterministic` (with reason).

## 9. Contract Mutation Tests

Every change in the language/verifier/runtime must pass an intentional attack set (added to the tests):
1. Undeclared effect of calling (`http` inside a function `pure`) → `E3001`.
2. Use `Secret<T>` in Text/Print/JSON → `E7001`.
3. Convert `Data<Text>` from a page to `url("...")` or `sh.run` without explicit conversion → `E7002`.
4. Direct/indirect self-invocation → `E5002`.
5. Infinite repeat/endless loop → `E5001` at rest or `E5003` on fuel.
6. `http` outside the host/declared method → ​​`E3001`/`policy_blocked`.
7. Write None `--allow-writes`/grant/consent → `E4004`/block.
8. `open` obligation with attempted stamp → reject `E4003`.
9. Model call outputs JSON that does not match the schema → `E6004` No partial use.
10. Replay with different session/data (clean replay) showing undeclared dependency → deployment denied.
11. Modified signature/hash capacity → Deny download (`E4xxx`).
12. `argv` contains a secret → explicit refusal/warning.

These tests are **mandatory in CI** for any modification to `ev-check`/`ev-vm`/`ev-runtime` (durability is not a slogan).

## 10. AI Context Budgets

| Element | Budget | Mechanism |
|---|---|---|
| Language card `evifact doc --ai` | ≤ 700 tokens | Short + references requested when needed (gradual disclosure) |
| `describe` Capacity | ≤ 1500 tokens | Contract card + brief examples, no raw evidence |
| Static error | ≤ 150 tokens | `{code, message, span, fix, next}` |
| Result `run` | ≤ 800 tokens by default | `--fields` / `--limit` / `--token-budget` |
| `search` | ≤ 500 tokens | Short cards IDs/descriptions/relics |
| Raw directories | 0 By default | Called by ID only (`explain`/`evidence show`) |

- Measured in CI with an approximate iterative token counter (e.g. `ceil(bytes/4)` for English/Arabic text with margin) and with realistic size tests; Overriding fails the test.
- Rattle Borrowed Rule: The short skill explicitly states "Do not weaken a contract/bypass a check to pass the check" and "After success, intentionally break the code and ensure that the check/contract rejects."

## 11. Initial build and verification path (Bootstrap)

1. **M0:** Install EBNF + AST chart + conformance fixtures before any implementation; Then `ev-syntax` + `ev-check` in Rust with `span/fix` errors.
2. **M1:** `ev-ir` + `ev-vm` + `ev-runtime` (broker/grants/log) + CLI/HTTP/MCP + `evifact bench`; Volume/memory/token gates become mandatory.
3. **M1.5/M2:** Bridges (CDP/Extension/BiDi…) + Verify/Seal/Context + Learn from routes.
4. **M3/M4:** Write/Monitor/Register/Studio as per `10` (revised in ADR-0022).

**Performance Achievement Definition:** One binary that succeeds at `bench` within the above thresholds on reference hardware (4 vCPU/8GB) and limited hardware (2 vCPU/2GB) without Node; There is no marketing statement that goes beyond what was actually measured in the manifest/report.
