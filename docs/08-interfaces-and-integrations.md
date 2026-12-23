# 08 — الواجهات والتكاملات (CLI / MCP / Daemon / SDK / Hermes / UI)

> قاعدة: كل الواجهات تستدعي **نفس المحرك** (عبر الـdaemon)؛ لا منطق أعمال مكرر. التوافق مع أي وكيل/واجهة شرط أساسي.
>
> تحديث ديسمبر 2026: القواعد الكاملة للأوامر في `15`، ولغة Ev في `14`، وسطح MCP v2 في §10 أدناه (7 أدوات بينها `evifact_run`، ومراجعتا MCP 2025-11-25 و2026-07-28 بلا حالة). ما في §10 يحل محل التعارض مع §1–§3.

## 1. CLI (`evifact`)

### عام
- الخرج الافتراضي: JSON (قابل للقراءة مع `--pretty`) + `--text` للبشر؛ أكواد خروج:
  `0` نجاح، `1` خطأ عام، `2` استخدام خاطئ، `3` رفض سياسة/ blocked، `4` فشل تحقق، `5` جسر غير متاح، `6` يتطلب موافقة/تسليم، `7` تعارض/نسخة.
- `--json` / `EVIFACT_JSON=1`؛ `--quiet`؛ `--no-color`؛ سجلات إلى stderr.
- كل خطأ يحمل `{code, message, next}` على stdout/stderr حسب النمط.

### الأوامر الأساسية (مختصر)
```bash
evifact init [--home <dir>] [--name "..." ]
evifact doctor [--verbose]                    # تشخيص شامل: مخزن، مفاتيح، جسور، متصفحات، إضافات، Node، صلاحيات
evifact version | upgrade

evifact bridge list                           # الجسور/الإضافات/المتصفحات المتاحة والحدود
evifact bridge status <id>
evifact bridge pair --extension               # إنشاء رمز اقتران/QR للإضافة المرافقة
evifact bridge pair --code <code>             # إنهاء اقتران عبر CLI
evifact bridge use cdp --browser chrome [--profile default] [--mode user|isolated]
evifact bridge use browse [--bin browse]      # جسر OpenCode Browse للقراءات المعلنة فقط
evifact bridge use bidi --browser firefox
evifact bridge grants list|revoke <grant-id>

evifact learn "<goal>" --target <url|cmd> [--bridge auto|<id>] [--mode guided|observed]
                 [--allow-hosts a,b] [--no-bodies] [--max-steps 50] [--out draft.json]
evifact compile <draft-id> [--assist auto|local|frontier|off] [--budget 20000tok]
evifact verify <cap-id> [--trials 20] [--claim smoke|standard|high] [--clean] [--dry-run] [--holdout 5]
evifact seal <cap-id>
evifact inspect <cap-id>|pack.evifact [--verify-signatures]

evifact call <cap-id>[@<version>] --input '<json>' [--input-file f]
              [--allow-writes] [--approve] [--idempotency-key k] [--deadline 30s] [--fresh]
evifact code --file script.js [--json-input '{...}']   # Code Mode sandbox

evifact search "<query>" [--top 5] [--effect read|write]
evifact describe <cap-id>
evifact evidence get <evidence-id> [--fields ...]
evifact evidence verify-ledger [--from 0]

evifact status [--json]                       # صحة القدرات من الملفات المحلية
evifact watch add <cap-id> --every 15m [--notify ...]
evifact watch list|run <watch-id>|remove <watch-id>
evifact heal <cap-id> --propose-only

evifact publish <cap-id> [--dry-run] [--to <registry-url>]
evifact pull <cap-id>@<version> [--registry <url>] [--trust <level>]
evifact pack <cap-id> -o out.evifact | unpack out.evifact

evifact export --openapi <cap-id> -o openapi.json
evifact import --har capture.har --name "..."
evifact import --openapi api.json

evifact daemon start|stop|status
evifact mcp [--stdio | --http 127.0.0.1:0] [--profile <name>]
evifact serve [--port 0]                      # REST للـdaemon/UI
evifact skill install [--for opencode,claude,codex,hermes]
```

### أمثلة استدعاء (نتائج مختصرة)
```json
// evifact call read_account_balance --input '{"account_id":"A1"}'
{
  "ok": true,
  "receipt_id": "rcpt_0123",
  "output": { "balance": 120.5, "currency": "USD" },
  "evidence_refs": ["evd_aaa", "evd_bbb"],
  "cache": "miss",
  "latency_ms": 430
}
```
```json
// خطأ كتابة بلا تصريح
{ "ok": false, "code": "write_requires_consent",
  "message": "القدرة تعلن تأثير كتابة على api.example.com",
  "next": "أعد المحاولة مع --allow-writes بعد موافقة المستخدم أو أنشئ منحًا بفئة write",
  "evidence_refs": ["evd_ccc"] }
```

## 2. خادم MCP

**النقل:** stdio (الافتراضي للوكلاء) + HTTP محلي اختياري. **السطح صغير عمدًا** (8 أدوات) لتوفير السياق؛ التفاصيل تُطلب عند الحاجة.

| الأداة | الوظيفة | أهم المدخلات | الخرج (مختصر) |
|---|---|---|---|
| `evifact_status` | حالة المحرك/الجسور/القدرات | `{}` | صحة + `next` إن لزم |
| `evifact_search` | بحث في مكتبة القدرات | `query`, `effect?`, `top?` | بطاقات (`≤5`) |
| `evifact_describe` | وصف قدرة | `id` | عقد + شروط + تأثيرات + حدود + `next` |
| `evifact_call` | تنفيذ قدرة | `id`, `input`, `allow_writes?`, `idempotency_key?`, `deadline?` | نتيجة مختصرة + `receipt_id` + `evidence_refs` |
| `evifact_learn` | بدء تعلم/تجميع مهمة جديدة (تفاعلي/باستخدام مسار) | `goal`, `target?`, `mode?`, `bridge?`, `allow_hosts?` | مسودة/معرّف + خطوة `next` |
| `evifact_verify` | تحقق من قدرة | `id`, `trials?`, `clean?`, `dry_run?` | تقرير قياسات + نجاح/فشل |
| `evifact_evidence` | استرجاع دليل/تقرير «ما لم يُثبَت» | `id` | ملخص/حقول مُقيَّدة |
| `evifact_code` | Code Mode | `script` (JS/TS قصير), `inputs?` | قيمة نهائية فقط + أثر/معرّفات |

**قواعد:**
- مخرجات الأدوات ≤ حدود توكن افتراضية (call ≤ 800، search ≤ 600، describe ≤ 1500، error ≤ 150). `next` خطوة عملية واحدة.
- `evifact_learn` لا يُنفّذ كتابة أثناء التعلم أبدًا؛ يعيد حالة/تعليمات واضحة (بما فيها فتح تبويب/تسليم للمستخدم عند الحاجة).
- **Resources/Prompts اختيارية:** resource لكل بطاقة/وصف (`evifact://cap/<id>`)، prompt قصير للاستخدام الصحيح.
- **مخططات JSON** لكل أداة (`outputSchema`) — متوافقة مع عملاء MCP الحديثة؛ أخطاء JSON-RPC/نتيجة `{ok:false,code,next}`.
- **مصادقة MCP/HTTP:** stdio يعتمد على العملية المحلية + توكن الـdaemon؛ HTTP: `Authorization: Bearer <token>` + origin/host فحص.

## 3. Code Mode Sandbox (`evifact_code`)

- JS/TS محدود داخل الـdaemon (بلا `fs`/شبكة/عملية مباشرة؛ فقط واجهة `evifact` المتاحة بصلاحيات المنح).
- API:
```ts
evifact.status()
evifact.search(q, opts?)
evifact.describe(id)
evifact.call(id, input, opts?)
evifact.evidence(id)
// ممنوع: require/import/process/fetch/fs/Buffer، ومحاولات استدعاء غير معلن تُرفض
```
- حدود: حجم سكربت، زمن تنفيذ (افتراضي 10s)، توكنات/نداءات قدرات، حجم خرج.
- كل نداء يمر بنفس سياسة القدرة/الكتابة؛ إن احتاج `write` يُرفض/يطلب موافقة (لا يمكن للسكربت منح نفسه).
- النتيجة: القيمة النهائية فقط (JSON-serializable) + `artifacts/evidence_refs` مختصرة؛ لا طباعة تفاصيل وسيطة إلا عند الإذن (محدودة).

## 4. Daemon API (REST/WS/SSE)

- **العنوان:** `http://127.0.0.1:<port>` (منفذ ديناميكي يُكتب في `run/daemon.json` مع توكن `run/daemon.token` بصلاحيات 0600).
- **المصادقة:** `Authorization: Bearer <token>` لكل الطلبات (حتى loopback)؛ `Origin`/`Host` مطابقان.
- **نقاط رئيسية:**
```
GET  /v1/health
GET  /v1/status
GET  /v1/capabilities?query=&effect=&limit=
POST /v1/capabilities/{id}/call
POST /v1/learn                     # إنشاء مسودة/قدرة
POST /v1/capabilities/{id}/verify
POST /v1/capabilities/{id}/seal
POST /v1/capabilities/{id}/publish
GET  /v1/evidence/{evidence_id}
GET  /v1/evidence?subject=&since=
POST /v1/evidence/verify
GET  /v1/bridges ; POST /v1/bridges/pair ; POST /v1/bridges/{id}/use
GET  /v1/grants ; POST /v1/grants ; DELETE /v1/grants/{id}
GET  /v1/approvals ; POST /v1/approvals/{id}/decision
GET  /v1/jobs/{id} ; DELETE /v1/jobs/{id}
GET  /v1/runs?capability={id} ; GET /v1/receipts/{id}
GET  /v1/events                    # SSE للـUI
WS   /v1/stream                    # اشتراك بالمراقبة/التحديثات
```
- **غلاف الاستجابة:** `{ ok, data, error? , request_id }`؛ أخطاء `{code, message, next, details?}`.
- **Job/async:** العمليات الطويلة (learn/verify/publish) تعيد `202` + `job_id`؛ `GET /jobs/{id}` للحالة؛ SSE/WS يبثّ `job.updated`, `capability.changed`, `run.finished`, `approval.requested`, `bridge.status`.
- **الموافقات:** طلب `approval` يعرض في UI/CLI/إشعار؛ القرار يوقّع/يسجل بهوية المستخدم المحلي؛ لا موافقة تلقائية في الوضع التفاعلي؛ سياستها في المؤسسات موثقة.
- **Idempotency:** `Idempotency-Key` للـPOST؛ نُعيد نفس النتيجة خلال 24h (عقد الـdaemon الداخلي)؛ للخوادم الخارجية تُتبع توثيقها فقط.

## 5. SDKs

### TypeScript/JavaScript
```ts
import { Evifact } from "@evifact/sdk";
const ev = new Evifact(); // يقرأ مقبس/توكن الـdaemon تلقائيًا
const caps = await ev.search("orders");
const out = await ev.call<{ total: number }>("read_orders", { status: "open" });
// code mode
const res = await ev.code(`const o = await evifact.call("read_orders", {status:"open"}); return o.total;`);
```
- `@evifact/sdk` مولّد الأنواع من مخططات القدرات؛ يدعم Node/browser (عبر daemon HTTP)؛ **لا يمنح صلاحيات بنفسه**.
- Python (لاحقًا/موازٍ): `evifact` client (httpx/urllib) + `evifact.call(...)` + CLI عبر stdin JSON؛ نفس العقد.

### أدوات مُصنّفة للقدرة
- `evifact export --openapi <cap-id>` ينتج OpenAPI 3.1 لعملية (request/response schemas + security refs).
- تعريفات أدوات OpenAI/Anthropic (JSON schemas) مولّدة للقدرات المختارة للمساعدة في التكامل مع أي منصة.

## 6. تكامل الوكلاء (Hermes / OpenCode / Claude Code / Codex / Cursor / أي MCP)

### إعداد عام
```json
// نمط إعداد MCP غالبي (تحقق من صيغة وكيلك):
{
  "mcpServers": {
    "evifact": {
      "command": "evifact",
      "args": ["mcp", "--stdio"],
      "env": { "EVIFACT_HOME": "C:\\Users\\<you>\\AppData\\Local\\Evifact" }
    }
  }
}
```
- **Hermes:** إن كان يدعم MCP stdio/HTTP فأضفه كأعلاه أو `evifact mcp --http 127.0.0.1:<port>` مع توكن؛ وإن كان يدعم فقط أدوات HTTP/REST فاستخدم REST (`/v1/capabilities`، `/call`) أو غلّفها بأداة واحدة. لا نفترض صيغة خاصة؛ نعلن عقود MCP/REST/SDK المستقرة بدلًا من ذلك.
- **OpenCode:** أضف خادم MCP في إعداداته + ثبّت `evifact skill install --for opencode`؛ يستطيع الوكيل استدعاء الأدوات مباشرة أو تشغيل `evifact` من الطرفية (نفس المحرك). **لا يستخدم بروتوكول إضافات مغلق**؛ جسر OpenCode Browse يُستغل فقط كأداة/CLI عبر `bridge use browse` للقراءات المعلنة.
- **Claude Code / Codex / Cursor:** MCP stdio + Skill؛ للـClaude in Chrome/ChatGPT extension: **لا** نستخدم native-host/بروتوكول خاص؛ بديلنا الإضافة المرافقة لـEvifact أو CDP الرسمي.
- **Framework/multi-agent:** يمكن لكل وكيل/فرع الحصول على سطح محدود بـ`profile` (مثلاً `--profile read-only` فلاتظهر إلا أدوات/قدرات مسموحة)؛ لا يمكن للوكيل الفرعي منح صلاحية.

### محتوى Skill المقترح (مختصر ≤ ~900 توكن)
```text
Evifact: قبل اختراع طريقة للعمل مع نظام، ابحث عن قدرة:
- evifact_search(query) → بطاقات؛ evifact_describe(id) للعقد الكامل.
- evifact_call(id, input) للتنفيذ؛ إن نجح، أعد النتيجة وreceipt_id فقط.
- إن فُقدت قدرة أو فشلت بانحراف: evifact_learn ثم evifact_verify (اطلب موافقة المستخدم قبل أي كتابة).
- لا تكتب أسرارًا في input؛ استخدم مراجع/جلسات. لا تتجاوز CAPTCHA/2FA/دفع؛ استخدم التسليم البشري.
- استخدم evifact_code فقط لدمج عدة نداءات وتقليل السياق. الأخطاء تحمل next — اتبعه.
```

## 7. UI منفصل (Evifact Studio)

- **معماريًا:** تطبيق مستقل (Tauri/Electron/Next حسب الرغبة) يتصل بالـdaemon (`REST + SSE/WS` + توكن محلي). لا يستورد الحزم الداخلية للـdaemon؛ يستخدم عقود `08/05` فقط.
- **شاشات:**
  1. **البداية/Doctor:** حالة الجسور، إضافة Evifact/اقتران، اكتشاف المتصفحات والإضافات (قراءة فقط)، صلاحيات.
  2. **المكتبة:** بحث/تصفية القدرات، بطاقة + تفاصيل، الحالة (draft/verified/sealed/stale)، إصدارات.
  3. **التعلم:** اختيار الهدف/الجسر، عرض خطوات التسجيل/اللقطات، إيقاف/تسليم، مراجعة الأدلة قبل التجميع.
  4. **التحقق:** تقارير إعادة التشغيل (نجاح، زمن، حتمية)، فشل/«ما لم يُثبَت»، مقارنة الإصدارات.
  5. **الموافقات:** طلبات الكتابة/المنح المعلقة مع تفاصيل الأثر والأصل والمبلغ/الحد، قرار وسجل.
  6. **المراقبة والانحراف:** حالة القدرات، تاريخ التشغيلات، الاقتراحات، اعتماد إعادة التجميع.
  7. **الأدلة:** عرض/بحث السجلات، تحقق السلسلة، تصدير.
  8. **الريجستري:** نشر/سحب/فحص الحزم، سياسات الثقة.
- **الشكل:** واجهة ويب محلية/سطح مكتب؛ دعم عربي/إنجليزي وRTL؛ مزامنة فورية عبر SSE/WS؛ لا تخزن أسرارًا في المتصفح المحلي؛ تستخدم جلسات/توكن من الـUI للـdaemon.
- **لماذا منفصل؟** يمكن لأي فريق بناء واجهته أو استخدام Evifact من الوكيل فقط؛ المحرك بلا واجهة؛ يسهل التضمين في بيئات مؤسسية.

## 8. التكامل مع الأنظمة القياسية

| المعيار/الصيغة | الاستخدام في Evifact |
|---|---|
| **MCP** | سطح الأدوات الأساسي للوكلاء (stdio + HTTP) |
| **OpenAPI 3.1** | تصدير قدرة/استيراد API؛ حفظ أمان المراجع |
| **HAR 1.2** | استيراد تبادلات كأدلة/مسودات |
| **WebMCP** | استهلاك أدوات المواقع المعلنة؛ نشر اختياري لاحقًا |
| **JSON Schema 2020-12** | كل العقود والمدخلات/المخرجات |
| **RFC 8785 JCS** | الترميز القانوني للتجزئة/التوقيع |
| **Ed25519 / SHA-256** | التوقيع والتجزئة |
| **OpenTelemetry (اختياري)** | تتبع/مقاييس محلية؛ معطل خارجيًا افتراضيًا |
| **SBOM (CycloneDX/SPDX)** | إصدارات وسلسلة توريد |
| **ACP/A2A/ARD (مستقبلًا)** | تمثيل قدرات Evifact في بروتوكولات وكلاء أخرى (مانيفست قابل للنشر) |

## 9. التوافق الخلفي والعقود

- Semver لكل حزمة وواجهة؛ `ir_version`/`manifest_format`/`evidence_format` تقرر التوافق.
- تغييرات كاسرة في MCP/HTTP فقط في `/v2` أو إصدار major مع فترة دعم وطبقة توافق؛ لا إزالة أدوات v1 قبل إشعار 6 أشهر.
- اختبارات عقد (contract tests) ضد OpenCode/Hermes/Claude Code/Codex (حيث تتوفر بيئة) + عقد MCP، في CI.
- حزم SDK مُولّدة من نفس المخططات؛ توثيق أمثلة لكل لغة.

## 10. تحديث ديسمبر 2026 — Ev، الأوامر المرنة، وMCP v2

> المرجع الأحدث للـCLI: `15`؛ للغة: `14`؛ لسطح MCP: ADR-0019. حيث يتعارض ما يلي مع §1–§3 أعلاه، فهو المعتمد.

### 10.1 CLI
- القواعد الكاملة في `15`: `run` (ملف/`-`/`-e`)، `call`، `do`، `check/fmt/test/repl/ast/dis/compile`، الأسماء المستعارة، الأنابيب عبر stdin، و`shebang`.
- **رموز الخروج المعتمدة:** `0` نجاح، `2` استخدام/مدخل، `3` منع سياسة، `4` فشل تحقق/عقد/توقيع، `5` فشل تشغيل/جسر، `6` تسليم بشري، `7` نفاد موارد، `8` تعارض/مخطط (تحل محل جدول §1).
- **stdout** JSON فقط (نتيجة أو خطأ مغلّف)، **stderr** تقدّم/سجل/أثر؛ `--fields/--limit/--token-budget` لخفض السياق؛ `--dry-run` و`--allow-writes` بلا تجاوز.
- كل الأبواب (CLI/`-e`/alias/`do`/REST/MCP/SDK) تنتهي إلى نفس AST/المحرك والمنح؛ `-e` غير مختوم ولا يمنح صلاحية.

### 10.2 سطح MCP v2 (ADR-0019)

| الأداة | الوظيفة | ملاحظة |
|---|---|---|
| `evifact_status` | صحة المحرك/الجسور/المكتبة | بدل `doctor` في السياق |
| `evifact_search` | بحث في القدرات | بطاقات ≤ 5 |
| `evifact_describe` | عقد القدرة + الآثار + الحدود | ≤ 1500 توكن |
| `evifact_run` | تشغيل برنامج Ev (نص/AST) أو `capability`+`input` | الأداة الرئيسية للذكاء؛ نتيجة واحدة + إيصال |
| `evifact_learn` | بدء تعلم/تجميع (بلا كتابة) | تفاعلي/من مسار |
| `evifact_verify` | تحقق/تجربة جافة/إعادة تشغيل نظيفة | تقرير قياسات |
| `evifact_evidence` | استرجاع دليل/«ما لم يُثبَت»/تحقق سلسلة | بمعرّف فقط |

- **أسماء v1 مستعارة:** `evifact_call` → `evifact_run` (وضع القدرة)؛ `evifact_code` → `evifact_run` (توافق JS قديم غير موصى به). لا تُضاف أدوات جديدة إلا بقرار ADR.
- **المراجعتان:** `2025-11-25` (`tools/list` + `outputSchema`/annotations) و`2026-07-28` بلا جلسات بروتوكول ولا `initialize`؛ كل طلب يحمل `_meta` (إصدار/قدرات/هوية عميل) والخادم ينفّذ `server/discover`. الحالة كلها في معرفات/قدرات/إيصالات، لا في `Mcp-Session-Id`.
- **الإخراج:** `structuredContent` + `outputSchema` لكل أداة؛ `annotations` صادقة (لا ادعاء readOnly لعمليات كتابة)؛ `next` خطوة عملية واحدة؛ لا اعتماد على Sampling/Logging/Roots.

### 10.3 Code Mode
- Ev هي Code Mode الأساسية (اكتب برنامج `.ev` مرة واحدة). صندوق JS/TS القديم `evifact_code` يبقى إن فُعّل للتوافق والاختبار فقط، بنفس قواعد المنح/الكتابة.
- `evifact_run` عبر MCP/HTTP يقبل `source` أو `program` (AST JSON) أو `capability`+`input`؛ الحجوم/الوقود/الذاكرة تُطبَّق كحدود دنيا مع منح الجلسة.

### 10.4 تكامل الوكلاء
- Skill يصبح **بطاقة Ev** (`evifact doc --ai`، ≤ 700 توكن) + مراجع عند الطلب؛ المبدأ: «ابحث/استدعِ قدرة، وإلا اكتب برنامج Ev قصيرًا وتحقق قبل التشغيل، ولا تكتب بلا موافقة».
- كل عملاء MCP (Hermes/OpenCode/Claude Code/Codex/Cursor) يستخدمون السطح الصغير نفسه؛ `--profile read-only` يقلّص الأدوات/القدرات الظاهرة.
