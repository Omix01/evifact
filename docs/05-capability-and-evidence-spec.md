# 05 — مواصفة الأدلة والقدرات (Evidence + Capability IR + Manifest + Receipt)

> هذه الصيغ هي **العقد العام** لـEvifact. مخططات JSON الرسمية في `specs/`. القيم أدناه توضيحية وتكمّل المخططات؛ في التعارض المخطط هو المرجع.

## 1. الترميز القانوني والتجزئة

- نستخدم **JSON Canonicalization Scheme (RFC 8785 / JCS)** لكل ما يُجزَّأ أو يُوقَّع.
- التجزئة: **SHA-256**.
- المعرّفات النصية: بادئة نوع + base32 (Crockford، بلا أحرف ملتبسة) أو hex منخفض؛ نستخدم hex في الأمثلة للوضوح.
- التوقيع: **Ed25519**. التوقيع يُحسب على بايتات JCS لكائن `{ "body": <record without sig>, "sig_alg": "ed25519", "key_id": "..." }` أو كما يحدد المخطط. التحقق لا يعتمد على ترتيب المفاتيح.
- مفاتيح التوقيع في `identity/` بصلاحيات مقيدة + نسخة/استيراد عبر OS keychain إن أمكن.
- **قاعدة الفاحص المستقل:** أي مدقق خارجي يمكنه التحقق من التوقيع/السلسلة/المعرّفات دون ثقة برمز Evifact أو بحالته المحلية (مواصفة عامة + ملفات pack).

## 2. سجل الدليل (Evidence Record)

`evidence_format`: `"evifact.evidence/v1"` (يرفض القارئ أي إصدار مختلف أو مفقود).

### الحقول
```json
{
  "evidence_format": "evifact.evidence/v1",
  "id": "evd_<sha256-hex>",
  "subject": {
    "identity": {
      "kind": "web-origin|http-origin|grpc-origin|event-source|mcp-endpoint|a2a-endpoint|cli|app|file|binary|custom",
      "canonical": "https://app.example.com",
      "attributes": { "profile": "chrome-default", "bridge": "evifact-extension/1.0.0" }
    },
    "display": { "name": "Example App", "local_path": null }
  },
  "producer": {
    "kind": "adapter|human|agent|compiler|verifier|import",
    "name": "browser-extension",
    "version": "1.0.0",
    "model": null
  },
  "observation": {
    "type": "http-exchange|dom-diff|a11y-snapshot|cli-io|file-diff|screen-state|custom",
    "summary": "GET /api/account returned JSON {balance, currency}",
    "data": { "...": "منظّم/مضغوط حسب النوع" },
    "data_hash": "<sha256 of JCS(observation.data)>"
  },
  "limits": ["cookies_redacted", "response_body_truncated_1MB"],
  "captured_at": "2026-12-23T10:00:00.000Z",
  "session_ref": "session:<opaque-ref>",
  "prev_hash": "<record_hash of previous ledger record or 32-zero bytes>",
  "seq": 42,
  "sig": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

### قواعد المعرّف (`id`)
- `id = "evd_" + hex(sha256(JCS({ v: 1, subject_identity: <subject.identity canonical>, producer_kind, observation_hash })))`، حيث:
  - `observation_hash = sha256(JCS({ type, data_hash }))`.
  - `subject_identity` يقتصر على الحقول الدلالية (kind, canonical, attributes) **لا** على `display` ولا مسارات المستدعي.
- عند الاستيراد/إعادة التحقق: يُعاد حساب `id`؛ أي اختلاف = رفض (`evidence_id_mismatch`). (مبدأ REA الذي يرفض عدم التطابق.)
- تغيير أي حقل في `observation.data` يغيّر `data_hash` و`id`؛ تغيير `limits` أو `display` لا يغيّر `id` (لكنه يظهر في `record_hash`).
- ملاحظة: `captured_at`, `seq`, `prev_hash` ليست جزءًا من هوية الملاحظة الدلالية؛ تُغطيها سلسلة السجل/التوقيع.

### سلسلة السجل (Ledger)
- كل سجل يُلحق بترتيب `seq` متزايد:
  - genesis: `prev_hash = "0".repeat(64)`.
  - `record_hash = sha256(JCS(record_without_sig_and_record_hash))` حيث يشمل `prev_hash` و`seq` و`id` وكل الحقول.
  - `sig` يوقّع `record_hash` (أو الكائن القانوني).
- إعادة التحقق تمر على السلسلة من البداية (أو من checkpoint موقّع) وتتحقق من:
  1. صحة `id` لكل سجل،
  2. `prev_hash[i] == record_hash[i-1]`،
  3. التوقيع لكل سجل (إن وُجد للمفتاح المعروف) أو على الأقل الـcheckpoint الختمي،
  4. عدم وجود ثغرات في `seq`.
- **Merkle checkpoint** اختياري دوري (مثلاً كل 1000 سجل أو عند الختم) يُوقّع جذر Merkle لتمكين تدقيق مختصر (inspiration ISNAD/Proofwright).
- التخزين: SQLite WAL للفهرسة + أجسام كبيرة في ملفات content-addressed مشفّرة عند الحاجة.
- **التنقيح:** التنقيح يحدث **قبل** الإلحاق عبر سياسة (`strict`, `local-learn`, …)؛ لا يُعدَّل سجل بعد الإلحاق. الأدلة المنقّحة تحمل `limits: ["redacted:..."]`.
- **الأسرار:** لا تُخزَّن قيم الأسرار في `observation.data` بدلًا من ذلك `"redacted": true` أو مرجع `secret:<handle>`؛ القيم الحية فقط في مخزن الجلسات المشفر.

## 3. المسار (Trajectory)

```json
{
  "trajectory_format": "evifact.trajectory/v1",
  "id": "trj_...",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "goal": "قراءة رصيد الحساب",
  "bridge": { "kind": "cdp-attach|evifact-extension|bidi|tool-bridge|http|cli|...", "version": "..." },
  "steps": [
    {
      "index": 0,
      "intent": "navigate",
      "action": { "type": "navigate", "url": "https://app.example.com/account" },
      "observations": ["evd_..."],
      "diff": { "type": "dom-diff", "added": ["..."], "removed": [], "changed": [] },
      "classification": "read|write|auth|navigation|noise",
      "write_guard": null
    }
  ],
  "inputs": [{ "name": "account_id", "source": "user|secret|derived", "schema": { "type": "string" } }],
  "outputs": [{ "name": "balance", "schema": { "type": "number" }, "observed_from": "evd_..." }],
  "limits": ["..."]
}
```

- كل خطوة تشير إلى `evidence_ids` المنتجة لها.
- الفروق الدلالية أنواعها: `dom-diff`, `a11y-diff`, `json-diff`, `stdout-diff`, `file-diff`, `screen-state` (اختصار مضغوط لا صورة خام إلا عند الطلب).
- الخطوات الضوضائية (`noise`: تحميل، إعلانات، تتبع) تُصنّف ولا تدخل في القدرة إلا إذا أثّرت على الشروط.

## 4. IR القدرة (Capability IR)

`ir_version`: `"evifact.ir/v1"`.

### الفكرة
IR رسم بياني موجّه للمهام (DAG) مع حالات/شروط؛ العقدة إما **deterministic** (كود/قالب/محدد/عملية) أو **uncertain** (قرار مصنّف/فرع محتمل/مطلوب استدلال). التجميع يحاول تحويل العقد إلى deterministic ما أمكن.

```json
{
  "ir_version": "evifact.ir/v1",
  "capability_id": "cap_...",
  "version": "0.1.0",
  "name": "read_account_balance",
  "when_to_use": "اقرأ رصيد حساب المستخدم من تطبيق Example بعد تسجيل الدخول",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "inputs_schema": {
    "type": "object",
    "properties": { "account_id": { "type": "string" } },
    "required": ["account_id"],
    "additionalProperties": false
  },
  "outputs_schema": {
    "type": "object",
    "properties": { "balance": { "type": "number" }, "currency": { "type": "string" } },
    "required": ["balance", "currency"]
  },
  "effects": [
    { "kind": "net", "target": "api.example.com", "methods": ["GET"] },
    { "kind": "session", "ref": "session:example-app" },
    { "kind": "read", "target": "dom:app.example.com" }
  ],
  "nodes": [
    { "id": "n0", "kind": "http", "deterministic": true,
      "spec": { "method": "GET", "url": "https://api.example.com/v1/accounts/${account_id}/balance", "extract": { "jsonpath": "$" } },
      "requires": [], "evidence_ids": ["evd_..."] },
    { "id": "n1", "kind": "transform", "deterministic": true,
      "spec": { "map": { "balance": "balance", "currency": "currency" } } }
  ],
  "edges": [ { "from": "n0", "to": "n1" } ],
  "preconditions": [
    { "id": "pre_auth", "kind": "session", "check": "session_valid", "evidence_ids": ["evd_..."] }
  ],
  "postconditions": [
    { "id": "post_shape", "kind": "schema", "check": "outputs_match_schema" },
    { "id": "post_balance", "kind": "range", "check": "balance >= 0", "evidence_ids": ["evd_..."] }
  ],
  "uncertainty": { "fraction": 0.0, "classes": [] },
  "limits": ["يتطلب جلسة مسجّلة إن حُجب المسار العام"],
  "unsupported": ["إن تغيّر مسار /account يدويًا فقد تحتاج إعادة تجميع"],
  "evidence_ids": ["evd_..."]
}
```

### أنواع العقد المدعومة (v1)
`http`, `browser.navigate`, `browser.locate` (semantic locator: role+name/testid/nearby text)، `browser.click|type|press|select|upload|scroll`، `browser.extract`، `browser.wait_until` (شرط حالة)، `cli.exec` (قائمة سماح)، `fs.read|write` (مقيد)، `transform`، `assert`، `branch` (شرط حتمي على بيانات)، `model_classify` (uncertain صريح بحدود ومخرجات مقيّدة، يُتجنّب في المسار الحتمي). **إضافات التكامل (`23`):** `grpc` (مواعيد إلزامية)، `mcp.call` (أداة مثبتة `definition_hash`)، `a2a.call` (مهمة A2A 1.0.x)، `event.emit`/`event.consume` (CloudEvents + AsyncAPI)، `webhook.receive` (تحقق توقيع قبل التخزين).

**قواعد المحددات الدلالية:**
- يُفضّل `role` + `name`/label، ثم `testid`/`data-testid`، ثم نص قريب/تسلسل؛ لا `nth-child` الهش إلا كآخر خيار ومُعلَّم.
- محدد يطابق أكثر من عنصر = **خطأ غموض** (`ambiguous_selector`) ولا يُختار عشوائيًا (درس OpenCode Browse).
- لكل محدد `evidence_ids` تثبت أنه كان فريدًا في الملاحظة.

### نسبة الحتمية (`witnessed-deterministic fraction`)
- تُحسب من خطوات/قرارات المسار: النسبة التي أُعيد إنتاجها بفارق دلالي مطابق عبر إعادات التشغيل، منسوبة لعدد العقد/القرارات الإجمالية.
- تُخزّن في المانيفست مع تفاصيل (`deterministic_nodes/total_nodes`, `trials`).

## 5. المانيفست (Manifest) — بيان الضمانات الموقّع

`manifest_format`: `"evifact.manifest/v1"`.

```json
{
  "manifest_format": "evifact.manifest/v1",
  "capability_id": "cap_...",
  "version": "1.0.0",
  "name": "read_account_balance",
  "ir_version": "evifact.ir/v1",
  "status": "sealed",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "contract": {
    "inputs_schema_hash": "<sha256>",
    "outputs_schema_hash": "<sha256>",
    "ir_hash": "<sha256>",
    "code_hash": "<sha256 or null>",
    "verifiers_hash": "<sha256>"
  },
  "effects": [
    { "kind": "net", "target": "api.example.com", "methods": ["GET"] },
    { "kind": "session", "ref": "session:example-app" }
  ],
  "guarantees": {
    "acceptance_threshold": 0.95,
    "trials": 20,
    "successes": 20,
    "reliability": 1.0,
    "reliability_lb95": 0.8389,
    "ci_method": "wilson95",
    "claim_level": "smoke",
    "determinism_class": "D1",
    "clean_replay": { "trials": 20, "successes": 18, "session_required": true, "lb95": 0.699 },
    "determinism": { "witnessed_fraction": 0.97, "deterministic_nodes": 64, "total_nodes": 66 },
    "latency_ms": { "p50": 420, "p95": 900 },
    "environment": { "os": "win32", "node": "22.x", "browser": "chrome/159", "measured_at": "2026-12-23T10:00:00Z" }
  },
  "verifiers": ["schema", "post_range", "differential_replay"],
  "evidence_ids": ["evd_..."],
  "evidence_root": "<merkle root optional>",
  "limits": ["session_required_for_private_api"],
  "unsupported": ["...", "..."],
  "secret_refs": ["session:example-app"],
  "created_by": { "name": "evifact", "version": "0.1.0" },
  "signature": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

**قواعد إلزامية**
- `guarantees` لا تحمل إلا أرقامًا مقيسة فعلًا وقت التحقق (لا قيم متوقعة/معلنة من موديل).
- `effects` يجب أن تكون **مكتملة** (أي أثر غير معلن = رفض في الصندوق). المقارنة بين IR والمانيفست تتم في الفاحص.
- `evidence_ids` تربط العقد والادعاءات؛ يمكن تضمين مراجع فقط للنشر (الأدلة الكاملة تبقى محلية/مشفرة).
- `secret_refs` فقط — أي قيمة سرية تمنع الختم.
- التوقيع يُحسب على المانيفست دون `signature`؛ أي تغيير بعده يُبطل التوقيع.
- `version`: semver. تغيير الـIR/المدققين/التأثيرات = major/minor المناسب؛ لا تعديل على إصدار مختوم.
- **فاحص مستقل** (`evifact inspect-pack` أو مكتبة تحقق) يعيد التحقق: hash الملفات، التوقيع، تطابق المانيفست مع IR، اكتمال التأثيرات، وجود أي سر، صحة الأدلة المشار إليها.

## 6. الإيصال (Receipt)

`receipt_format`: `"evifact.receipt/v1"`.

```json
{
  "receipt_format": "evifact.receipt/v1",
  "id": "rcpt_...",
  "run_id": "run_...",
  "capability_id": "cap_...",
  "version": "1.0.0",
  "manifest_hash": "<sha256>",
  "inputs_digest": "<sha256 of JCS(redacted inputs)>",
  "outputs_digest": "<sha256>",
  "started_at": "2026-12-23T10:01:00.000Z",
  "finished_at": "2026-12-23T10:01:01.200Z",
  "outcome": "succeeded|failed|blocked|handed_off|cancelled|timed_out",
  "verdict": { "ok": true, "postconditions_passed": ["post_shape", "post_balance"] },
  "effects_observed": [
    { "kind": "net", "target": "api.example.com", "method": "GET", "allowed": true },
    { "kind": "write", "target": "https://api.example.com/v1/orders", "allowed": false, "blocked": true }
  ],
  "evidence_events": ["evd_..."],
  "reused_evidence_ids": ["evd_..."],
  "limits": [],
  "signature": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

- الإيصال يُلحق بسجل التشغيلات (وسجل أدلة الإلحاق/فهرس منفصل) ويُوقّع؛ لا يُعاد كتابته.
- `inputs_digest` على مدخلات مُنقّاة (لا أرقام بطاقات/كلمات مرور خام في الإيصال).
- كل تأثير غير معلن يُسجل `allowed:false, blocked:true` ويعطي `outcome: "blocked"` (أو `failed` وفق الحالة) ولا يُنفّذ.

## 7. بطاقة القدرة (Context Card)

`card_format`: `"evifact.card/v1"` — ≤ 60 توكن هدفًا (يُفضل ≤ 40).

```json
{
  "card_format": "evifact.card/v1",
  "id": "cap_...",
  "v": "1.0.0",
  "name": "read_account_balance",
  "when": "أرصدة حسابات Example",
  "in": ["account_id:string"],
  "effect": "read",
  "ok": 1.0,
  "p95_ms": 900,
  "href": "evifact://cap/cap_..."
}
```

- لا أسرار، لا تفاصيل تنفيذ؛ التفاصيل عبر `describe`.
- `effect` ملخص فئة: `read | read-session | write | write-approval | exec`.

## 8. حزمة القدرة (`.evifact` Pack)

أرشيف tar مضغوط/قابل للعنونة بالمحتوى:
```text
pack/
  manifest.json             # موقّع
  ir.json
  code/                     # اختياري (JS/TS محوّل، بلا وصول غير معلن)
  verifiers/verifiers.json
  evidence/redacted/*.json  # أدلة مشاركة/منقّحة (اختيارية)
  README.md                 # بشري: ماذا تفعل، حدود، متطلبات
  signatures/               # توقيعات إضافية (ناشر/ريجستري)
  checksums.json
```
- التثبيت يتحقق من: checksums، التوقيع، المخططات، عدم وجود أسرار، تطابق المانيفست/IR، وإعادة تشغيل نظيفة إن كان الريجستري يشترط ذلك.
- الحزمة قابلة للفحص بأدوات بلا Evifact (مواصفة عامة + مكتبة تحقق مستقلة).

## 9. إصدارات الصيغ والتوافق

| الصيغة | v1 | قواعد التغيير |
|---|---|---|
| Evidence | `evifact.evidence/v1` | تغيير دلالي = v2؛ الحقول الاختيارية تُقبل عند التوسع الآمن |
| Trajectory | `evifact.trajectory/v1` | — |
| IR | `evifact.ir/v1` | نوايا/عقد جديدة تُعلَن في `capabilities` |
| Manifest | `evifact.manifest/v1` | — |
| Receipt | `evifact.receipt/v1` | — |
| Card | `evifact.card/v1` | — |

- قارئ Evifact يرفض الإصدارات الأعلى غير المعروفة (`unsupported_format_version`) مع `next: upgrade`؛ لا تخمين.
- حقل `x-*` غير مسموح في كائنات التوقيع/الأمان (strict schema).

## 10. سير الرقم المتسلسل (خطوات الختم)

1. فحص مخطط IR + فحص أسرار + التحقق من المحددات.
2. توليد/تحديث المدققين من الفروق (Schema/Range/Postcondition/Counterfactual).
3. تشغيل التحقق: N إعادات تفاضلية + holdout + clean replay (حسب السياسة).
4. حساب الإحصاءات واختيار `acceptance_threshold` (سياسة أو افتراضي 0.99 لـ≥20 محاولة؛ عتبات أصغر تتطلب موافقة).
5. بناء المانيفست من القياسات الفعلية؛ حساب `contract` hashes و`effects` المكتملة.
6. توقيع المانيفست؛ إنشاء `.evifact` إن طُلب؛ حفظه content-addressed.
7. تسجيل حالة `sealed`؛ لا تعديل بعدها.
