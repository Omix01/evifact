# 23 — الموثوقية والتكامل الشامل مع الأنظمة الحية: المعايير الدقيقة والاستخدامات

> **الغرض:** جعل Evifact **موثوقًا قابلًا للقياس** و**قابلًا للتكامل مع كل نوع من الأنظمة الحية** بأفضل المعايير العالمية المنشورة، بلا تخمين: كل معيار هنا له إصدار وتاريخ حالة ومصدر في §11، وكل افتراضي خاص بـEvifact موسوم «افتراضي للقياس».
> **الحالة:** ديسمبر 2026؛ خطة بلا كود. الجزء الخارجي **وصف وثائقي** قابل للتغيير؛ الأرقام الداخلية **أهداف تصميم لم تُقَس بعد**.
> **العلاقة:** يبني على `17` (المعايير)، `18` (تركيب الشروط)، `19` (الافتراضيات)، `20` (الفجوات)، `21` (التقنيات)، `22` (الاستخدام والقيمة)؛ والقرارات الجديدة `ADR-0039` (عقد الموثوقية)، `ADR-0040` (طبقة المحوّلات والمعايير)، `ADR-0041` (بلا تخمين وتثبيت الإصدار) في `12`.

## 0. قاعدة «بلا تخمين» (No Guessing)

| الرمز | المعنى | التعامل في Evifact |
|---|---|---|
| ✅ | معيار منشور/مستقر (RFC، ISO، مواصفة بإصدار معلن) | يُنفَّذ حرفيًا حيث يكون إلزاميًا (`MUST`)؛ يُختبر بمطابقة رسمية |
| 🟡 | مسودة IETF / تقرير مجموعة مجتمعية / دلالات تجريبية | اختياري خلف علم ميزة، يُعلَن إصدار/تاريخ، ولا يُدَّعى استقراره؛ قد يتغير دون إشعار |
| 🔵 | افتراضي خاص بـEvifact (ليس معيارًا خارجيًا) | يُسجَّل في `19`/`config`، يُقاس في CI/الطيار، قابل للتغيير بقرار |

**قواعد إلزامية:**
1. **لا يُفترض دعم خادم/نظام لميزة اختيارية**: يُكتشف وقت التشغيل (`detect`)؛ غيابها = `unsupported` صريح لا فشل غامض.
2. **تثبيت الإصدار** في كل عقد وتفاوض: `protocol_version` جزء من `contract_digest`؛ اختلاف رئيسي غير مدعوم = رفض قبل الإرسال.
3. **التحقق بالمخطط**: JSON Schema 2020-12 للمدخلات/المخرجات/الرسائل قبل وبعد كل نداء؛ لا تمرير شكل «قريب».
4. **المسودات معزولة**: WebMCP، `Idempotency-Key` draft، `RateLimit` draft، OAuth 2.1 draft لا تكون أساس مسار حرج؛ توضع خلف محوّل/علم.
5. **الفصل في القياس**: فشل الطرف الثالث يُحسب في ميزانية الاعتماد (dependency budget) لا في خطأ Evifact الذاتي.

## 1. الموثوقية أولًا: المفاهيم والأرقام القياسية

### 1.1 مفاهيم لا تُخلط

| المفهوم | التعريف | تطبيق Evifact |
|---|---|---|
| **SLI** | قياس فعلي (نسبة نجاح، زمن p95، فقدان إيصال) | يُحسب لكل `run`/نداء محوّل من السجل المحلي بلا تليمتري خارجي |
| **SLO** | هدف داخلي على SLI خلال نافذة | أهداف مبدئية لـEvifact في §3.2 (تُعتمد بعد القياس) |
| **SLA** | التزام تعاقدي مع غرامة | لا يُعلن قبل 1.0 وبعد قياس وطيار |
| **Error Budget** (error budget) | `1 − SLO` من الطلبات/الزمن | 99.9% شهريًا (30 يومًا) = **43 دقيقة 12 ثانية**؛ 99% = **7 ساعات 12 دقيقة**؛ 95% = **36 ساعة** |
| **Burn Rate** | سرعة استهلاك الميزانية مقارنة بالمعدل المستدام | تنبيهات متعددة النوافذ وفق جدول Google SRE Workbook أدناه |

### 1.2 سياسة ميزانية الخطأ (مقتبسة من Google SRE Workbook — ✅)

| البند | القاعدة المنشورة | تكييف Evifact |
|---|---|---|
| تجاوز الميزانية | إيقاف كل التغييرات/الإصدارات عدا P0 والإصلاحات الأمنية حتى العودة داخل SLO (نافذة 4 أسابيع) | «مجمّد الميزات» لمكوّن Evifact المعني؛ لا يوقف قدرات المستخدمين |
| حادث واحد | استهلاك >20% من ميزانية 4 أسابيع ⇒ مراجعة عصبية (postmortem) مع بند P0 واحد على الأقل | إلزامي لأي حادث كتابة/أمان/فقدان إيصال |
| صنف حادث متكرر | >20% من ميزانية ربع سنة ⇒ بند P0 ربعي | يُسجَّل في `status`/`incidents` |

### 1.3 تنبيهات متعددة النوافذ ومعدلات الحرق (Google SRE Workbook — ✅)

| الخطورة | نافذة طويلة | نافذة قصيرة | نسبة الحرق | مثال SLO 99.9% (نسبة خطأ) |
|---|---|---|---|---|
| Page (حرج) | 1h | 5m | 14.4× | >1.44% |
| Page | 6h | 30m | 6× | >0.6% |
| Ticket | 1d | 2h | 3× | >0.3% |
| Ticket | 3d | 6h | 1× | >0.1% |

- الشرط `AND`: تتحقق النافذتان معًا (يقلل الإنذارات الكاذبة).
- 🔵 تُحسب هذه المعدلات لكل **قدرة** في `watch`/`status` بعد ≥7 أيام تشغيل حقيقي؛ قبل ذلك تُعرض النسبة الخام وWilson LB95/pass^k فقط.

## 2. عقد الموثوقية داخل Evifact (Reliability Contract)

### 2.1 طبقات الموثوقية

| الطبقة | ما يُضمن | كيف يُثبت/يُقاس |
|---|---|---|
| **القدرة** | سلوك حتمي على مدخلات/بيئة معلنة؛ نجاح/فشل مصنّف | Wilson LB95 + `pass^k` + clean replay + holdout (`19` §6) |
| **المحوّل (Adapter)** | بروتوكول صحيح، أخطاء مطبّعة، لا إعادة إرسال أعمى | اختبارات مطابقة + mock servers + `ev-sim` |
| **الـRuntime/VM** | fuel/ذاكرة/زمن، no panic، no unsafe | `#![forbid(unsafe_code)]`، property/fuzz/Miri/Kani (`21` T17) |
| **السجل/الإيصال** | لا ack قبل fsync؛ الإيصال قابل للتحقق | اختبارات قطع/fsync/ENOSPC بـ`ev-sim` (`21` T16) |
| **الجسر (Browser/OS)** | لا كتابة حية بعد كشف سقوط الجسر | probe + إيقاف تلقائي عند `chrome.debugger.onDetach` |
| **الـdaemon** | loopback فقط، توكن 256-bit، صحة/جاهزية | اختبارات أمن + `/healthz` سريع بلا عمل ثقيل |

### 2.2 تصنيف الفشل الموحّد (يُطبَّع من كل محوّل)

| الصنف | أمثلة بروتوكولية | سياسة Evifact |
|---|---|---|
| `ok` | 2xx + مخطط صحيح | نجاح؛ يُسجَّل إيصال/أدلة |
| `input` | 400، 409، 422، JSON-RPC `-32602`، gRPC `INVALID_ARGUMENT`/`ALREADY_EXISTS`، RFC 9457 `type` | لا إعادة محاولة؛ خطأ للمستخدم مع `next` |
| `auth` | 401، RFC 9457 `insufficient_scope`/403، gRPC `UNAUTHENTICATED`/`PERMISSION_DENIED`، MCP `insufficient_scope` | تجديد/رفع صلاحية مرة واحدة؛ ثم **handoff** للمستخدم؛ لا حلقة إعادة محاولة |
| `rate` | 429 أو `Retry-After`، gRPC `RESOURCE_EXHAUSTED` | احترام `Retry-After`؛ backoff؛ حد محلي لكل هدف |
| `error` (عابر) | 500/502/503/504، gRPC `UNAVAILABLE`/`DEADLINE_EXCEEDED`، timeout، قطع اتصال | إعادة محاولة **فقط** إن كان الطلب آمنًا/بمفتاح idempotency (§2.3) |
| `drift` | 200 لكن الشكل/الحقل اختلف، أو JSON Schema mismatch | **لا إعادة محاولة**؛ وسم `drift` + اقتراح `relearn` |
| `blocked` | CAPTCHA/تحدي/حجب/سياسة موقع | توقف فوري + `handoff`؛ لا تجاوز |
| `unknown` (كتابة) | انقطاع بعد `dispatching` قبل ack | **لا إرسال ثانٍ**؛ مصالحة بقراءة + سجل تدقيق (`ADR-0025`) |

### 2.3 مصفوفة إعادة المحاولة (Retry Matrix)

| نوع العملية | إعادة تلقائية؟ | الشرط | الحدود 🔵 |
|---|---|---|---|
| قراءة آمنة (`GET/HEAD`، RFC 9110) | نعم | خطأ عابر/انقطاع | ≤3 محاولات؛ backoff أسّي بقاعدة 250ms وسقف 5s مع full jitter؛ سقف الميزانية 10% من الطلبات لكل هدف |
| كتابة idempotent (`PUT/DELETE` حسب العقد) | نعم بحذر | الخادم/العقد يثبت idempotency | نفس الحدود + نفس المفتاح |
| كتابة غير idempotent (`POST`) | **لا** إلا إن وُجد `Idempotency-Key` موثّق أو مفاتيح مزوّد (مثل Stripe) | `ADR-0025` | مرة واحدة؛ بعدها `unknown` ⇒ مصالحة فقط |
| `auth` | مرة واحدة بعد تجديد الرمز | ليس بسبب 403 سياسة | ثم `handoff` |
| `rate` | نعم | `Retry-After` إن وُجد | لا إعادة قبل انتهاء المدة؛ Jitter |
| `drift`/`blocked`/`input` | لا | — | `next` فوري |

- **قاطع الدائرة (Circuit Breaker)** 🔵: لكل `(محوّل، هدف، مستأجر)`: يُفتح بعد 5 إخفاقات متتالية عابرة خلال 60s؛ نصف‑مفتوح بعد 30s لمحاولة واحدة؛ العودة عند نجاحين.
- **الحواجز (Bulkheads)** 🔵: تزامن لكل هدف 8 افتراضيًا (يُضيّق في `minimal` إلى 1–2)؛ طابور محدود؛ الرفض صريح `overloaded` لا تعليق.
- **الكتابة**: `planned → approved → dispatching (fsync) → acked | failed_definitive | unknown`؛ الإيصال يُكتب بعد fsync؛ `unknown` يُغلق بمصالحة قراءة ويُعرض `next` («راجع الطلب #… قبل أي إعادة»).
- **Idempotency-Key** (draft-ietf-httpapi-idempotency-key-header-09 🟡): قيمة String لـStructured Field؛ يُوصى بـUUID (RFC 9562)؛ لا يُعاد المفتاح مع حمولة مختلفة؛ الخادم قد يخزّن بصمة (fingerprint) ويرفض التعارض بـ422؛ المدة يوثّقها الخادم.

### 2.4 الصحة والجاهزية (Health & Readiness)

| الفحص | المعنى | سلوك |
|---|---|---|
| `liveness` | العملية حيّة ولا تحتاج إعادة تشغيل | استجابة خفيفة محلية؛ لا يتصل بمزوّد خارجي |
| `readiness` | جاهز لاستقبال قدرات | يتحقق من: توكن الـdaemon، صلاحية السجل/المفتاح، جاهزية المحوّلات المطلوبة |
| `adapter health` | كل محوّل يعلن `ok|degraded|unavailable|unverified` | `degraded` لا يمنع القراءة إن كان البديل متاحًا؛ يُعلن صراحة |
| **gRPC** | `grpc.health.v1.Health` — `Check`/`List`/`Watch`؛ الحالات `UNKNOWN/SERVING/NOT_SERVING/SERVICE_UNKNOWN` ✅ | عملاء Evifact يرسلون مهلة (deadline)؛ مجهول الخدمة = `NOT_FOUND` |
| **Browser** | جسر/جلسة/بروفايل | `session_required` عند الحاجة؛ تحدٍ = handoff؛ سقوط debugger = إيقاف الكتابة |
| **Sandbox** | OS probe فعلي (`21` T18) | `enforced|unavailable|unverified`؛ غير مفروض ⇒ القدرة التي تحتاج عزلًا لا تعمل |
| **MCP** | 2026-07-28 ✅ (المراجعة الحالية المنشورة؛ `server/discover` بلا جلسات)؛ 2025-11-25 ✅ (أساس مستقر عبر `initialize`) | يُستخدم الاكتشاف بلا جلسات عند 2026-07-28؛ توافق 2025-11-25 عبر `initialize` |

### 2.5 الرصد والآثار (Observability)

- **W3C Trace Context** ✅: `traceparent`/`tracestate` يُمرَّران للطلبات الصادرة والسجلات المرتبطة؛ `trace_id` يُذكر في الإيصال (مرجع لا تليمتري).
- **OpenTelemetry** ✅ للمنصة، 🟡 لاصطلاحات GenAI/MCP: توجد اصطلاحات ناشئة (`semantic-conventions-genai`) لامتدادات تنفيذ الأدوات وقياس مثل `mcp.client.operation.duration` (Histogram)؛ **تصدير OTLP اختياري ومغلق افتراضيًا**، بلا قيم حساسة أو أدلة خامة.
- **سجل محلي ثابت الحقول** بلا أسرار؛ التدوير وفق `19` §9؛ أخطاء بصيغة موحّدة `{code,message,span?,fix?,next}` ≤150 توكن.
- **مقاييس Evifact**: `runs_total{outcome}`, `run_latency_ms`, `adapter_requests_total{adapter,outcome}`, `write_state_total{state}`, `reconcile_total{hits}`, `webhook_rejected_total{reason}`, `drift_total`.

### 2.6 التعافي والنسخ

- 🔵 **RPO = 0** لكل إيصال/حالة كتابة تم ack: يُكتب مع fsync قبل الإجابة؛ فقدان القرص ليس «نجاحًا» بل حادث/`unknown`.
- 🔵 **RTO** للـdaemon المحلي: إعادة التشغيل من السجل تستعيد الحالة والوظائف المعلقة؛ الهدف ≤5s (اختبار قطع في CI).
- نسخ احتياطي اختياري موقّع (`.evifact-backup` = لقطات CAS + سجل + STH)؛ لا سحابة افتراضية.
- تدريب الكوارث (`ev-sim`): 1000 بذرة تغطي: انقطاع قبل/بعد الطلب، فقدان ack، fsync فاشل، ENOSPC، رد جزئي، إعادة webhook، خروج عن الترتيب، انتهاء رمز، ساعة منحرفة.

## 3. أهداف Evifact الداخلية (🔵 للقياس — ليست معايير خارجية)

### 3.1 المؤشرات الدنيا

| SLI | الصيغة | الهدف المبدئي |
|---|---|---|
| نجاح التشغيل الذاتي | نجاح بلا خطأ Evifact داخلي / كل التشغيلات | ≥99.9% شهريًا (فشل الطرف الثالث منفصل) |
| زمن القراءة p95 | زمن `run` حتى النتيجة (بلا انتظار شبكة بطيئة) | ضمن أهداف `16`؛ يُستبدل برقم مقاس |
| إيصالات مفقودة | إيصالات acked غير قابلة للاسترجاع | **0** |
| كتابات مكررة | إرسال ثانٍ لنفس النية | **0** في `ev-sim` والطيار |
| كشف الانحراف | تغييرات مزروعة مكتشفة | ≥95% (H4 في `22`) |
| نجاح المحوّل | `ok`/كل نداء (بعد استبعاد أخطاء المستخدم) | يُعرض منفصلًا لكل محوّل/مزوّد |

### 3.2 السياسة

- أي تجاوز لميزانية «النجاح الذاتي» ⇒ مراجعة عصبية + تجميد ميزات المكوّن (وفق §1.2).
- `status` يعرض لكل قدرة/محوّل: SLI، النافذة، الحالة، و`next` واحدًا.
- لا تُنشر أرقام موثوقية بلا `environment_digest` و`trials` و`ci_method`.

## 4. طبقة المحوّلات: عقد واحد لكل الأنظمة

كل تكامل يمرّ عبر `ev-adapter` موحّد (نفس فلسفة «طبقة واحدة لكل شيء»):

```text
trait Adapter {
  detect(contract) -> Supported { version, features, limits }
  describe() -> AdapterCapabilities
  health() -> ok | degraded | unavailable | unverified
  read(req) -> Data<Json> | ClassifiedError
  write(req, mode: preview|commit) -> WriteResult | ClassifiedError
  subscribe?(filter, cursor) -> EventStream
  reconcile(intent) -> reconciled(outcome) | unknown
  normalize_error(proto_err) -> ClassifiedError
  contract_digest() -> sha256
}
```

- **قبل أي كتابة**: `preview` (تجربة جافة/فرق) → سياسة + موافقة → `commit` مرة واحدة مع إثبات (idempotency) → fsync → إرسال → إيصال.
- **لا يتصل المحوّل بالشبكة إلا من خلال `effect broker`** (تأثيرات القدرة `net`/`session`/`events` مثبتة في IR).
- **تسجيلات `bindings`**: القدرة تُوصف مرة، وتُصدَّر لأسطح: CLI، MCP، A2A، OpenAPI/SDK، Webhook. السطح لا يضيف صلاحية.

## 5. سجل المعايير: البروتوكولات والمواصفات وتطبيقها

### 5.1 العقود والوصف (API Contracts)

| المعيار | الإصدار والحالة | ما يقيّده بدقة | تطبيق Evifact |
|---|---|---|---|
| **OpenAPI** | 3.1.0 (2021-02-15) ✅ — JSON Schema 2020-12، `webhooks`؛ 3.2.0 (سبتمبر 2025) ✅ — `query`، streaming (`text/event-stream`/`application/jsonl`/`application/json-seq`/`multipart/mixed`) مع `itemSchema`، وسوم هرمية | الشكل، الطرق، الأمان، الـwebhooks، تدفق SSE/NDJSON | استيراد «عملية» من OpenAPI؛ كل عملية = مرشح قدرة؛ `webhooks` → قدرات استقبال؛ `itemSchema` → استخراج بث محدود |
| **Arazzo** | 1.1.0 (2026-05-17) ✅، 1.0.0 (2024-05-29) | تدفقات متعددة الخطوات فوق OpenAPI | استيراد التدفق كخطة Ev (عقد + آثار + حدود) بدل كتابة يدوية |
| **AsyncAPI** | 3.1.0 (2026-01-31) ✅ (لا تغييرات كاسرة عن 3.0) | `channels` + `operations` (`action: send|receive`) + `messages`؛ كل رسالة على قناة تطابق رسالة واحدة فقط | وصف أحداث `watch`/webhooks وربطها بمحوّل الأحداث؛ تصدير قنوات Evifact كـAsyncAPI |
| **JSON Schema** | 2020-12 ✅ | التحقق، `$defs`، `unevaluatedProperties`… | تحقق إلزامي لكل مدخل/مخرج/رسالة؛ رفض قبل الإرسال/بعد الاستلام |
| **CloudEvents** | 1.0.2 ✅ — الحقول الإلزامية `id/source/specversion/type`؛ اختياري `time` (RFC 3339)، `subject`، `dataschema`، `datacontenttype` | مظروف الأحداث؛ `data` و`data_base64` متبادلان | كل أحداث Evifact الداخلية والخارجية (watch/drift/write/approval) بمظروف CloudEvents؛ `source` ثابت للتثبيت، `id` فريد |
| **AsyncAPI/OpenAPI streaming** | راجع أعلاه | SSE/JSONL | قراءة محدودة بعدد أحداث/توكنات/مدة؛ لا استهلاك غير محدود |

**قاعدة معرفة (No Guessing)**: تُقرأ المواصفة بـ`Content-Type` الصحيح؛ لا يُخمَّن أن خادمًا يدعم `application/jsonl` أو `webhooks` لمجرد وجود حقل؛ اختبار توافق فعلي أولًا.

### 5.2 المواصلات والبروتوكولات

| المعيار | الإصدار والحالة | التفاصيل | تطبيق Evifact |
|---|---|---|---|
| **HTTP Semantics** | RFC 9110 ✅ | الطرق الآمنة/الـidempotent، `Retry-After`، الطلبات الشرطية `ETag`/`If-Match` | أساس محوّل HTTP؛ كتابة بـ`If-Match` عند دعم الخادم (تجنب الكتابة الضائعة) |
| **JSON-RPC 2.0** | 2010 ✅ | `jsonrpc:"2.0"`، `method`، `params` (مصفوفة/كائن)، `id`؛ النتيجة `result` **أو** `error` لا معًا؛ الإشعار بلا `id` | نقل MCP/A2A (bindings JSON-RPC)؛ `id` يونيك/عشوائي؛ ربط الاستجابة بالطلب |
| **gRPC** | Health v1 ✅ (`grpc.health.v1.Health`: `Check`/`List`/`Watch`) | عملاء يضعون deadline؛ `SERVICE_UNKNOWN` للمجهول في Watch | محوّل gRPC (قراءة/كتابة) مع مواعيد نهائية إلزامية؛ مراقبة الصحة |
| **Problem Details** | RFC 9457 (يوليو 2023، يُلغي 7807) ✅ | `application/problem+json`: `type` (افتراضي `about:blank`)، `title`، `status`، `detail`، `instance` + امتدادات مسموحة | كل أخطاء REST/الـdaemon و`next`؛ `type` يُربط بصنف الفشل |
| **Deprecation/Sunset** | RFC 9745 (Deprecation، Structured Field Date `@unix`) + RFC 8594 (Sunset، HTTP-date) ✅ | `Sunset` **لا يسبق** `Deprecation`؛ `Link` rel يذكر البديل | مراقبة ترويسات كل استجابة → حدث `drift/deprecation` واقتراح ترحيل؛ إيقاف تلقائي بعد `Sunset` |
| **JSON Patch / Merge Patch** | RFC 6902 (`application/json-patch+json`: add/remove/replace/move/copy/test ذرية) + RFC 7396 (`application/merge-patch+json`: `null` يحذف) ✅ | تعديلات جزئية | `preview`/فرق الكتابة؛ كشف تغيّر المورد قبل `commit`؛ لا تخمين أثر `PATCH` بلا وصف |
| **Idempotency-Key** | draft-ietf-httpapi-idempotency-key-header-09 (2026-11-21) 🟡 | Structured Field String؛ UUID موصى به؛ فريد لكل حمولة؛ الخادم قد يرفض التعارض 422 | يُرسل للخوادم التي تعلن دعمه/توثّقه؛ لا يُفترض أن الخادم يحترمه بلا دليل |
| **RateLimit headers** | draft-ietf-httpapi-ratelimit-headers-12 (2026-11-20) 🟡 | حقول RateLimit للحصص | تُقرأ إن وُجدت لضبط الحد المحلي؛ وإلا backoff + `Retry-After` |
| **OAuth** | RFC 9700 (BCP 240، يناير 2025) ✅؛ OAuth 2.1 ما زالت Internet-Draft (ديسمبر 2026) 🟡؛ RFC 9728 (PRM) ✅، RFC 8414 (AS metadata) ✅ أو OIDC Discovery، RFC 8707 (Resource Indicators) ✅، PKCE ✅، RFC 7591 (DCR) اختياري | MCP 2025-11-25 يفرض OAuth 2.1 + PRM + Resource Indicators + تحقق PKCE؛ `403 insufficient_scope` يعيد التصريح؛ رموز مربوطة بـaudience | محوّل المصادقة؛ لا implicit/password؛ تجديد رمز مرة؛ تفويض لكل أداة/قدرة |
| **SCIM 2.0** | RFC 7643 (المخطط) + RFC 7644 (البروتوكول) ✅ (2015) | موارد `User`/`Group`، `schemas` إلزامي، `userName` فريد غير حساس لحالة الأحرف، `ETag`/`If-Match`، تعارض 409 `uniqueness` | محوّل مؤسسي لتعطيل/إيقاف المستخدم: عند `active=false` تُبطَل منح المستخدم فورًا وتُسجَّل في السجل |
| **TLS** | TLS 1.3 RFC 8446 ✅ | تشفير النقل | عبر `rustls`؛ لا كسر تحقق الشهادة؛ شهادات مثبتة للريجستري |

### 5.3 الأنظمة الوكيلة (Agent Interop)

| المعيار | الإصدار والحالة | التفاصيل الدقيقة | تطبيق Evifact |
|---|---|---|---|
| **MCP** | 2025-11-25 ✅ (الأساس المستقر): `outputSchema`، annotations، tasks (تجريبية: `execution.taskSupport` = `required|optional|forbidden`)، Streamable HTTP+SSE مع فحص Origin؛ 2026-07-28 ✅ (المراجعة الحالية المنشورة): بلا جلسات بروتوكول/`initialize`، `_meta` + `server/discover`، بلا GET stream، إهمال تدريجي لـRoots/Sampling/Logging/DCR ≥12 شهرًا | أدوات ثابتة معلنة بمخططات؛ Tasks = آلة حالة دائمة (`taskId`) | Evifact **خادم MCP** (قدرات كأدوات، بطاقات ≤60 توكن) و**عميل MCP** (محوّل)؛ يدعم الإصدارين؛ يثبّت `definition_hash` للأدوات ويرفض التغيير المفاجئ |
| **أمن MCP** | Security Best Practices 2026-07-28 ✅ (إرشاد) | Confused deputy، اختطاف مقابض الحالة، تسميم الأدوات، الأدوات الديناميكية | `run_id` عشوائي ≥128-bit مربوط بالمالك؛ لا أدوات ديناميكية؛ تثبيت المخطط/الوصف؛ مراجعة التفويض عند كل استدعاء؛ محتوى الأداة `Data<T>` |
| **A2A** | 1.0.x (proto مصدر الحقيقة؛ `A2A-Version: 1.0`؛ أحدث تصحيح 1.0.1) ✅ | Agent Card على `/.well-known/agent-card.json`؛ 9 حالات `TaskState`: `UNSPECIFIED, SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED, COMPLETED, FAILED, CANCELED, REJECTED`؛ 3 ربطات: JSON-RPC `SendMessage/SendStreamingMessage/GetTask/ListTasks/CancelTask/SubscribeToTask` + إعدادات إشعار الدفع، gRPC، HTTP+JSON (`POST /message:send`، `GET /tasks/{id}`…)؛ `AUTH_REQUIRED` يتطلب بيانات اعتماد **خارج النطاق** | Evifact **خادم A2A** ينشر قدراته كمهارات في Agent Card + **عميل A2A**؛ خريطة الحالات: كتابة/انتظار موافقة → `INPUT_REQUIRED`، تحتاج مصادقة → `AUTH_REQUIRED` (handoff بلا أسرار في الرسائل)، نجاح → `COMPLETED`؛ لا تُوضع أسرار في `Message` |
| **WebMCP** | تقرير مجموعة W3C Web ML CG (مسودة 16 ديسمبر 2026) 🟡 — **ليس معيار W3C** | الواجهة تغيّرت مرارًا خلال 2026: `navigator.modelContext` أُزيل من Chrome 152؛ `document.modelContext` للتسجيل/السرد/التنفيذ في وثائق Chrome؛ مسودة 14 ديسمبر 2026 نقلت `registerTool` إلى `window.toolManager` | **خلف علم تجريبي فقط** (`adapters.webmcp=experimental`) مع probe وقت التشغيل؛ تفعيل بمستخدم صريح؛ لا ثقة بوصف الصفحة؛ المخرجات `Data<T>`؛ لا يُعتمد في أي مسار حرج |

### 5.4 الأحداث والـWebhooks

| المعيار | الإصدار والحالة | القواعد الحرجة | تطبيق Evifact |
|---|---|---|---|
| **Standard Webhooks** | الإصدار المرجعي 1.3.0 (نوفمبر 2026) ✅ | الترويسات `webhook-id`، `webhook-timestamp`، `webhook-signature`؛ `v1`: HMAC-SHA256 على `id.timestamp.payload` بمفتاح `whsec_` (base64 بعد البادئة، 24–64 بايت)؛ `v2a`: Ed25519 على `endpoint_id.msg_id.timestamp.payload` (`whsk_`/`whpk_`)؛ مقارنة زمن ثابت؛ نافذة تحمّل 5 دقائق (ثابت المكتبة المرجعية)؛ قائمة توقيعات للتدوير | محوّل استقبال موحّد: يتحقق على **البايتات الخام** قبل أي JSON؛ يرفض الطابع القديم؛ `webhook-id` مفتاح إزالة تكرار دائم؛ يخزّن (fsync) ثم يرد 2xx؛ يدعم مفتاحين أثناء التدوير |
| **CloudEvents** | 1.0.2 ✅ | `source + id` فريدان لكل حدث؛ `time` RFC 3339؛ وضع HTTP ثنائي/منظّم/دفعة | كل حدث مُستقبَل يُغلَّف CloudEvent؛ إزالة التكرار بـ`(source,id)`؛ `id` لا يُعاد استخدامه |
| **AsyncAPI** | 3.1.0 ✅ | القنوات والعمليات والرسائل | وصف تدفقات `watch` والاشتراكات؛ توليد اختبارات عقد |
| **تسليم at-least-once** | مبدأ عملي للتكامل ✅ | الوسطاء قد يكررون/يؤخرون/يعيدون الترتيب | المستهلك idempotent دائمًا؛ لا افتراض exactly-once |

### 5.5 الحوكمة والمعايير المؤسسية (لتوصيل الأدلة للمدقق)

| الإطار | الإصدار والحالة | ما يقدّمه | علاقة Evifact (بلا مبالغة) |
|---|---|---|---|
| **OWASP LLM Top 10** | 2025 + بنود 2026 (LLM03 Excessive Agency…) | مخاطر تطبيقات LLM | خريطة ضوابط (CaMeL، `Data<T>`، صلاحيات، موافقة) في `21` T06 |
| **NIST AI RMF 1.0 + GenAI Profile (NIST AI 600-1)** | يناير 2023 / يوليو 2024 ✅ (طوعي) | وظائف Govern/Map/Measure/Manage | الإيصالات + `manifest` + سجلات السياسة مادة جاهزة لـMeasure/Manage؛ ليس شهادة ولا تقييمًا كاملًا |
| **ISO/IEC 42001:2023** | ديسمبر 2023 ✅ (قابلة للشهادة من جهات مستقلة) | نظام إدارة AI | Evifact أداة تقنية تدعم ضبط دورة الحياة والأدلة؛ الشهادة تخص المنظمة لا الأداة |
| **SRE Error Budget** | Google SRE Workbook ✅ | سياسة الميزانية والحرق | في §1.2–§1.3 |
| **W3C Trace Context** | ✅ | `traceparent`/`tracestate` | ربط الإيصال بالتتبع دون تليمتري |
| **OpenTelemetry GenAI/MCP semconv** | 🟡 ناشئة | امتدادات/مقاييس MCP | تصدير اختياري; أسماء متغير وقد تتغير |

### 5.6 التوزيع والثقة (تفاصيل في `21` و`ADR-0032`)

- **TUF** (أدوار root/targets/snapshot/timestamp ضد الإرجاع/التجميد/التلفيق) ✅
- **OCI Artifacts/ORAS** (referrers + وسائط `application/vnd.evifact.capability.v1+json`) ✅
- **DSSE/Sigstore/in-toto/SLSA** (توقيع المانيفست/الحزم + provenance؛ Rekor اختياري للـhash فقط) ✅
- **Biscuit-like grants** (`ADR-0031`) ✅ للمنح القابلة للتخفيض دون اتصال.

## 6. خريطة أهداف التكامل لكل الاستخدامات الممكنة (Target Map — ليست محوّلات جاهزة)

> **تنبيه (ADR-0045):** هذه المصفوفة **خريطة أهداف تكامل** لا قائمة محوّلات مُسلَّمة ولا «دعم» مُثبت. الآلية الفعلية على السلك ومستويات الدعم `described→…→pilot_proven` في `26`؛ لا يُعلن دعم نظام قبل `pilot_proven` لذلك النظام/إصدار البروتوكول/البيئة، وكل صف هنا هدف مرحلي بحسب M0–M4.

| المجال/النظام | نمط التكامل (هدف) | المعايير المستند إليها | ما يقدّمه Evifact | ما لا يفعله/حدّه |
|---|---|---|---|---|
| **وكلاء AI (OpenCode/Claude/Codex/عملاء MCP)** | خادم MCP (stdio/HTTP) | MCP 2025-11-25 و2026-07-28، JSON-RPC 2.0، OAuth 2.1+PRM+8707 | قدرات حتمية بلا LLM، بطاقات صغيرة، tasks للعمليات الطويلة | لا يحل المهام المفتوحة |
| **منصات وكلاء A2A** | خادم/عميل A2A | A2A 1.0.x، Agent Card، حالات المهمة | نشر القدرات كمهارات A2A؛ استدعاء وكلاء آخرين مع إيصال | لا يمرر أسرارًا في الرسائل؛ `AUTH_REQUIRED` handoff |
| **الـworkflow/IPaaS (n8n/Zapier/خطوط CI)** | HTTP/CLI/Webhooks | OpenAPI 3.1/3.2، RFC 9457، Standard Webhooks | خطوة HTTP/CLI واحدة؛ webhooks موقّعة؛ مخرجات JSON/NDJSON | لا يستبدل منسّق سير العمل |
| **الأنظمة المؤسسية (ERP/CRM/ITSM/بوابات)** | محوّل OpenAPI + Arazzo + استيراد HAR | OpenAPI 3.1/3.2، Arazzo 1.1، JSON Schema | تعلم/تحقق/ختم/تشغيل متكرر؛ كتابة بموافقة وإيصال | لا يغطي API غير موصوف؛ يحتاج `learn` |
| **الأنظمة الحدثية/الرسائل (Kafka/RabbitMQ/Webhooks)** | AsyncAPI + CloudEvents | AsyncAPI 3.1.0، CloudEvents 1.0.2 | اشتراك/مراقبة، كشف انحراف، dedupe، at-least-once آمن | لا يضمن exactly-once ولا ترتيبًا عبر الأقسام |
| **الخدمات الصغيرة/الـRPC** | محوّل gRPC | gRPC Health v1، deadlines، JSON Schema | نداءات مقيدة الآثار + صحة + مواعيد | يتطلب protobuf/وصف الخدمة؛ غير مدمج في v0.1 |
| **الهوية والوصول (IdP/SCIM)** | محوّل SCIM 2.0 + OAuth | RFC 7643/7644، RFC 9700، RFC 9728/8414/8707 | إبطال منح المستخدم عند التعطيل؛ ربط الجماهير بالـaudience | ليس IdP؛ لا يخزن كلمات مرور |
| **المدفوعات والكتابات الحساسة** | HTTP + idempotency + مصالحة | RFC 9110، `Idempotency-Key` 🟡، RFC 9457 | at-most-once + `unknown` + مصالحة + إيصال | لا يتحكم بكتابات عالية المخاطر بلا إنسان |
| **المؤسسات المنظّمة/التدقيق** | تصدير أدلة + إيصالات + STH | DSSE/Sigstore، سجل hash-chain + STH، NIST AI RMF، ISO 42001 | سجل قابل للتحقق + تقليل بيانات + تشفير | ليس شهادة امتثال |
| **المتصفح فقط (بوابات بلا API)** | إضافة + ملف مخصص/CDP/BiDi | CDP/pipe، BiDi، WebMCP 🟡 | تعلم من جلسة المستخدم؛ تشغيل حتمي؛ handoff | يحترم CAPTCHA/2FA/الشروط |
| **البيانات والتقارير** | HTTP/OpenAPI + streaming + CLI | OpenAPI streaming/`itemSchema`، JSON Schema | استخراج مجال/بث محدود + عقد مخرجات | لا تجاوز حدود المعدل/الشروط |
| **DevOps/SRE** | CLI/HTTP/OTel | W3C Trace Context، OTel، RFC 9457 | فحوصات بعد النشر + إيصالات + SLO | ليس منصة مراقبة كاملة |
| **الريجستري والتوزيع** | OCI/ORAS/TUF | OCI Artifacts، TUF، Sigstore/DSSE | نشر/سحب قدرات موقعة قابلة للتحقق | لا تنفيذ كود غير موثوق في الريجستري (`ADR-0030`) |

### 6.1 أنماط لا ندّعي دعمها في v1 (صراحة تمنع التخمين)

- **GraphQL / SOAP / قواعد بيانات مباشرة**: لا محوّل قياسي في v1؛ تُخدم عبر HTTP/OpenAPI أو CLI معزول، أو تُضاف لاحقًا بمحوّل موصوف.
- **WebMCP**: تجريبي فقط (مسودة متغيرة) — لا يُعلن كميزة مستقرة.
- **Exactly-once / ترتيب عالمي للأحداث**: غير مضمونين عبر الأنظمة؛ البديل at-least-once + idempotency + dedupe.
- **كل موقع ويب**: لا توجد حزم لكل موقع؛ القدرة تحتاج تكرارًا وتعلّمًا/صيانة.

## 7. تدفق التكامل المرجعي (Reliable Integration Flow)

```text
استلام (HTTP/webhook/MCP/A2A/حدث/gRPC)
  → تحقق بروتوكولي (توقيع/رمز/إصدار/مخطط)
  → تصنيف خطأ موحّد (RFC 9457 / JSON-RPC / gRPC / CloudEvents)
  → إزالة تكرار دائمة (webhook-id / source+id / taskId)
  → تخزين/fsync ثم ack (لا ack قبل الاستقرار)
  → فحص سياسة + قدرة + مدخلات (JSON Schema + عقد)
  → preview إن كتابة → موافقة مربوطة بالسياق
  → dispatching مُثبت + مفتاح idempotency (إن دُعم)
  → إرسال مرة واحدة عبر المحوّل
  → نجاح/فشل مصنّف؛ عند الانقطاع: unknown → مصالحة قراءة
  → إيصال موقّع + trace_id + أدلة
```

**كتابة Webhook آمنة (خطوات ملزمة):**
1. اقرأ الجسم **خامًا** (بايتات) قبل أي تحليل JSON.
2. تحقق من `webhook-id`/`webhook-timestamp`/`webhook-signature` (HMAC v1 أو Ed25519 v2a) بمقارنة زمن ثابت؛ ارفض إن تجاوز الطابع نافذة التحمل (5 دقائق في المكتبة المرجعية).
3. ارفض إن كان `webhook-id` معروفًا (تكرار)؛ احفظه ذريًا مع الحدث.
4. طبّق المخطط (CloudEvents + JSON Schema)؛ خطأ شكل = 4xx مسجّل بلا تأثير.
5. fsync للحدث/الوظيفة ثم 2xx؛ **لا** تنفّذ الكتابة الخارجية قبل الاستقرار.
6. أثناء تدوير السر: اقبل أي توقيع مطابق في القائمة؛ انشر مفتاحًا جديدًا ثم أزل القديم.

## 8. اختبارات المطابقة والموثوقية (CI Gates)

| البوابة | ماذا تختبر | معيار القبول |
|---|---|---|
| G1 مخططات | JSON Schema 2020-12 للمدخلات/المخرجات/الأحداث | 0 مخالفة لكل الأمثلة/المضادة |
| G2 OpenAPI/Arazzo | استيراد عقد → خطة Ev + رفض غامض | ≥20 عقدًا متنوعًا؛ 100% رفض غير المدعوم صراحة |
| G3 Webhooks | توقيع v1/v2a، جسم خام، انتهاء نافذة، تكرار، تدوير مفتاح | 100% من حالات الاختبار؛ 0 قبول لتوقيع خاطئ |
| G4 CloudEvents | حقول إلزامية، `data`/`data_base64`، dedupe | 100% |
| G5 MCP | 2025-11-25 و2026-07-28: discover/initialize، outputSchema، tasks، أخطاء OAuth | اختبار مع خادم/عميل mock محلي فقط |
| G6 A2A | Agent Card، 9 حالات، 3 ربطات، `A2A-Version`، AUTH خارج النطاق | 100% انتقالات الحالة |
| G7 gRPC | Health Check/List/Watch، deadline، رموز الحالة | 100% |
| G8 RFC 9457 | `type/title/status/detail/instance` + امتدادات + ربط `next` | 100% |
| G9 إعادة المحاولة/القاطع | مصفوفة §2.3 عبر `ev-sim` | 0 إعادة إرسال كتابة غير idempotent؛ 100% احترام `Retry-After` |
| G10 Idempotency/مصالحة | انقطاع قبل/بعد الإرسال، 1000 بذرة | 0 كتابة مكررة؛ كل `unknown` يُغلق بمصالحة |
| G11 SLO/حرق | حاسبة الميزانية والحرق مقابل جدول §1.3 | تطابق 100% مع الأمثلة (14.4/6/3/1) |
| G12 توافق خلفي | تغيّر إصدار بروتوكول رئيسي | رفض قبل الإرسال + رسالة `next` |
| G13 أداء | زمن/ذاكرة/توكنات بعد إضافة المحوّل | ضمن ميزانيات `16` (لا انحدار >20% يمنع الدمج) |

## 9. خطة الإدخال المرحلية (أولوية تنفيذية)

| المرحلة | ما يُبنى | لماذا الآن |
|---|---|---|
| **M0–M1 (شريحة عمودية)** | HTTP/OpenAPI 3.1/3.2، RFC 9457، إعادة محاولة/قاطع/مصالحة، صحة/جاهزية، استقبال Webhook (Standard Webhooks + CloudEvents)، تصدير أحداث CloudEvents، `traceparent` | تغطي معظم الأنظمة الحية فورًا مع موثوقية قابلة للقياس |
| **M2** | خادم MCP (الإصداران)، خادم/عميل A2A 1.0.x، جسر المتصفح (CDP/BiDi/إضافة) | تفتح سوق الوكلاء والمتصفح |
| **M3** | gRPC (health/deadlines)، AsyncAPI/أحداث، SCIM 2.0، Deprecation/Sunset، OTel اختياري، Arazzo 1.1 | تكامل مؤسسي وحدثي وتشغيلي |
| **M4** | WebMCP تجريبي خلف علم، تصدير SLO/مراجعة، ريجستري TUF/OCI | تمايز واستقرار طويل الأمد |

## 10. ما لا نضمنه (حدود صريحة)

- لا «exactly-once» ولا ترتيب عالمي للأحداث ولا صحة نهائية لطرف ثالث.
- لا دعم لكل خادم يدّعي معيارًا: الدعم يُكتشف ويُختبر؛ غير المدعوم يُعلن.
- لا شهادة NIST/ISO؛ Evifact ينتج أدلة قابلة للتدقيق، والاعتماد يخص المنظمة.
- لا اعتماد على WebMCP/OAuth 2.1/`Idempotency-Key`/`RateLimit` كمسودات مستقرة.
- أرقام SLO/الافتراضات 🔵 لم تُقَس بعد؛ تُستبدل بأرقام `BENCHMARKS`/الطيار.

## 11. المصادر (تم التحقق منها ديسمبر 2026)

- OpenAPI 3.1.0: `https://github.com/OAI/OpenAPI-Specification/releases/tag/3.1.0` و`https://spec.openapis.org/oas/v3.1.0` — 3.2.0: `https://openapis.org/blog/2025/09/23/announcing-openapi-v3-2/` و`https://github.com/OAI/OpenAPI-Specification/releases/tag/3.2.0`.
- Arazzo: `https://spec.openapis.org/arazzo/latest.html` (1.1.0 بتاريخ 2026-05-17؛ 1.0.0 بتاريخ 2024-05-29).
- AsyncAPI 3.1.0: `https://www.asyncapi.com/blog/release-notes-3.1.0` و`https://github.com/asyncapi/spec`.
- RFC 9457: `https://www.rfc-editor.org/rfc/rfc9457`؛ RFC 9745: `https://www.rfc-editor.org/rfc/rfc9745.html`؛ RFC 8594: `https://www.rfc-editor.org/rfc/rfc8594`؛ RFC 6902/7396: `https://www.rfc-editor.org/rfc/rfc6902` / `https://www.rfc-editor.org/rfc/rfc7396.html`؛ RFC 9110: `https://www.rfc-editor.org/rfc/rfc9110`.
- Idempotency-Key-09: `https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header`؛ RateLimit-12: `https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/`.
- MCP: `https://modelcontextprotocol.io/specification/2025-11-25/` (Tasks: `https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks`)، Authorization: `https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/authorization`، RFC 9728/8414/8707.
- A2A: `https://a2a-protocol.org/latest/specification/` و`https://github.com/a2aproject/A2A/blob/main/specification/a2a.proto`.
- WebMCP: `https://webmachinelearning.github.io/webmcp` (مسودة CG 16 ديسمبر 2026) و`https://developer.chrome.com/docs/ai/webmcp/updates` (إزالة `navigator.modelContext` في Chrome 152).
- JSON-RPC 2.0: `https://www.jsonrpc.org/specification`.
- gRPC Health: `https://github.com/grpc/grpc/blob/master/doc/health-checking.md` و`https://github.com/grpc/grpc-proto/blob/master/grpc/health/v1/health.proto`.
- Standard Webhooks: `https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md` (وإصدار 1.3.0 بتاريخ 2026-11-17).
- CloudEvents 1.0.2: `https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md` و`https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/bindings/http-protocol-binding.md`.
- OAuth: RFC 9700 `https://www.rfc-editor.org/rfc/rfc9700.html`؛ OAuth 2.1 `https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/`.
- SCIM: RFC 7643 `https://www.rfc-editor.org/rfc/rfc7643` وRFC 7644 `https://www.rfc-editor.org/rfc/rfc7644`.
- Google SRE Workbook: Error Budget Policy `https://sre.google/workbook/error-budget-policy`؛ Alerting on SLOs `https://sre.google/workbook/alerting-on-slos`.
- NIST AI RMF GenAI Profile: `https://nvlpubs.nist.gov/nistpubs/AI/NIST.AI.600-1.pdf`؛ ISO/IEC 42001:2023: `https://www.iso.org/standard/42001`؛ OpenTelemetry GenAI/MCP semconv: `https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/mcp.md`.
