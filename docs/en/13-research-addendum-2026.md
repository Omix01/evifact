# 13 — Search and Investigation Supplement (December 2026) and Plan Update

> This appendix documents a deeper dive (Rattle, Code Mode, BAML/LMQL, Capability Languages, WASI/Wasm, Light Runtimes, MCP) and connects the threads to what changes the plan. **Where this appendix conflicts with `03/06/08/10/PROJECT_STRUCTURE`, this appendix (and the texts of `14–16`) is the most recent reference.**

## 1. What we found at Rattle and what we actually take away from it

**Documented facts (December 2026):**
- **Rattle** by Anthropic: `github.com/anthropics/rattle`, Apache-2.0 License, released 17 December 2026 as **research preview**, “unmaintained and uncontributed”, not security-vetted, runs only on x86-64 Linux with AVX2; Building the compiler itself takes 4–6 hours and 32GiB.
- Rust-like language: property, borrows, structs/enums/pattern matching/generics/traits/closures/async, with **contracts** `requires`/`ensures` and attributes such as `#[total]` and `#[never_panics]`. Contracts and proofs are written in **AnTT** (structural/dependant proof helper) and are never executed at runtime.
- **The most important idea:** Contracts turn into **proof obligations** on MIR (an intermediate representation with formal connotations); The compiler only accepts the program if commits are proven, and the checked backend preserves the MIR semantics up to the executable bytes. Performance goals: ~10x faster concatenation than Rust for debugging and <100ms of modification to binary in incremental mode.
- **Confidence limits explicitly:** Formal semantics start from MIR; **Front-end (source-to-MIR resolver/parser) is trusted and not verified**, and an external audit (`dlgt.io`) observed ~55 documented cases in the threat model silently misbehaving, and discovered vulnerabilities in the “verified” resolver itself. The proofs end at the x86/Linux model, not the real silicon.
- **Agent Skills:** The warehouse ships two skills as Agent Skills (`skills/rattle` and `skills/antt`) with `AGENTS.md`/`CLAUDE.md`; Skill короткая + Reference files to be read when needed (gradual disclosure). Its warnings are explicit: “Do not succeed by weakening a contract or adding `unproved` unless instructed,” “Expect 20+ attempts,” “After success, intentionally break the code and make sure the build rejects it because the contract may be weak.”

**What we take:**
1. **Contracts as obligations, not as comments:** `requires`/`ensures`/`approve` in Ev are partially statically fulfilled and their open obligations appear explicitly (`proved` / `runtime` / `replay_tested` / `open`). We do not hide what we have not proven.
2. **Explicit Trust Base (TCB):** We write precisely what we trust (analyzer/verifier/VM/parser/registry) and what we don't; There is no “verified” claim without proof.
3. **Clarity in boundaries:** No dependent types and no proof helpers in the kernel; Our proofs are practical = light static verification + runtime guards + differential replay + evidence log. Anything heavier (SMT optional) stays outside the core.
4. **Agent Skills format:** Very short Skill + references (syntax, bugs, attributes, abilities) via `evifact doc --ai`, and explicit warning against weakening contracts/bypassing verification.
5. **Familiar syntax for LLM:** Rattle environment is familiar (Rust-like) because models write it better. Ev borrows the familiarity of Python/TS/Rust (keywords `let`, `if`, `match`, `for`, `try`, `fn`, `cap`, pipelines `|>`, lambda `|x|`).
6. **Testing the contract by breaking:** Part of our testing is “contract robustness”: injecting a bug/leak/undisclosed impact and verifying that the auditor/fund/contract rejects it.

**What we don't take:** No AnTT, no cubical type theory, no source-to-bytecode proof, no huge Rust/Bazel bootstrap, and no undeserved “formally verified” label; We don't rely on Rattle as an ingredient.

## 2. Convergent Path for Intelligence Tools: Code Mode and DSL for Agents

- **Code Mode** has become an established mode with three builds: Cloudflare (V8 isolate on Workers, one `codemode` tool + `search/describe`), Anthropic programmatic calling tool (managed container, Python), and FastMCP Code Mode (Starlark interpreter inside the gateway, 3.1.0 beta). Commonalities: One code tool, on-demand tool discovery (does not load all diagrams in context), one code coordinates multiple steps, and only the final result belongs to the model.
- **BAML v1 (late 2026, Apache-2.0, beta):** Configured compiled language for LLM functions: return type = schema produced by the model; `class`/`enum`/`match`/Loops/Tests/VM and compiles to Python/TS/Ruby/Go clients. **LMQL:** Above Python with limitations and distributions. **DSPy:** Programming not prompting with optimizers.
- **Modeloptic (October 2026):** “Give your agent DSL”; The result: remove the implementation details from the model context, implement determinisms into the software, use the model only for judgment, and get a **structured changelog** of everything the agent commands (because everything goes through defined processes).
- **Agent Capability Standard** (36 atomic capabilities + Workflow DSL classifier + world/trust conflict modeling) and `dsl-kit-mcp` (Rust derivatives generate AST/schema/interpreter/MCP surface for any DSL).

**The bottom line for Evifact:** We are not building “another general language” but rather **a very thin capabilities language**: Program Ev combines sorted capability calls + deterministic transformation logic + controlled decision points; Compiles to IR/bytecode, runs without LLM; Each production/consumption trace has a receipt. The MCP surface becomes small (`evifact_run` language tool + explore/learn/verify tools) because the model writes one program instead of many sequential calls. This reduces tokens, increases precision, and makes “commands” just a human/line-line interface to the language itself.

## 3. Threads of performance and agility: what the published numbers say

Published measurements (varie by building and architecture; take them as a guideline, not a promise):

| Engine | Added volume (stripped) | RSS approximate idle | Note |
|---|---|---|---|
| PUC Lua 5.4 (mlua) | +416 KiB | ~1.95 MiB | Very small; C interpreter; But no system of types/effects |
| LuaJIT | +742 KiB | ~2.05 MiB | JIT; Additional complexity/security |
| QuickJS-NG (rquickjs) | +1.0 MiB | ~2.16 MiB | ES Modern; hello size ~367 KiB (Bellard); Higher memory overhead in intensive allocation |
| wasmi 1.x | +1.4 MiB | ~2.13 MiB | WASM is a deterministic, lightweight interpreter, suitable for embedded systems |
| Rhai | +2.6 MiB | ~2.88 MiB | Rust language included; `eval` should be disabled; No building insulation |
| Starlark-rust | +5.6 MiB | ~6.58 MiB | RSS swells with rings; Good isolation if file downloader is blocked |
| Wasmtime | +7.3 MiB | ~6.56 MiB | Powerful but heavy for limited hardware |
| V8 (for comparison) | ~36.6 MiB (host+runtime) | ~20 MiB | Not an option for limited devices |

- `wasm3` declares ~64KB code and ~10KB RAM (depending on setup), and there are projects like treVM that run WASM on ESP32/ARM Cortex-M (2026) — i.e. **small WASM is much more widespread than Node**.
- **WebAssembly 3.0** (September 2025) and **WASI 0.3** (June 2026, native async via Component Model: `async func`, `stream<T>`, `future<T>`; Wasmtime 46+ turns it on by default; other projects are still on 0.2). The Component Model provides **handles** as runtime capabilities and is suitable for isolating untrusted plugins.
- Security lessons: Construct isolation (WASM sans WASI, Starlark sans fileloader) is what blocks FS/network/processes; Inline interpreters (Rhai) may ship `eval` dangerous unless disabled; Inline JS None `os/process/fetch` is better but heavier.

**Resolution:** **A small Rust kernel** (`evifact` as a single executable, no Node) is the primary distribution for limited CLI/agents/devices; The Ev language is compiled to a small private bytecode executed on a private VM with arena memory, no GC (immutable values ​​+ area reinitialization per call), with fuel counter and memory/time limits. Heavy/unreliable add-ons are optionally replaced with **WASI 0.2/0.3** components that run in wasmi or host, and remain Node/TS for SDK, Studio, and Registry (Worker) only.

## 4. Languages of abilities and influences: a practical theoretical basis

- **Object-capability (ocap):** The only way to do something dangerous is to pass an explicit reference/capability; No surrounding authority. The **Jo** language shows `with`/`allow`/`receives` and “minimum capabilities” and explains the difference: **effects are summed, capabilities are combined and filtered** — the capacity of a file can be broken down into “line reading” only.
- **Effect systems** shows any effects that may occur in the signature; With abilities, type determines *which* ability *and with what power*.
- **WASM Component Model:** capabilities runtime handles; Imports/exports are explicit, their locations can be audited.

**Ev translation:** Each function/capability declares an effect tuple (`net`, `session`, `read`, `write`, `exec`, `fs`, `ui`, `assist`, `secret`, `declassify`, `clock`, `rand`, `download`, `clipboard`); The investigator rejects any trace outside the line. Sensitive values ​​are custom types: `Secret<T>` not printed/serialized/embedded, and `Data<T>` (page/widget/module content) **unauthorized data** Not valid for command/policy/address construction without explicit conversion (prevents converting prompt injection to verb). The capabilities themselves are passed as values ​​from the runtime (`http`, `page`, `secrets`, `human`, `model`) and there is no global name that grants a permission.

## 5. MCP in 2026: What Evifact should support

- Stable review `2025-11-25`: `outputSchema`, `annotations` (widget behavior hints **Untrusted except from trusted server**), `execution.taskSupport` (task-augmented execution), Streamable HTTP with SSE, strict checking for `Origin` (403 for invalid) and OAuth recommendation.
- Current revision `2026-07-28`: **No protocol sessions** (removing `Mcp-Session-Id`) and **No handshake `initialize`@** — every request with `_meta` has the protocol version/client capabilities/client identity, the server must execute **`server/discover`**, and the Streamable HTTP is no longer a GET stream; Allow any JSON Schema 2020-12 in `inputSchema/outputSchema` and `structuredContent` any JSON; Deprecation of Roots/Sampling/Logging, HTTP+SSE, and DCR for ≥12 months.
- **Decision:** The Evifact server supports **both revisions** with `_meta`/`server/discover` negotiation, works statelessly over HTTP (all state lives in capabilities, receipts, and authorized identifiers, not in the session), and uses `outputSchema` + `structuredContent` + truthful `annotations`. Evifact tools do not rely on Sampling/Logging; documentation and stdout/stderr are sufficient.

## 6. Update Resolutions (ADR-0015…ADR-0022)

| ADR | Decision | amends/expands |
|---|---|---|
| **ADR-0015** | **Rust kernel first** (one binary without Node); TS/Node for SDK, Studio, Registry and Addon Code | Partially replaces ADR-0003/0004 (Node≥22 is no longer a requirement for operation) |
| **ADR-0016** | **Ev language is the basic intelligence interface**; CLI/commands, MCP and Code Mode all translate/call the same as AST/IR/VM | extends ADR-0011 (Context/Code Mode) and 08 (MCP) |
| **ADR-0017** | **Total-by-construction**: No infinite loops, no infinite self-recall; `fuel` + Mandatory memory/time limits; Light contract obligations instead of dependent types | New; Inspired by Rattle without proof assistant |
| **ADR-0018** | **Abilities + Effects + Types `Secret<T>`/`Data<T>`@**: No surrounding authority, preventing the flow of secrets/untrusted content to orders/policies | Deepens ADR-0008/0007 |
| **ADR-0019** | **MCP v2 deck** (7 tools, including `evifact_run`) and stateless `2025-11-25` and `2026-07-28` support; v1 names remain aliases | amend 08 |
| **ADR-0020** | **Swappable buffer**: `log` light default (JSONL append + content-addressed blobs) and `sqlite` optional feature for large queries; No C Mandatory | Amends ADR-0012 |
| **ADR-0021** | **Adaptive resource modes** (auto/minimal/standard/full) and stated resource limits for each run; No JIT in the kernel; Optional WASI isolated for extras | New |
| **ADR-0022** | **Revised implementation map**: Language/Parser/Verifier in M0, Rust Kernel + HTTP/CLI/MCP in M1, Browser in M1.5/M2, Verification/Seal/Context M2, Writing/Monitoring M3, Registry/Interfaces M4 | Modify 10 |

## 7. The threads we connected (from research to design)

1. **Rattle:** Contracts + Commitments + Explicit TCB + Agent Skills + “Break Test” → Contracts section in `14` and Quality Rules in `16`.
2. **Code Mode/DSL:** One code tool that returns the final result + keeps determinisms out of the model + structured change log → Ev language + `evifact_run` + `do`/plan.
3. **BAML/LMQL:** “Return type = Schema” and “Model is a sorted function” → `model.ask<T>` as the effect of `assist` on a result achieved from a schema, which has no authority.
4. **Ocap/effects/WASM:** Explicit abilities + effect classes + `Secret`/`Data` → Anti-prompt injection and session leaks.
5. **small numbers:** Lua/Rhai/wasmi and WASI 0.3 → Rust core + small VM + optional WASI; No V8/Node in critical path.
6. **MCP 2026:** No sessions + `server/discover` + `outputSchema`/annotations → Revision compatible server.
7. **Modeloptic:** Each operation via DSL = Structured Change Log → Receipts/Guides, `evifact explain` and `--dry-run`.

## 8. References (links visited on 12-23-2026)

- Rattle: https://github.com/anthropics/rattle — https://rattlelang.net/ — https://rattlelang.net/agent-skills — https://rattlelang.net/verification — https://dlgt.io/blog/anthropic-rattle-verified-language-audit — https://thenewstack.io/anthropic-rattle-verified-language
- Code Mode: https://developers.cloudflare.com/agents/tools/codemode — https://developers.cloudflare.com/agents/model-context-protocol/codemode — https://gofastmcp.com/docs/servers/transforms/code-mode
- BAML/LMQL/DSPy/DSL: https://boundaryml.com/product — https://aidtoolstack.com/compare/dspy-vs-baml — https://lmql.ai/ — https://github.com/eth-sri/lmql — https://www.modeloptic.com/blog/give-your-ai-agent-a-dsl — https://github.com/synaptiai/agent-capability-standard — https://crates.io/crates/dsl-kit-mcp
- Lightness/explainers: https://github.com/aakshintala/fiber/issues/3 — https://bellard.org/quickjs — https://github.com/wasmi-labs/wasmi — https://wasmi-labs.github.io/blog/posts/wasmi-v1.0 — https://github.com/trashguy/luavts — https://github.com/rhaiscript/rhai — https://arxiv.org/html/2604.27570 (treVM)
- WASM/WASI: https://webassembly.org/news/2025-09-17-wasm-3.0 — https://wasi.dev/releases — https://component-model.bytecodealliance.org/design/migrating-to-p3.html — https://webassembly.org/docs/security
- Capabilities: https://blog.sunfishcode.online/what-is-a-capability — http://jo-lang.org/overview/capabilities.html
- MCP: https://modelcontextprotocol.io/specification/2025-11-25 — https://modelcontextprotocol.org/specification/2025-11-25/server/tools — https://modelcontextprotocol.org/specification/2026-07-28/changelog — https://modelcontextprotocol.org/docs/learn/versioning
