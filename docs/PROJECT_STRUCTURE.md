# هيكل المستودع المستهدف (Monorepo)

> مستودع جديد مستقل: `C:\Users\Node\Desktop\new project` (أو مستودع git جديد باسم `evifact`). لا علاقة بـ`api-anything` ولا يعدّله.

```text
evifact/
├─ README.md
├─ LICENSE                         # Apache-2.0 (مقترح، pending ADR-0002)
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
├─ docs/                           # هذه الوثائق (تُنقل هنا)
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
├─ specs/                          # المصدر الرسمي للمخططات (JSON Schema 2020-12)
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

## تحديث ديسمبر 2026: النواة Rust وهيكل اللغة (ADR-0015/0016/0022)

> النواة التشغيلية أصبحت Rust؛ شجرة `packages/` أعلاه تبقى صالحة لـSDK وStudio والريجستري وسكربتات الاختبار فقط. حيث يتعارض الجدول أدناه مع الشجرة/التبعيات أعلاه فهو المعتمد.

```text
evifact/
├─ crates/
│  ├─ ev-syntax/                   # lexer/parser/AST قانوني/pretty + conformance fixtures
│  ├─ ev-check/                    # أنواع/آثار/كلية/عقود/التزامات/تشخيصات E1xxx–E5xxx
│  ├─ ev-ir/                       # AST → IR/capability + bytecode evc/v1 + JCS/SHA-256
│  ├─ ev-vm/                       # VM صغير بلا GC/JIT + fuel/ذاكرة/وقت
│  ├─ ev-runtime/                  # effect broker، منح/سياسة، ختم، سجل JSONL+CAS، إيصالات
│  ├─ ev-stdlib/                   # دوال نقية + بروتوكولات القدرات
│  ├─ ev-bridge-cdp/               # CDP attach
│  ├─ ev-bridge-extension/         # عميل WS للإضافة (الملفات نفسها في packages/bridge-extension)
│  ├─ ev-bridge-bidi/              # WebDriver BiDi (M3/M4)
│  ├─ ev-bridge-http/              # HTTP/API adapter
│  ├─ ev-bridge-cli/               # CLI/PTY/FS مع قوائم سماح
│  ├─ ev-bridge-mcp/               # جسور أدوات/MCP للقراءة المعلنة
│  ├─ ev-bridge-webmcp/            # WebMCP consumer (لاحقًا)
│  ├─ ev-bridge-osui/              # fallback وصولية (بمنح صريح)
│  ├─ evifact-cli/                 # أوامر CLI (thin over runtime)
│  ├─ evifact-mcp/                 # خادم MCP v2 (stdio/HTTP) + توافق v1
│  └─ evifact-daemon/              # REST/WS/SSE + jobs/watch + context compiler (اختياري)
├─ specs/
│  ├─ ... (المخططات السابقة)
│  ├─ program.schema.json          # AST برنامج Ev v1
│  ├─ evifact-lang.ebnf            # قواعد 언어 Ev
│  └─ conformance/                 # fixtures قبول/رفض (M0)
├─ templates/
│  ├─ ... (السابقة)
│  └─ program.template.ev          # مثال .ev
├─ docs/
│  ├─ ... (السابقة + 13–31)
└─ packages/                       # TypeScript (ليست في مسار تشغيل Ev)
   ├─ sdk-js/, sdk-python/
   ├─ studio/ (apps/)
   ├─ registry-client/
   ├─ bridge-extension/            # مصدر MV3 (متصفح)
   ├─ skills/                      # Agent Skills (بطاقة Ev + مراجع)
   ├─ registry/                    # Worker + D1
   └─ benchmarks/ + test/          # JS/Python harnesses وتكامل بيني
```

### تبعيات النواة (Rust)
- `serde`/`serde_json` (JSON/AST)، `sha2`، `ed25519-dalek`، `blake3?` (اختياري)، `unicode-normalization` (NFC)، `rustls`/`reqwest` (HTTP فقط عند تفعيل الجسر)، `tokio` (daemon/HTTP/WS؛ يفضَّل عدم إدخاله في `evifact run` بلا daemon)، `wasmi` (ميزة اختيارية اختيارية للمكوّنات WASI).
- **ممنوع في النواة:** V8/Node، محرّك SQLite إلزامي (ميزة اختيارية)، JIT، تحميل مكتبات أصلية ديناميكية، أطر ويب ثقيلة، تبعيات تتصل بالشبكة افتراضيًا.
- **الهدف:** `evifact` ثنائي واحد بلا تبعيات زمن تشغيل؛ حجم/ذاكرة/بدء وفق ميزانيات `16` §5 المقاسة في CI.

## تبعيات مسموحة (مبدأ الحد الأدنى)

| الحزمة | استخدام |
|---|---|
| `zod` | مخططات وقت التشغيل + توليد JSON Schema |
| `ws` | WebSocket للـdaemon/الإضافة |
| `undici` (مدمج في Node) | HTTP client |
| `@modelcontextprotocol/sdk` (أو تنفيذ رقيق) | MCP |
| `node:sqlite` (Node ≥22) | تخزين SQLite WAL |
| `@noble/ed25519` / `node:crypto` | Ed25519/تشفير |
| `biome`, `typescript`, `tsx` | تطوير/بناء/اختبار |

**ممنوع في النواة:** أطر ويب ثقيلة، مكتبات متصفح ضخمة (Playwright للاختبار الجانبي فقط)، تبعيات تتصل بالشبكة افتراضيًا، أي كود خاص بموقع/مزوّد.

## قواعد الكود

- TypeScript strict، ESM فقط، `node:` imports، بلا `any` غير مبرر.
- النطاق (`domain`/`canonical`/`evidence` الحسابات) بلا I/O.
- كل مسار أمني (توقيع/تحقق/صندوق/مصادقة daemon/رسائل الإضافة) يحتاج اختبارات سلبية ومراجعة.
- الأخطاء من نوع `EvifactError(code, message, next)` فقط.
- لا أسرار/توكنات في الشيفرة أو الاختبارات؛ تُولَّد عشوائيًا وقت الاختبار.
- المخططات تُولَّد من `specs/` أو Zod بشكل أحادي المصدر مع اختبار تطابق.
- الالتزام بالتنسيق/اللينت عبر Biome؛ اختبارات `node:test`.
