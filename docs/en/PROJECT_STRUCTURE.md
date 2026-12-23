# Target repository structure (Monorepo)

> New standalone repository: `C:\Users\Node\Desktop\new project` (or a new git repository named `evifact`). It has nothing to do with `api-anything` and does not modify it.

```text
evifact/
├─ README.md
├─ LICENSE # Apache-2.0 (suggested, pending ADR-0002)
├─ SECURITY.md
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ package.json                    # pnpm workspaces + scripts
├─ pnpm-workspace.yaml
├─ tsconfig.base.json
├─ biome.json
├─ .github/
│  ├─ workflows/ci.yml             # windows/macos/linux + node 22/24
│  ├─ workflows/nightly.yml        # benchmark/E2E/audit
│  ├─ ISSUE_TEMPLATE/
│  └─ dependabot.yml
├─ docs/ # these documents (move here)
│  ├─ 00-executive-summary.md
│  ├─ 01-prior-art-and-references.md
│  ├─ 02-product-spec.md
│  ├─ 03-architecture.md
│  ├─ 04-browser-fabric.md
│  ├─ 05-capability-and-evidence-spec.md
│  ├─ 06-context-and-ai-engine.md
│  ├─ 07-security-and-trust.md
│  ├─ 08-interfaces-and-integrations.md
│  ├─ 09-registry-and-ecosystem.md
│  ├─ 10-roadmap-and-execution.md
│  ├─ 11-testing-ops-and-compatibility.md
│  ├─ 12-decisions-and-glossary.md
│  └─ adr/ADR-0001-name.md ...
├─ specs/ # The official source for schemas (JSON Schema 2020-12)
│  ├─ evidence.schema.json
│  ├─ capability.schema.json
│  ├─ manifest.schema.json
│  ├─ receipt.schema.json
│  ├─ capability-card.schema.json
│  └─ bridge-grant.schema.json
├─ templates/
│  ├─ capability.template.json
│  ├─ bridge-grant.template.json
│  └─ adr-template.md
├─ packages/
│  ├─ canonical/                   # JCS, sha256, ed25519, ids
│  ├─ domain/                      # types, policies, errors, ids (pure)
│  ├─ evidence/                    # ledger: append/verify/export/checkpoint
│  ├─ ir/                          # capability IR + manifest/receipt builders
│  ├─ compiler/                    # deterministic extraction + model assist interface
│  ├─ verifier/                    # differential replay, counterfactual, metrics
│  ├─ seal/                        # hashing/signing/pack/secret scan
│  ├─ runtime/                     # sandbox, effect enforcement, receipts
│  ├─ context/                     # cards, search/describe, code-mode host
│  ├─ adapters/
│  │  ├─ http/
│  │  ├─ browser-cdp/
│  │  ├─ browser-extension/        # WS client to companion extension
│  │  ├─ browser-bidi/             # later
│  │  ├─ tool-bridge/              # OpenCode Browse, MCP bridges
│  │  ├─ webmcp/
│  │  ├─ cli-pty/
│  │  └─ os-ui/
│  ├─ bridge-extension/            # MV3 companion extension source + build
│  │  ├─ manifest.json
│  │  ├─ src/background.ts
│  │  ├─ src/protocol.ts
│  │  ├─ src/content/
│  │  └─ src/popup/
│  ├─ daemon/                      # local control plane (REST/WS/SSE, jobs, auth)
│  ├─ mcp/                         # MCP server stdio/http (8 tools)
│  ├─ cli/                         # evifact CLI
│  ├─ sdk-js/                      # TS/JS client + generated types
│  ├─ sdk-python/                  # (later)
│  ├─ registry-client/             # publish/pull/search
│  └─ skills/                      # Skill packs (OpenCode/Claude/Codex/Hermes)
├─ apps/
│  └─ studio/                      # optional separate UI (Tauri/Next) over daemon API
├─ registry/                       # optional registry service (Worker + D1 / Node)
├─ fixtures/
│  ├─ http/                        # local API server fixture
│  ├─ web/                         # local test pages + extension test page
│  ├─ cli/
│  └─ mcp/
├─ benchmarks/
│  ├─ tasks/                       # 20 local benchmark tasks
│  └─ run.ts                       # token/latency/success/report
├─ scripts/
│  ├─ build.mjs
│  ├─ release.mjs
│  └─ gen-schemas.ts               # zod -> JSON Schema export
└─ test/                           # cross-package integration/E2E only
```

## December 2026 update: Rust kernel and language structure (ADR-0015/0016/0022)

> The operational kernel became Rust; The `packages/` tree above remains valid for SDK, Studio, registry, and test scripts only. Where the table below conflicts with the above tree/dependencies it is approved.

```text
evifact/
├─ crates/
│ ├─ ev-syntax/#lexer/parser/AST legal/pretty + conformance fixtures
│ ├─ ev-check/ # types/effects/total/contracts/commitments/diagnostics E1xxx–E5xxx
│  ├─ ev-ir/                       # AST → IR/capability + bytecode evc/v1 + JCS/SHA-256
│ ├─ ev-vm/ # small VM without GC/JIT + fuel/memory/time
│ ├─ ev-runtime/# effect broker, grant/policy, seal, JSONL+CAS log, receipts
│ ├─ ev-stdlib/ # Pure functions + capabilities protocols
│  ├─ ev-bridge-cdp/               # CDP attach
│ ├─ ev-bridge-extension/ # WS client for extension (same files in packages/bridge-extension)
│  ├─ ev-bridge-bidi/              # WebDriver BiDi (M3/M4)
│  ├─ ev-bridge-http/              # HTTP/API adapter
│ ├─ ev-bridge-cli/ # CLI/PTY/FS with grace lists
│ ├─ ev-bridge-mcp/ # tools/MCP bridges for declared reading
│ ├─ ev-bridge-webmcp/# WebMCP consumer (later)
│ ├─ ev-bridge-osui/ # fallback access (granted explicitly)
│ ├─ evifact-cli/ # CLI commands (thin over runtime)
│ ├─ evifact-mcp/ # MCP server v2 (stdio/HTTP) + v1 compatibility
│ └─ evifact-daemon/ # REST/WS/SSE + functions/watch + context compiler (optional)
├─ specs/
│ ├─ ... (previous charts)
│ ├─ program.schema.json # AST Program Ev v1
│ ├─ evifact-lang.ebnf # Rules 언어 Ev
│ └─ conformance/ # fixtures Accept/Reject (M0)
├─ templates/
│ ├─ ... (previous)
│ └─ program.template.ev # example .ev
├─ docs/
│ ├─ ... (previous + 13–31)
└─ packages/ # TypeScript (not in Ev runpath)
   ├─ sdk-js/, sdk-python/
   ├─ studio/ (apps/)
   ├─ registry-client/
   ├─ bridge-extension/ # MV3 source (browser)
   ├─ skills/ # Agent Skills (Ev Card + References)
   ├─ registry/                    # Worker + D1
   └─ benchmarks/ + test/ # JS/Python harnesses and interoperability
```

### Kernel dependencies (Rust)
- `serde`/`serde_json` (JSON/AST), `sha2`, `ed25519-dalek`, `blake3?` (optional), `unicode-normalization` (NFC), `rustls`/`reqwest` (HTTP only when bridge is enabled), `tokio` (daemon/HTTP/WS; preferably not in `evifact run` no daemon), `wasmi` (feature Optional (optional for WASI components).
- **Forbidden in kernel:** V8/Node, mandatory SQLite engine (optional feature), JIT, loading of dynamic native libraries, heavy web frameworks, dependencies connected to the network by default.
- **Goal:** `evifact` A single binary with no runtime dependencies; Volume/memory/start according to `16` §5 budgets measured in CI.

## Allowed dependencies (minimum principle)

| Package | Use |
|---|---|
| `zod` | Runtime Schemas + JSON Schema Generation |
| `ws` | WebSocket for daemon/plugin |
| `undici` (Built-in Node) | HTTP client |
| `@modelcontextprotocol/sdk` (or thin implementation) | MCP |
| `node:sqlite` (Node ≥22) | SQLite WAL storage |
| `@noble/ed25519` / `node:crypto` | Ed25519/Encryption |
| `biome`, `typescript`, `tsx` | Develop/Build/Test |

**Forbidden in the kernel:** Heavy web frameworks, large browser libraries (Playwright for side testing only), dependencies that connect to the network by default, any site/provider specific code.

## Code rules


- Range (`domain`/`canonical`/`evidence` accounts) None I/O.
- Each security path (signature/verification/box/authentication daemon/add messages) needs passive testing and auditing.
- Errors of type `EvifactError(code, message, next)` only.
- No secrets/tokens in the code or tests; Randomly generated at test time.
- Schemas are generated from `specs/` or Zod unilaterally with a matching test.
- Commitment to formatting/lint via Biome; `node:test` tests.
