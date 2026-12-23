# 03 — المعمارية

> تحديث ديسمبر 2026: النواة أصبحت Rust + لغة Ev (ADR-0015/0016/0022). التفاصيل الكاملة في `13–16`؛ القسم `12` أدناه يلخّص الأثر المعماري ويحل محل أجزاء من §5/§6/§7/§10.

## 1. المبادئ المعمارية

1. **نطاق نقي (Pure Domain):** القرارات الحسّاسة (التحقق، السلطة، السياسة، حساب المعرّفات) دوال نقية بلا I/O ولا شبكة، قابلة للاختبار والتدقيق.
2. **الفصل بالحدود:** `generator` (المُجمِّع/الموديل) لا يملك السلطة؛ `verifier`/`checker` منفصل؛ `runtime` يفرض؛ `ledger` يخزّن. (مبدأ PCA.)
3. **المحرك هو مصدر الحقيقة:** UI/CLI/MCP/أي وكيل مجرد عملاء للمحرك عبر الـdaemon.
4. **محلي أولًا:** كل شيء يعمل بلا شبكة؛ الريجستري والسحابة إضافات.
5. **الإضافات (Adapters) حدود مقايضة:** كل جسر/سطح يعلن بدقة قدراته وحدوده؛ ما لا يستطيع ضمانه يُرفض ولا يُخمَّن.
6. **إصدارات صريحة وقابلة للترحيل:** لكل صيغة `v1`؛ رفض الإصدارات غير المعروفة بدل التخمين.
7. **أقل افتراضات:** حزم صغيرة، واجهات مستقرة، لا اعتماد على إضافات مغلقة أو بروتوكولات خاصة.

## 2. مخطط النظام (C4 مبسّط)

```mermaid
flowchart TB
  subgraph Clients["العملاء / الوكلاء"]
    H[Hermes]
    O[OpenCode / Claude Code / Codex / Cursor]
    UI[Evifact Studio — UI منفصل]
    SDK[SDK TS/Python]
    CLI[evifact CLI]
  end

  subgraph Daemon["Evifact Daemon (محلي)"]
    API[Control API: REST/WS/SSE \n MCP stdio/http]
    AUTH[Auth/Pairing + Grants + Policy Engine]
    JOBS[Job Queue + Locks + Scheduler (Watch)]
    CTX[Context Compiler\ncards / search / describe / Code Mode]
    ENGINE[Domain Core]
    LEDGER[(Evidence Ledger\nSQLite WAL + hash chain)]
    STORE[(Capabilities + Packs\ncontent-addressed)]
    SEC[(Secrets/Session refs\nOS keychain + sealed store)]
  end

  subgraph Core["Domain Core (نقية)"]
    IR[Capability IR + Schemas]
    COMP[Compiler\n(deterministic extraction + model assist)]
    VER[Verifier\ndifferential replay + counterfactual]
    SEAL[Sealer/Manifest\nEd25519 + measured guarantees]
    RT[Runtime/Sandbox\neffect enforcement + receipts]
  end

  subgraph Fabric["Browser/System Fabric (محوّلات)"]
    CDP[CDP Attach\n(Chrome/Edge/Brave/...)]
    EXT[Evifact Bridge Extension (MV3)\nloopback WS + chrome.debugger]
    BIDI[WebDriver BiDi\n(Firefox/Safari)]
    MCPB[Tool Bridges\nOpenCode Browse / Playwright MCP / ...]
    WEBMCP[WebMCP Consumer]
    HTTP[HTTP/API adapter]
    CLIADP[CLI/PTY + FS]
    OSUI[OS UI/accessibility fallback]
  end

  subgraph Targets["الأهداف"]
    WEB[تطبيقات ويب/جلسات مسجّلة]
    APIS[HTTP APIs]
    COMMANDS[أدوات CLI/تطبيقات سطح مكتب]
    EXT3[ملحقات المتصفح\n(UI/service worker/صفحات extension)]
  end

  H & O & SDK & UI --> API
  CLI --> API
  API --> AUTH --> JOBS --> ENGINE
  ENGINE <--> CTX
  ENGINE --> COMP & VER & SEAL & RT
  COMP --> LEDGER
  VER --> LEDGER
  RT --> LEDGER
  ENGINE <--> LEDGER & STORE & SEC
  COMP & VER & RT --> Fabric
  Fabric --> Targets
  EXT <--> WEB
  CDP <--> WEB
  EXT --> EXT3
  MCPB --> EXT3
```

## 3. تدفق التجميع (Compile Pipeline)

```mermaid
flowchart LR
  A[Trajectory + Evidence] --> B[Semantic Diff & Classification]
  B --> C[Typed Task IR]
  C --> D{Witnessed deterministic?}
  D -- نعم --> E[Symbolic extraction:\nHTTP templates, semantic locators, state machines]
  D -- لا --> F[Model-assisted planning /\nspecialist distillation (optional)]
  E --> G[Verifier synthesis:\npre/postconditions + counterfactual checks]
  F --> G
  G --> H{Differential replay\n+ holdout + clean run}
  H -- فشل --> I[Report + limits + more evidence]
  H -- نجاح --> J[Seal manifest:\nmeasured guarantees + effects + evidence IDs]
  J --> K[Capability artifact\n(draft→verified→sealed)]
```

**قاعدة ذهبية:** مخرجات أي موديل تدخل كـ«مقترح مسودة» ضمن قيود المخطط والسياسة؛ لا يمكنها:
- إعلان تأثيرات أقل من الواقع،
- إصدار توقيع،
- تجاوز الفاحص/المُتحقِّق،
- إضافة أسرار،
- منح نفسها صلاحية.

## 4. تدفق التنفيذ

```mermaid
sequenceDiagram
  participant A as Agent/UI/CLI
  participant D as Daemon
  participant P as Policy+Sandbox
  participant B as Adapter (e.g. Extension/CDP)
  participant L as Evidence + Receipts
  A->>D: call(cap_id, input, grants?, allowWrites?)
  D->>D: validate input schema + load sealed capability (hash check)
  D->>P: evaluate effects vs grants + write gate
  alt غير مصرح
    P-->>A: blocked {code, next}
  else مصرح
    P->>B: execute IR step(s) with only declared effects
    B-->>P: observations/results/evidence events
    P->>L: append evidence records + run receipt
    P-->>A: result + receipt_id + evidence_refs
  end
```

## 5. الحزم (Monorepo)

| الحزمة | المسؤولية | قيود |
|---|---|---|
| `packages/domain` | أنواع، مخططات zod/JSON Schema، معرّفات، أخطاء، سياسة، ترتيب/نقاء | بلا I/O، بلا Node APIs |
| `packages/canonical` | JSON Canonicalization (RFC 8785)، SHA-256، base32/hex، Ed25519 wrappers | نقي |
| `packages/evidence` | Ledger، سلسلة hash، إلحاق، استعلام، تحقق مستقل، تصدير/استيراد | وصول للتخزين عبر واجهة |
| `packages/ir` | تعريف IR والقدرة والمانيفست والإيصال والبطاقة | مخططات مصدر واحد |
| `packages/compiler` | خفض المسار إلى IR، استخراج حتمي، تركيب مدققين، محرك اقتراحات LLM خلف واجهة | لا يوقّع ولا ينفّذ تأثيرات |
| `packages/verifier` | إعادة تشغيل تفاضلية، اختبارات مضادة، holdout، إحصاءات، حكم | لا يكتب إلا سجلات تحقق |
| `packages/seal` | حساب hash، توقيع/تحقق، بناء pack، فحص أسرار | لا يقرأ أسرارًا خامة |
| `packages/runtime` | تنفيذ القدرة داخل صندوق، فرض التأثيرات، إيصالات، إعادة محاولة آمنة | يرفض أي أثر غير معلن |
| `packages/context` | بطاقات، بحث/وصف، Code Mode host، ميزانيات توكن | لا يسرّب أدلة خامة |
| `packages/adapters/http` | تنفيذ HTTP/API، استيراد OpenAPI/HAR | احترام السياسة |
| `packages/adapters/browser-cdp` | CDP attach، جلسات، اعتراض، لقطات، شبكة | يعلن الحدود |
| `packages/adapters/browser-bidi` | Firefox/Safari WebDriver BiDi | يعلن الحدود |
| `packages/adapters/browser-extension` | عميل يتحدث مع إضافة Evifact عبر loopback WS | لا يثق بالشبكة المحلية بلا توكن |
| `packages/adapters/tool-bridge` | جسور MCP/CLI (OpenCode Browse، Playwright MCP، …) | قراءة/حدود معلنة |
| `packages/adapters/webmcp` | استهلاك أدوات WebMCP | نفس سياسة الأدلة |
| `packages/adapters/cli-pty` | طرفية/أوامر/ملفات | قوائم سماح |
| `packages/adapters/os-ui` | fallback وصولية/ماوس/لوحة | يتطلب منحًا صريحًا |
| `packages/bridge-extension` | كود إضافة MV3 المرافقة (manifest, background, content, popup) | صلاحيات دنيا، موافقة المستخدم |
| `packages/daemon` | HTTP/WS/SSE، auth، jobs، locks، مراقبة، مصدر الحقيقة | loopback فقط |
| `packages/mcp` | خادم MCP (stdio + HTTP) بأدوات قليلة | رقيق فوق المحرك |
| `packages/cli` | أوامر المستخدم | رقيق |
| `packages/sdk-js` / `packages/sdk-python` | عملاء مُصنّفون | عقود مولّدة |
| `packages/registry-client` | publish/pull/search | يتحقق قبل التثبيت |
| `packages/skills` | Skill لـOpenCode/Claude/Codex/Hermes + prompt pack | إفصاح تدريجي |
| `apps/studio` | UI منفصل (اختياري) | يتصل بالـdaemon فقط |
| `registry/` | خدمة الريجستري (اختياري، Cloudflare Worker + D1) | لا يحتفظ بأسرار |

> ملاحظة: جسر `browser-cdp` في Evifact يملك بنفسه اعتراض `Fetch` وحماية الكتابة والتحويلات، لأن الإضافة/CDP يعطينا تحكمًا خامًا. أما جسر `tool-bridge` (مثل Browse) فلا يدّعي هذه الضمانات؛ يُستخدم للقراءات فقط ويُعلن `limitations` في القدرة.

## 6. نموذج العمليات (Process Model)

```text
evifact (CLI) ──(named pipe/localhost + token)──► evifactd (daemon per user)
                                                      ├─ SQLite WAL (single writer)
                                                      ├─ Browser sessions (CDP/extension/BiDi)
                                                      ├─ Job queue + Watch scheduler
                                                      ├─ Local WebSocket/HTTP (REST/SSE)
                                                      └─ shims for MCP stdio clients (proxy)
evifact mcp --stdio ◄── stdio JSON-RPC ── Agent (Hermes/OpenCode/...)
        └─ proxy to daemon (or in-process engine for embedded/headless mode)
```

- **بدء تلقائي:** CLI/MCP يبدءان الـdaemon عند الحاجة إن لم يكن يعمل (`daemon start`), مع قفل مفرد (single-instance).
- **قفل متعدد العمليات:** SQLite transaction lock عبر عمليات (كما في أنماط `src/lock.ts` في api-anything؛ نمط قابل لإعادة الاستخدام بتصميم مستقل) + قفل ملفات الجلسات.
- **المهام:** `job_id`، حالة، إلغاء (AbortSignal)، مهل زمنية (deadline)، idempotency keys، حدود تزامن لكل جسر/أصل.
- **الإغلاق:** إشارات SIGINT/SIGTERM/Win shutdown؛ إغلاق نظيف للجلسات وكتابة الإيصالات المعلقة؛ timeout محدود.
- **وضع headless/CI:** `evifact run --config` بلا daemon دائم، صندوق بلا واجهة، لا تفاعل مستخدم (تفشل الكتابة إن لم تكن مصرحة مسبقًا).

## 7. التخزين

المسار الافتراضي: `%LOCALAPPDATA%\Evifact` (Win) / `~/Library/Application Support/Evifact` / `$XDG_DATA_HOME/evifact`، قابل للتغيير عبر `EVIFACT_HOME`.

```text
$EVIFACT_HOME/
  config.json                # إعدادات غير سرية + مخطط إصدار
  identity/ed25519.*         # مفتاح التوقيع (صلاحيات مقيدة أو keychain)
  evifact.db                 # SQLite WAL: capabilities, evidence, runs, grants, jobs, watches
  evidence/blobs/xx/hash     # أجسام أدلة كبيرة (اختياري) مشفّرة
  capabilities/<sha256>/     # IR + code + verifiers + manifest (content-addressed)
  packs/<id>/                # حزم .evifact مستوردة/مصدّرة
  secrets/                   # sealed store (AES-256-GCM بمفتاح من OS keychain أو EVIFACT_KEY)
  cache/                     # نتائج بحث/وصف/كاش كاش القدرات
  logs/                      # سجلات مُنقّاة دوّارة
  run/                       # مقابس/رموز الـdaemon (0600)
```

### جداول رئيسية (مختصرة)
- `evidence(id PK, seq, format, subject_id, producer, observation_hash, body_json, prev_hash, record_hash, sig, created_at)`
- `capabilities(id, version, status, ir_hash, manifest_hash, sealed_at, supersedes)`
- `capability_artifacts(cap_id, version, kind, sha256, path)`
- `runs(id, cap_id, version, status, started_at, finished_at, receipt_id)`
- `receipts(id PK, run_id, cap_id, verdict, body_json, sig, created_at)`
- `grants(id PK, subject, scope_json, status, expires_at, created_at)`
- `approvals(id PK, run_id, kind, request_json, decision, decided_at, decided_by)`
- `watches(id PK, cap_id, schedule, status, last_run_at, last_verdict)`
- `jobs(id PK, kind, state, payload_json, created_at, updated_at)`
- `meta(key, value)` لإصدارات المخططات والترحيلات.

**الترحيلات:** `migrations/000N_*.sql` مع جدول `schema_migrations`؛ اختبار ترقية من كل إصدار سابق مدعوم؛ نسخ احتياطي قبل الترحيل.

## 8. نموذج البيانات Concepts → Schemas

المخططات الرسمية في `specs/`:
- `evidence.schema.json` — سجل الدليل (مع `evidence_format: "evifact.evidence/v1"`).
- `capability.schema.json` — IR/القدرة.
- `manifest.schema.json` — المانيفست الموقّع.
- `receipt.schema.json` — الإيصال.
- `capability-card.schema.json` — بطاقة السياق.
- `bridge-grant.schema.json` — منح الجسر.
- `program.schema.json` — AST برنامج Ev القانوني (`evifact.program/v1`).
- `evifact-lang.ebnf` — قواعد لغة Ev الكاملة (مرجع نحوي).

القواعد:
- كل شيء JSON قابل للتمثيل؛ التوقيع/Hash عبر ترميز قانوني (RFC 8785 JCS).
- كل ملف مختوم مُجزَّأ بـSHA-256؛ اسم القدرة/الإصدار لا يكفي للثقة، الـhash هو المرجع.
- لا حقول سرية؛ قيم الأسرار عبر مراجع (`secret:`, `session:`, `keychain:`).
- الحقول الإضافية غير المعروفة مرفوضة في الصيغ الأمنية (`additionalProperties: false`).

## 9. حدود المحوّلات (Adapter Contract)

كل محوّل (سطح/متصفح) ينفّذ واجهة موحدة مفاهيميًا:

```ts
interface Adapter {
  readonly kind: string;
  describe(): AdapterDescription;      // capabilities, limitations, version, guarantees
  probe(): Promise<AdapterStatus>;     // connected, paired, permissions, next
  open(session: SessionSpec): Promise<SessionHandle>;
  observe(session: SessionHandle, req: ObserveRequest): Promise<Observation>; // evidence events
  act(session: SessionHandle, step: ActionStep): Promise<ActionResult>;       // policy-checked
  network?: { capture(...); intercept(policy); } // حيث مدعوم
  handoff?(session: SessionHandle, reason: string): Promise<HandoffResult>;
  close(session: SessionHandle): Promise<void>;
}
```

`AdapterDescription.guarantees` مجموعة صريحة مثل: `raw-cdp`, `intercept-write`, `signed-in-profile`, `multi-tab`, `extension-debugger`, `network-bodies`. أي ضمان غير معلن لا يُستخدم في تعلّم/تحقق/كتابة تعتمد عليه.

## 10. التقنيات المقترحة (وأسبابها)

| القرار | الاختيار | السبب |
|---|---|---|
| اللغة/الوقت | TypeScript 5.x (strict) على Node.js ≥ 22 (دعم 22/24 LTS) | توافق MCP/المتصفح/منظومة api-anything، أداء كافٍ، ESM |
| المدير/المونوريبو | pnpm workspaces + project references | تركيب سريع، عزل جيد، بناء انتقائي |
| الاختبار | `node:test` + `node:assert` | بلا إطار ثقيل؛ متوافق مع أسلوب المستودع المرجعي؛ localhost فقط |
| التنسيق/اللينت | Biome | سريع وموحد |
| المخططات | zod كمصدر + توليد JSON Schema | تحقق وقت التشغيل + عقود صريحة |
| التخزين | SQLite WAL عبر `node:sqlite` (Node 22+) أو better-sqlite3 عند الحاجة | محلي، متين، بلا خدمة منفصلة؛ `node:sqlite` يقلل التبعيات |
| التشفير | Ed25519 (توقيع)، AES-256-GCM (خزن)، OS keychain عبر وحدات متاحة لكل منصة | قياسي، تحقق مستقل |
| الـdaemon | HTTP (Node `http2`/undici) + WebSocket (`ws`) + SSE | بلا إطار ثقيل؛ عقود واضحة |
| MCP | SDK الرسمي لـMCP أو تنفيذ JSON-RPC رقيق فوق stdio/http | توافق مع Hermes/OpenCode/Claude/Codex |
| المتصفح | CDP مباشر + إضافة MV3؛ Playwright اختياري لأطراف اختبار؛ BiDi لاحقًا | تحكم خام وضمانات حقيقية |
| الصندوق | عملية معزولة (child process بحدود) + تقييد شبكة/ملفات + WASM للقدرات القابلة للنقل (لاحقًا) | فرض فعلي للتأثيرات |
| الرؤية | UI منفصل (Tauri/Electron/Next حسب الرغبة) عبر REST/WS | لا يقيد المحرك |
| الترخيص | Apache-2.0 (مقترح) | منح براءات صريح + حماية مساهمات + قبول مؤسسي؛ قرار قابل للنقاش |

## 11. النشر والتشغيل

### أوضاع التشغيل
1. **محلي فردي (الافتراضي):** CLI + daemon + إضافة Evifact + MCP. لا شبكة خارجية.
2. **CI/Headless:** `evifact run` بلا واجهة، منح مسبقة محدودة، لا كتابة افتراضيًا.
3. **فريق/مؤسسة:** daemon مركزي داخلي (خلف VPN/داخل الشبكة) مع مصادقة، سياسات، سجل تدقيق؛ يمكن تشغيل نسخ للعزل.
4. **ريجستري عام/خاص (اختياري):** خدمة منفصلة (Worker + D1 أو Postgres) بلا أسرار؛ التثبيت يتحقق محليًا.
5. **سحابي مُدار (مستقبلًا):** متصفحات سحابية/عزل متعدد المستأجرين عبر محوّلات جديدة، دون تغيير النطاق.

### ميزانيات الأداء المستهدفة
- `overhead` محلي للاستدعاء الحتمي (بلا زمن الهدف): ≤ 50ms p95.
- بدء الـdaemon ≤ 500ms على SSD؛ إعادة توصيل جسر ≤ 2s.
- بطاقة قدرة ≤ 60 توكن؛ استجابة `describe` ≤ 1500 توكن افتراضيًا.
- تنفيذ متوازٍ افتراضي 4 (قابل للضبط)؛ حد ذاكرة افتراضي 512MB للـdaemon + عزل القدرة.
- سجل الأدلة: إلحاق غير متزامن مع مزامنة عند حدود التحقق؛ استعلام معرّف O(log n).

### نقاط الفشل والتدهور
| الفشل | التدهور |
|---|---|
| انقطاع المتصفح/الإضافة | تُفشل المهمة مع `bridge_unavailable` و`next`؛ القدرات المقيسة التي تعتمد القراءة المباشرة HTTP تبقى تعمل إن كان لها مسار بديل معلن |
| فشل توقيع/مفتاح مفقود | القدرات المختومة تبقى قابلة للتحقق بالمفتاح العام؛ التوقيع الجديد يتطلب إعادة تهيئة/مفتاح احتياطي |
| امتلاء القرص | رفض العمليات الجديدة قبل التلف؛ تدوير سجلات؛ تنظيف cache آمن |
| تعديل ملف قدرة | كشف hash mismatch ورفض التنفيذ (`integrity_error`) |
| تعارض إصدارات المخطط | رفض القراءة عند إصدار أعلى غير مدعوم + `next: upgrade` |

## 12. تحديث ديسمبر 2026 — نواة Rust ولغة Ev (يحل محل أجزاء من §5/§6/§7/§10)

> المرجع الأحدث: `13`، `14`، `15`، `16` والقرارات `ADR-0015…0022`. ما يلي يلخّص أثره المعماري المباشر.

### 12.1 معمارية التشغيل الجديدة

```text
  .ev ─► ev-syntax ─► ev-check (أنواع/آثار/كلية/عقود) ─► AST قانوني (JCS/SHA-256)
                                                         │
                         ┌───────────────────────────────┴───────────────────────┐
                         ▼                                                       ▼
               Capacity IR v1 (http/browser/…)                         Bytecode evc/v1
                         │                                                       │
                         └──────────────► ev-runtime (effect broker) ◄───────────┘
                                              │  منح/سياسة + موافقات
                                              ▼
                               bridges (CDP / Extension / BiDi / HTTP / CLI / MCP)
                                              │
                                              ▼
                               نتيجة + إيصال + أدلة (JSONL+CAS افتراضيًا)
```

- **النواة:** crates Rust (`crates/ev-*`) بثنائي واحد `evifact`؛ `evifactd` اختياري للـdaemon/jobs/watch؛ تشغيل لمرة واحدة (`evifact run`/`call`) لا يحتاج daemon ولا Node.
- **الـVM:** مكدّس/سجلات صغيرة، قيم موسومة في arena بلا GC، `fuel`/ذاكرة/وقت إلزامية، `Map` وتعادل عددي/Unicode حتميان، لا JIT ولا استدعاءات أصلية من Ev؛ التفاصيل في `16` §4.
- **التخزين الافتراضي (ADR-0020):** JSONL إلحاقي + blobs مخزنة بالمحتوى (SHA-256)؛ SQLite ميزة اختيارية. المسار المنطقي نفسه (`$EVIFACT_HOME`) مع `log/` بدل `evifact.db` في الوضع الافتراضي.
- **العملاء/الواجهات:** CLI (Rust) وMCP (Rust) وdaemon (Rust) وSDK JS/Python وStudio وريجستري (TS/Worker) كلهم يتحدثون العقود نفسها إلى المحرك/النواة؛ لا منطق أعمال في الأطراف.

### 12.2 اللغة كمكوّن درجة أولى
- `specs/evifact-lang.ebnf` و`specs/program.schema.json` عقدان رسميان؛ اختبارات توافق (conformance fixtures) قبل أي تنفيذ.
- القدرة الجديدة = IR/بايت‌كود + التزامات عقود +مانيفست موقّع + أدلة. برامج Ev المؤقتة (`run -e`) لا تُختم ولا تمنح سلطة إضافية.
- `evifact do` (اختياري بمساعدة موديل) ينتج **خطة Ev** تُفحص وتُعرض قبل التنفيذ؛ لا كتابة تلقائية (`15` §5).

### 12.3 ما لم يتغير
- فصل المُجمِّع/الفاحص/المُنفِّذ/السجل (PCA)، الشفافية والكتابة fail-closed، الجسور العامة فقط (بلا استيلاء على native hosts)، الأسرار مراجع، clean replay بوابة، `.evifact` صيغة مفتوحة، JCS/Ed25519/SHA-256.
- مكوّنات `Browser Fabric` (`04`) وسياسة الأمان (`07`) والريجستري (`09`) تبقى كما هي إلا حيث تشير `13–16` إلى تحديث (سطح MCP، التخزين، خطة التنفيذ).
