# 01 — Background, previous works and references

> Search date: 12-23-2026. Everything here is based on the README/documentation/source codes mentioned at the end of the file. Where the source was experimental or claimed by a team, this is noted.

## 1. The three projects mentioned in the application

### 1.1 goodnight000/api-anything
**Original idea (from README):** “The Web as an API for agents. One agent learns to read from site traffic; All other agents get it for free.” It focuses on **reads** that it learns once and calls in JSON via MCP/CLI/code, with a shared catalog.

**What actually exists (from user repository and branch `feat/browse-extension-bridge`):**
- Ladder of levels: HTTP, page fetch via browser/bridge (tier 2), then CDP on Chrome driver (tier 3) via `API_ANYTHING_CDP=chrome` + `API_ANYTHING_CDP_SESSIONS=user`.
- `learn_site`/`add`/`capture`: exchange capture, process extraction, URL/transaction matching, secrets scanning, joint scanning (`vetShared`), `publish` with clean reboot gateway (`clean replay`), registry.
- Write protection: `allowWrites` on all ports, no learn/fix write (intercept and cancel), send once and retry only on 400/401/403/404, confirm windows `confirm()`.
- Reactive heal: The stored template is sent first and then repaired.
- `graph.ts`/`context.ts`: `find_context` and `context` — A graph of established specifications arranged for context within a textual budget.
- Additional bridges in the branch: `API_ANYTHING_BROWSE` (via OpenCode Browse's CLI, read tier 2 only, with hardened rejection), `API_ANYTHING_CODEX` and `CodexDriver`/`ClaudeDriver` models.
- `src/extensions.ts`: Read-only discovery for Chromium browsers, profiles (`Local State` + `Extensions/<id>/<version>/manifest.json`) and profiles.
- `docs/research/browser-extensions.md`: Facts about ChatGPT/Claude/OpenCode Browse plugins, bridge limitations, and that Browse 0.5.1 does not provide CDP (410 replies on legacy relay routes) and captures the network with credential blocking.

**Important Lesson — Closed PR #386:** Administrator refused to include bridges controlling closed extensions (hijacking of native-host manifest, unprotected drivers, mutable private protocols); Suggest instead the official CDP (`API_ANYTHING_CDP=chrome` + `SESSIONS=user`) for user sessions, or the OpenCode Browse bridge for logged reads only. The user opened Issue #397 to view the Browse-only domain and is waiting for a response.

**What we take at Evifact:**
- A ladder of levels/bridges with explicit rejection of what cannot be guaranteed (`next` illustrative).
- reactive heal + clean reboot portal + vetShared + secrets scan + `allowWrites`.
- Asrar references (`cookie:x`/`session:x`) instead of values.
- graph/context to reduce context.
- README “Web as API” and sharing via the registry.
- Passive lessons (no native hosts hijacking, no unprotected driver, no implicit privileges).

**What we don't do:** Linking Evifact to closed add-on protocols or modifying other people's add-ons; Do not just read websites.

### 1.2 morluto/rea — Reverse Engineer Anything
**Idea (from README):** “See a feature you like? Understand how it works down to the binary level.” A proxy MCP/CLI tool to inspect an application/game/site/binary and explain how the feature works with directories and build a copy for your project.

**The nitty gritty (from `docs/rea-guide.md`):**
- **Session-owned evidence record:** Each MCP call (or CLI process) owns `EvidenceLedger` in memory for immutable records and unknown revisions.
- **`evidence_format: 2`:** Each exported record and package declares the version; Readers reject absence or difference.
- **Evidence ID:** adheres to `subject.identity` and the semantic note; It does not adhere to `evidence_format` itself, nor to the ID, nor to the input paths chosen by the caller. Import recalculates the ID and rejects any mismatches.
- **Provider neutral domain with adapters:** Ghidra, Hopper, IDA, JADX, JavaScript parser and others produce the same directory format. The scope and application do not contain provider code; Dependencies move inward. “JavaScript Application Graph” is a pure model with no side effects.
- **Verification flow** tests whether the refactoring maintains the behavior specified by the analyst.
- **Recommendation to user:** Give the agent a stated goal and one specific question; Ask to cite evidence for each conclusion and name what is not proven.

**What we take:** Evidence history, ID calculation and revalidation on import, format versions and variant rejection, scope separation/converters, mandatory citation, 'unproven' naming, behavioral validation flow, archiving/comparing/paginating evidence.

**What We're Putting Off:** Heavy duty Ghidra/IDA/JADX converters (optional late stage); Evifact is not a substitute for REA in reverse engineering.

### 1.3 kalil0321/reverse-api-engineer
**The idea (from README):** “Turn websites into APIs.” You browse (or let a proxy browse) and you get a clean, type-categorized API client for the endpoints the site actually uses. Works with Claude Code, Codex, and Cursor; PyPI, Python 3.11+, MIT. It has an “agent mode” (example: turning a Steam graphic page into an API client).

**What we take:** Generating classified contracts/codes from real traffic, not theoretical documentation; Integration experience with all programming clients; The idea that an agent can explore it themselves and then deliver clean code.

**What we add/reject:** We don't stop at the code; We add proofs, verification, manifests, permissions enforcement, receipts, anomaly detection, and a context layer.

## 2. Other powerful projects and technologies (extended search)

### 2.1 Capability Compiler (`capability-compiler` on PyPI, 0.1.2 alpha)
- **The Idea:** Monitors a black-box program, safely explores it, and compiles interaction paths into labeled, versioned, and permissioned **capabilities**: inputs, pre/post conditions, validators, and trust derived from implementation guides. Sans LLM is implemented via `cc execute`, `cc serve` (MCP) and Python API. Local first, no account/telemetric. It classifies responses with deterministic semantic case differences.
- **Its location:** The closest direct competitor to Evifact; Its existence proves that the idea has a market, but the distinction must be engineering, not marketing.

### 2.2 Auto: The AGI Compiler (arXiv 2607.04542)
- Records the running of agents via SDK shims, measures the proportion of deterministic behavior seen for each domain, reduces it to **typed task-graph IR** node by node with **power effects and uncertainty classes**, extracts the symbolic parts with synthetic programming (enumerative + LLM-guided with counterexamples), distills the rest to small specialists, verifies each candidate with behavioral nodes via **differential replay**, and emits **cognition binaries** on Manifest's WebAssembly announces **measured numbers only** and powers actually imposed by the sandbox.
- **What we take:** Measure determinism, IR with effects/uncertainty, modular programming, distillation, differential verification, signed “execution trace” version with measured numbers.

### 2.3 Proof-Carrying Agents (PCA) — Research Model (GitHub: Pranshurs/proof-carrying-agents)
- Constantly checks trust, information flow, influences, capabilities, and protocol constraints, then issues **bare bearer certificates** that are re-verified by a separate examiner** depending on the publisher's environment; Then the reference runtime accepts and monitors. Principle: “Model outputs are data, not authority. The producer may demand and use authority; But he cannot establish the authority by which he is judged.” Not yet a production security guarantee (research model).
- **What we take:** Separation of producer and examiner, examination of the manifest/effects before acceptance, the principle that power does not give itself validity.

### 2.4 Proofwright (GitHub: bogacsmz/proofwright)
- Evidence-based verification of programming agents: countertests + AST rooting + hashed log, deterministic without network. Addresses the question “Is the work done?” No, “Did the agent lie?”
- **What we take:** The countertest is part of the verification, and the hash is part of the receipt.

### 2.5 Stagehand (Browserbase)
- `act/observe/extract` interfaces for browser agents. Cache authentication: stores `act/observe/extract` results on the server to reduce the cost of LLM; The cache key is part of the instructions, page content, and options. It intentionally does not include the model settings so that changing the model does not invalidate the cache. Some calls are not eligible. Self-repair when page changes.
- **What we take:** Cache and reuse, key stability across models, self-healing — but at the level of combined capacity, not the level of appeal.

### 2.6 browser-use / Skyvern / Note / Hyperbrowser / Induced AI
- Class “agents browsing with natural intent” that decides each click with an LLM at runtime; Induced AI promoted “learn once, execute deterministically” via API. Infrastructure (cloud/isolated browsers) is a mature market.
- **Our relationship:** Complementarians: Evifact aggregates the repetitive behavior produced by these people into realized capabilities; Their cloud browsers can later be used as a playback adapter.

### 2.7 Playwright MCP/chrome-devtools-mcp
- MCP servers give the agent browser tools: the first for controlling via engines, the second for performance/network/console diagnosis. Category distinction: “Tools that give your agent eyes and hands” vs. “Task pool tool.”
- **What we take:** Use them as bridge adapters when present, and use CDP/Playwright internally for proprietary profiles.

### 2.8 mitmproxy2swagger (alufers)
- Converts mitmproxy or HAR files to OpenAPI 3.0 (“Automated reverse engineering of motion capture REST interfaces”).
- **What we take:** Capture as raw evidence source, import/export to OpenAPI 3.1; We add what follows: conditions, verification, sessions, secure writing, and execution capacity.

### 2.9 Cloudflare Code Mode / Anthropic Skills
- **Code Mode:** Incremental detection of tools (`search`/`describe`), and running code that calls the tools and passes the intermediate results inside a box, so that only the final value returns to the model; Multitool tasks with greater efficiency and generalizability.
- **Skills:** Gradual disclosure of skills (short file + references when needed).
- **What we take:** Context Compiler core: short tag, search/description, sandbox implementation, returns min.

### 2.10 WebMCP (W3C Web Machine Learning Community Group — Draft December 2026, revised December 16; not a W3C standard and only experimental)
- An interface that allows web applications to provide web-based JavaScript tools to AI agents.
- **What we take:** WebMCP consumption adapter within Browser Fabric: If the site declares tools, they are used and recorded as directories/capabilities instead of guessing. Evifact can also **deploy** optional WebMCP tools from collaborating sites later.

### 2.11 MCP servers for reverse engineering: GhidraMCP (LaurieWired), IDA Pro MCP (mrexodia), GhidrAssistMCP, ReVa, etc.
- The largest servers (GhidraMCP ~12k stars, IDA Pro MCP ~13.6k as of inventory 2026-12-03) show maturity of “proxy evidence from specialized tools”. Compatibility with Whisper/other tools.
- **What we take:** Proof of “evidence from specialized tool to agent” style; Evifact later embraces them as optional adapters (not as replacements).

### 2.12 Capacity records and concepts for agents
- **ClawHub** (OpenClaw skills/plugins history, vector search, build builds).
- **agentcaps/registry** (ARD enterprise registry for approved agent capabilities).
- **ACDS — Agent Capability Declaration SDK**: A strict JSON manifest that declares capabilities before implementation (not an implementation framework).
- **Agents Shipgate**: A static deterministic integration gateway (no runtime/network) for reviewing the readiness of agent tool skins (MCP/OpenAPI/…).
- **What we take:** Machine-readable manifest, quality before authority portal, indexing/accreditation ideas; Evifact requires a clean reboot + guides not just a statement.

### 2.13 Athar (Abdur-Rafay-AR/athar) — coincidence of name
- Local time-travel debugger for multi-agent systems: SQLite WAL logging, hooks/states, freeze/branch/restart. The noun “athar” is used here; So we chose **Evifact**.
- **What we take:** SQLite WAL, SHA-256 fingerprinted step log, state reboot capability — useful technical concepts.

### 2.14 ISNAD (alizahidraja/isnad)
- “Score for each agent/detector/model in the claim chain”: chain of narrators/carriers, reliability estimate, weak link chain, serve/review/quarantine decision, signed audit trail (SHA-256/HMAC/Ed25519 + Merkle log). The name is also used.
- **What we take:** The idea of ​​the “weakest link” in the chain of evidence, Merkle’s appendix, the classification of decisions.

### 2.15 mozzo.ai — “The agent loop is an interpreter. We compiled it.” (September 2026)
- Announced production numbers: 346 agent programs, 1,729 runs; 40% fewer model calls per run, 2.2x fewer tool call errors, one program over its 393 runs of one assembly. (Published claim by team, no independent verification.)
- **What we take:** A commercial confirmation of the thesis of “aggregation rather than interpretation,” and the importance of measuring “determinism.”

### 2.16 Postman 2026 State of the API (November 18, 2026)
- 55.6% in production or trying MCP, 23.8% already in production; Proxy requests to the Postman API via MCP grew 3.3x from May to October to over 2 million/month; 18,000 Postman CLI installations recalled by programming agents in one week; **37.7% have not enabled any agent discovery** although 12.2% see agent recommendations as a key factor for choosing an API.
- **Our take:** Detection, cost and trust are the real issue; Evifact sells “reliable discovered capabilities” not “another automation tool.”

### 2.17 Encountered alternatives/names checked
- **Tabayyun** (Cerallips/Saudi platform/Islamic research), **Athar** (Proxy proofreader), **Isnad** (Trust chain/Security), **Vericap** (Carbon finance), **Provenact** (Institutional decision assurance/Ubertus). **Evifact** There were no published software results in today's scan; Inspection is not a legal guarantee.

## 3. Table “What do we take from what?”

| Source | The transferred idea | has its place in Evifact |
|---|---|---|
| api-anything | Ladder levels, reactive heal, registry with clean replay, secrets for references, `allowWrites`, graph/context | Runtime/Adapters/Registry/Context |
| rea | Immutable Evidence Record, Verifiable EvidenceID, Verifiable Versions, Mandatory Citation, “Unproven”, Neutral Adapters | Evidence + Verifier + Reports |
| reverse-api-engineer | Generate compiled nodes/code from real traffic and integrate with programming agents | Compiler + SDKs + Interop |
| Capability Compiler | Path → Capability Documented Executable None LLM, Conditions/Verifiers | Product thesis (with additional highlighting) |
| Auto (AGI Compiler) | Determinism Measurement, IR Effects/Uncertainty, Symbolic Extraction, Distillation, Differential Restart, Powered Box | Compiler + Verifier + Runtime |
| Proof-Carrying Agents | Independent Examiner, “Outputs are Data Not Authority”, Capacity Enforcement | Seal + Runtime + Security |
| Proofwright | Countertests + Hash Record | Verifier + Receipt |
| Stagehand | Fixed key cash across models + self-healing | Context/Replay/Heal |
| Cloudflare Code Mode / Skills | Incremental detection, codebox, incremental disclosure | Context Compiler + MCP |
| WebMCP | Tools announced from the site | Browser Fabric adapter |
| OpenCode Browse / Codex / Claude bridges | Realistic experiences in accessing the user's browser; Browse tool-level read-only, CDP attach for sessions | Browser Fabric (with private/closed denial) |
| Athar | SQLite WAL + Hash Steps + Restart | Store/Ledger |
| ISNAD | Weakest link + Merkle history + decisions | Evidence graph/trust (optional) |
| mitmproxy2swagger | HAR→OpenAPI | Adapters/Interop |
| ACDS / Agents Shipgate / ClawHub / agentcaps | Manifest, Screening Gate, Registry | Registry |
| Postman 2026 / mozzo.ai | Market and empirical validation | Strategy/KPIs |

## 4. References (links)

**Basic Three**
- https://github.com/goodnight000/api-anything — and README: https://raw.githubusercontent.com/goodnight000/api-anything/main/README.md
- https://github.com/goodnight000/api-anything/pull/386 (closed) and https://github.com/goodnight000/api-anything/issues/397 (scope proposal)
- https://github.com/morluto/rea — Guides guide: https://github.com/morluto/rea/blob/main/docs/rea-guide.md
- https://github.com/kalil0321/reverse-api-engineer

**Additional**
- Capability Compiler: https://pypi.org/project/capability-compiler/
- Auto: The AGI Compiler: https://arxiv.org/html/2607.04542v1
- Proof-Carrying Agents: https://github.com/Pranshurs/proof-carrying-agents
- Proofwright: https://github.com/bogacsmz/proofwright
- Stagehand caching: https://docs.stagehand.dev/v4/best-practices/caching
- Browser Agents Comparison: https://github.com/RyanAlberts/best-of-Agent-Harnesses/blob/main/comparisons/browser-agents.md
- mitmproxy2swagger: https://github.com/alufers/mitmproxy2swagger
- Cloudflare Code Mode: https://developers.cloudflare.com/agents/tools/codemode
- WebMCP: https://webmachinelearning.github.io/webmcp/
- AI RE tools inventory: https://abliterator.ai/ai-reverse-engineering
- GhidraMCP: https://github.com/LaurieWired/GhidraMCP — IDA Pro MCP: https://github.com/mrexodia/ida-pro-mcp
- ClawHub: https://github.com/openclaw/clawhub — agentcaps/registry: https://github.com/agentcaps/registry
- ACDS: https://github.com/Hashtrust-technology-private-limited/agent-capability-declaration-sdk
- Agents Shipgate: https://github.com/ThreeMoonsLab/agents-shipgate
- Athar: https://github.com/Abdur-Rafay-AR/athar — ISNAD: https://github.com/alizahidraja/isnad
- mozzo.ai: https://mozzo.ai/blog/compiling-ai-agents
- Postman 2026 State of the API: https://blog.postman.com/2026-state-of-the-api-report-agents-are-in-production-and-most-apis-arent-ready
- OpenCode Browse: https://github.com/anomalyco/browse — https://opencode.ai/product/browse

**Local references (user branch, read-only)**
- `C:\Users\Node\Desktop\api anything\api-anything\docs\research\browser-extensions.md`
- `C:\Users\Node\Desktop\api anything\api-anything\docs\DESIGN.md`
- `src/browse.ts`, `src/extensions.ts`, `src/attach.ts`, `src/browser.ts`, `src/codex.ts`, `src/codex-driver.ts`, `src/claude.ts`, `src/claude-driver.ts`, `src/heal.ts`, `src/vet.ts`, `src/clean.ts`, `src/context.ts`, `src/graph.ts`
