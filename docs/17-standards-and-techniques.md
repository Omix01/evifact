# 17 — سجل المعايير العالمية والتقنيات (Standards & Techniques Register)

> هذه الوثيقة تجيب عن: **ما المعايير والتقنيات الحقيقية التي نعتمدها بالتفصيل؟ وكيف تُنفَّذ داخل Evifact؟**
> كل بند يحدد الإصدار/الرقم بدقة، والقاعدة العملية، ومكان التنفيذ. القيم الرقمية الافتراضية مجمّعة في `19`؛ طريقة تركيب الشروط معًا في `18`.
> ما لم يُذكر خلاف ذلك: Evifact يتبنّى **أحدث إصدار مستقر** من المعيار عند الإصدار، ويثبّت الإصدار في `specs/` والاختبارات.

## 1. الترميز القانوني والأساسيات (Canonical Data)

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **RFC 8785 — JSON Canonicalization Scheme (JCS)** | ترتيب مفاتيح الكائنات بترتيب وحدات UTF-16 code units، تسلسل أرقام وفق قواعد ECMAScript JSON، رفض `NaN/Infinity`، بلا مسافات زائدة | كل تجزئة/توقيع يمرّ عبر JCS: AST، IR، المانيفست، الإيصال، الأدلة، مدخلات الموافقة، مفاتيح الكاش، طلبات السجل. `specs/*.schema.json` +(JCS vector tests) |
| **RFC 8259 — JSON** | UTF-8، لا مفاتيح مكررة (نرفضها عند التحليل)، حدود أرقام آمنة | محلّل صارم في `ev-runtime` وSDK؛ رفض المفاتيح المكررة/التعليقات/القيم غير القياسية |
| **RFC 4648 §5 — base64url** | بلا padding افتراضيًا للرموز/التواقيع النصية | ترميز التوقيعات/البصمات في الحقول النصية؛ السداسي عشري lowercase للـhash في الحقول `*_hash` |
| **FIPS 180-4 / RFC 6234 — SHA-256** | مخرج 32 بايت (256-bit) | تجزئة المحتوى (`code_hash`, `ir_hash`, `prev_hash`), أسماء blobs، سلسلة الأدلة |
| **RFC 9562 — UUIDs** | UUIDv7 زمني-مرتب (48-bit Unix ms + عشوائي)، UUIDv4 عشوائي | `job_id`, `run_id`, `watch_id`, `approval_id` الداخلية؛ المعرّفات الدلالية للدليل/الإيصال تبقى `evd_`/`rcpt_` + hash JCS |
| **RFC 3339 — Timestamps** | UTC إلزامي (`Z`)، دقة millisecond، لا توقيت محلي | `created_at`, `sealed_at`, `expires_at`؛ parser يرفض صيغًا غير RFC 3339 |
| **ISO 8601-1:2019 — Durations** | نطاق `limits.timeout`/CLI؛ Ev يقبل وحدات مبسطة (`ms/s/m/h`) | تحويل داخلي إلى milliseconds صحيحة؛ لا أشهر/سنوات (غير ثابتة الطول) |
| **Unicode NFC (UAX #15)** | تطبيع NFC قبل المقارنة/الترتيب/التجزئة النصية | نصوص Ev وقيم JSON في السجلات؛ نثبّت إصدار Unicode المدعوم (≥ 16.0) في البناء ونختبر حالات تطبيع |
| **UTS #39 (Security/Confusables) + IDNA (UTS #46)** | كشف التشابه البصري في الأسماء، وتطبيع أسماء النطاقات | تحذير عند تشابه اسم قدرة/وسم مع آخر؛ تطبيع هوستات URL عبر WHATWG URL + IDNA قبل مطابقة المنح |
| **RFC 3986 + WHATWG URL Standard** | تحليل URL وتطبيع المسار/المنفذ/النسبة | `url.parse` في Ev والـruntime؛ منع `userinfo` وschemes غير المصرح بها (`http/https` فقط افتراضيًا) |

## 2. التشفير وإدارة المفاتيح (Cryptography & Key Management)

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **RFC 8032 — Ed25519** | مفتاح عام 32 بايت، بذرة خاصة 32 بايت، توقيع 64 بايت؛ توقيع حتمي | توقيع المانيفست/الإيصال/سجلات الأدلة/طلبات الريجستري. `kid` في الحقل، تحقق constant-time، رفض التوقيع المشوّه |
| **RFC 5869 — HKDF-SHA256** | Extract ثم Expand مع `salt` و`info` صريحين | اشتقاق مفاتيح فرعية من مفتاح الجهاز: `info = "evifact/session/v1"`, `"evifact/registry-upload/v1"` … |
| **NIST SP 800-38D — AES-256-GCM** | مفتاح 256-bit، nonce 96-bit، tag 128-bit، عدم إعادة استخدام nonce | تشفير أجسام الجلسات/الأسرار المخزنة: `{alg:"A256GCM", kid, nonce, ct}`؛ nonce عشوائي CSPRNG؛ تدوير المفتاح عند 1,000,000 عملية تشفير أو 90 يومًا (أولًا يحدث) |
| **CSPRNG النظام** | `getrandom`/BCryptGenRandom/SecRandomCopyBytes | توليد المفاتيح/التوكنات/nonces؛ لا `Math.random` ولا مولّد ضعيف |
| **OS keychain + EVIFACT_KEY** | Windows Credential Manager/DPAPI، macOS Keychain، libsecret؛ بديل بيئي صريح | KEK عبر OS keychain افتراضيًا؛ `EVIFACT_KEY` للتشغيل الآلي مع تحذير؛ ملف المفتاح `0600` و`DPAPI` على ويندوز |
| **NIST SP 800-57 Part 1 Rev 5** | فصل KEK/DEK، صلاحيات دورة الحياة، إبطال/تدوير | KEK في keychain، DEK لكل مخزن/جلسة، سجل `kid` وسياسة تدوير/إبطال؛ مفاتيح قديمة للتحقق 90 يومًا ثم حذف |
| **zeroize (Rust crate)** | مسح أفضل-جهد للمخازن الحساسة | `Secret<T>`/مفاتيح/جلسات في الذاكرة تُصفَّر عند الإسقاط؛ لا تظهر في `Debug`/`Display`/panic |
| **RFC 3161 — Time-Stamp Protocol (اختياري)** | ختم زمني خارجي موقّع من TSA | اختياري لحزم الأدلة/نقاط التفتيش طويلة الأمد؛ غير مطلوب للعمل المحلي |

## 3. سجل الأدلة والشفافية (Evidence, Audit & Transparency)

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **سلسلة hash إلحاقية** | كل سجل يحمل `seq`, `prev_hash`, `record_hash = SHA-256(JCS(record sans hash/sig))` | JSONL الافتراضي (أو SQLite)؛ التحقق يعيد الحساب من `seq=0` ويرفض أي فجوة/تعديل |
| **RFC 6962 / RFC 9162 — Merkle Tree** | شجرة Merkle؛ `inclusion proof` و`consistency proof`؛ `Signed Tree Head (STH)` | نقاط تفتيش دورية (كل 1,000 سجل أو يوميًا): root hash موقّع Ed25519 + شهادة حجم؛ export/import يتحقق من proofs مستقلة |
| **Witness / عقدة شاهد (اختياري)** | توقيع ثانٍ على STH من طرف آخر | للمؤسسات: شاهد داخلي/خارجي يوقّع STH؛ لا يمنح صلاحية تنفيذ |
| **JCS + Ed25519 على السجلات** | توقيع كل سجل أو حزمة | سجل الأدلة يوقّع `record_hash`؛ الإيصال يوقّع جسمه كاملًا؛ إعادة التحقق لا تحتاج أسرارًا |

## 4. الشبكة وHTTP والـAPI

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **RFC 9110/9111/9112/9113/9114** | دلالات HTTP، الكاش، HTTP/1.1، HTTP/2، HTTP/3 | جسر `ev-bridge-http` يتبع الدلالات: `Allow`/`Retry-After`/`ETag`/`If-Match`/`If-None-Match`/`Vary` |
| **RFC 8446 — TLS 1.3** | TLS 1.2+ إلزامي وTLS 1.3 مفضّل؛ رفض الشهادات غير الصالحة | `rustls` مع جذور النظام/WebPKI؛ منع downgrade HTTPS→HTTP عبر redirects |
| **RFC 9110 Redirects** | إعادة التوجيه آمنة بالمنهج/الحد؛ إعادة التحقق من المضيف عند كل قفزة | حد افتراضي 5 قفزات؛ كل قفزة تُطابق منح المضيف/المنهج جديدًا؛ `302/303` بعد POST لا يعيد الإرسال تلقائيًا؛ `307/308` تحافظ على المنهج بفحص صريح |
| **RFC 9111 — HTTP Caching** | `Cache-Control`, `ETag`, `Vary`, `Age` | كاش القدرة الداخلي مستقل (مفتاح JCS)؛ يستخدم `ETag`/`If-None-Match` عند دعم الأصل؛ صور `304` تُحدِّث الطزاجة |
| **RFC 5861 — stale-while-revalidate** | إعادة التحقق في الخلفية | اختياري للقراءات المعلنة فقط؛ لا للكتابة ولا للجلسات الحساسة |
| **RFC 9457 — Problem Details** | `application/problem+json`: `type/title/status/detail/instance` | REST API للـdaemon يعيد Problem Details + حقول Evifact (`code`, `next`)؛ SDK يحوّلها إلى `EvifactError` |
| **RFC 6901 — JSON Pointer** | مسار `/a/b/0` | مراجع الحقول في الأدلة/الاستخراج/`--fields` |
| **RFC 6902 / RFC 7396** | JSON Patch / Merge Patch | `evifact explain`/diff بين أدلة أو إصدارات قدرات؛ لا يُستخدم لتعديل سجل الأدلة (إلحاق فقط) |
| **RFC 6750 — Bearer** | `Authorization: Bearer <token>` | daemon المحلي: توكن 256-bit عشوائي في ملف `0600`؛ مقارنة constant-time؛ فحص Origin/Host |
| **RFC 6265 (+ SameSite)** | كوكي آمن (`Secure`, `HttpOnly`, `SameSite=Lax/Strict`) | لا نقرأ/نكتب الكوكي يدويًا في الجسر إلا عبر المتصفح؛ الجلسات تُمرَّر كمراجع لا قيم |
| **OAuth 2.1 (مسودة) + RFC 9700 (BCP 240) + RFC 7636 PKCE + RFC 8707 + RFC 9728 + RFC 8414 + RFC 9449 DPoP (اختياري)** | تفويض/اكتشاف/ربط مورد/إثبات حيازة | RFC 9700 مستقر ويلزم لأي خادم بعيد؛ OAuth 2.1 مسودة تُستعمل لمحوّلات MCP/الريجستري البعيدة عند تفعيلها (M2/M4+)؛ لا تدخل النواة المحلية؛ لا implicit/password |
| **RFC 9421 — HTTP Message Signatures (اختياري)** | توقيع أجزاء الرسالة (`@method`, `@path`, `content-digest`) | ممكن لربط خدمات/ريجستري بدل ترويسات مخصّصة؛ توقيعات Evifact الحالية Ed25519 على JCS |

## 5. العقود والمخططات وMCP

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **JSON Schema 2020-12** | `$schema`, `$defs`, `unevaluatedProperties`, `$dynamicRef` … | كل مخططات `specs/*.schema.json` ومداخل/مخارج القدرات و`outputSchema` لأدوات MCP؛ تحقق إلزامي عند الحدود |
| **OpenAPI 3.1.x و3.2.x** | 3.1 (JSON Schema 2020-12، `webhooks`) أساس؛ 3.2 إضافات (`query`، streaming `itemSchema`، وسوم) خلف علم توافق بعد اختبار مطابقة | استيراد API → مسودة قدرة؛ تصدير قدرة قراءة → OpenAPI؛ 3.2 لا يُفترض دعمه بلا اختبار |
| **MCP 2025-11-25 (أساس مستقر ✅)** | `tools/list` + `inputSchema`/`outputSchema` + `structuredContent` + `annotations` + Streamable HTTP | دعم كامل للأدوات السبع (ADR-0019)؛ `outputSchema` لكل أداة؛ `annotations` صادقة |
| **MCP 2026-07-28 (المراجعة الحالية المنشورة ✅)** | بلا `initialize`/`Mcp-Session-Id`؛ كل طلب يحمل `_meta` (إصدار/قدرات/هوية)؛ `server/discover`؛ Streamable HTTP بلا GET stream | الخادم يكتشف الإصدار من `_meta` وينفّذ `server/discover`؛ الحالة في معرفات/قدرات/إيصالات فقط؛ متوافق مع عملاء المراجعتين |
| **Agent Skills (SKILL.md + references)** | وصف قصير + ملفات مرجعية تُقرأ عند الحاجة | `evifact doc --ai` بطاقة ≤ 700 توكن + مراجع `syntax/errors/patterns/capabilities`؛ تحذيرات صريحة ضد إضعاف العقود |
| **WebMCP (مسودة W3C Web ML CG — ليست معيار W3C؛ تجريبي)** | أدوات موقع معلنة للمتصفح/الوكيل؛ الواجهة متغيرة (`navigator`/`document`/`window.toolManager`) | خلف علم `adapters.webmcp=experimental` مع probe وقت التشغيل؛ الأدوات المعلنة بيانات غير موثوقة؛ لا يُعتمد في مسار حرج |

## 6. لغة Ev والمترجم والتحقق

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **EBNF (ISO/IEC 14977 كتدوين)** | قواعد بلا غموض | `specs/evifact-lang.ebnf` + conformance fixtures؛ الإصدار `evifact.language/v1` |
| **SemVer 2.0.0** | MAJOR.MINOR.PATCH | إصدارات القدرات/الحزم/`evifact`؛ تغيير كاسر للإصدار = `/v2` أو major |
| **JSON AST قانوني (JCS)** | برنامج `program/v1` موحّد الشكل | يُنتَج من `.ev` أو من أداة أخرى؛ يُجزَّأ ويُختم؛ `evifact fmt` لا يغيّر الدلالة |
| **Conformance Testing + Property-Based Testing (proptest)** | اختبارات قبول/رفض + خصائص | M0: ≥ 100 fixture (قبول/رفض)؛ خصائص: `fmt` ثابت (idempotent)، `parse(fmt(x)) == parse(x)`، رفض كل برنامج فيه recursion/أثر غير معلن |
| **Decimal محدود لا ثنائي عشوائي** | `Num` = mantissa صحيح 128-bit + scale ≤ 9 | لا `NaN/Inf`؛ تسلسل/جمع/مقارنة حتمية؛ يُطابق JSON number عند الحدود |
| **Proof Obligations (نمط Rattle)** | `requires/ensures/assert` → `proved/runtime/replay_tested/open` | `ev-check` يصنّف ساكنًا؛ الحراس يُضافون للبايت‌كود؛ `open` يمنع الختم افتراضيًا |
| **Wilson Score 95% CI** | فاصل ثقة للمعدل الثنائي | يُحسب `reliability_lb95` ويُسجَّل في المانيفست مع `trials/successes`؛ لا نكتفي بنقطة مئوية مضللة لعينات صغيرة |
| **Mutation Testing (cargo-mutants + contract-mutation)** | حقن أخطاء مقصودة والتأكد أن الاختبار/الفاحص يرفض | 12 اختبار كسر عقد إلزاميًا في CI (`16` §9)؛ `cargo-mutants` لمسارات `ev-check/ev-runtime` |
| **Fuzzing (cargo-fuzz/libFuzzer)** | مدخلات عشوائية مستمرة | fuzz للمحلّل/التحليل/JSON/الرسائل؛ crash = P0؛ corpus محفوظ |
| **Miri + `#![forbid(unsafe_code)]`** | كشف UB/استخدام unsafe | أغلب crates بلا `unsafe`؛ Miri للمسارات التي تحتاج FFI خارجي |

## 7. المتصفح وجسر الإضافات

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **Chrome DevTools Protocol (CDP)** | بروتوكول غير معياري (Chrome/Edge) بنطاقات إصدارية: `Target`, `Network`, `Fetch`, `Runtime`, `Page`, `DOM`, `Input`, `Storage` | جسر `ev-bridge-cdp`؛ `Fetch.enable` لاعتراض الطلبات/الكتابة أثناء التعلم؛ يعلن `raw-cdp` في الضمانات؛ اختلاف الإصدار يُعلن `limitations` |
| **W3C WebDriver BiDi** | بروتوكول ثنائي الاتجاه قائم على WebSocket؛ وحدات `browsingContext`, `script`, `network`, `storage`, `input` | جسر `ev-bridge-bidi` (Firefox أولًا، Safari حسب الدعم)؛ نفس عقد `Adapter` ونفس موزّع الآثار |
| **Chrome Extensions Manifest V3 (MV3)** | `manifest_version: 3`، service worker، `chrome.debugger` (يُظهر شريط تنبيه للمستخدم)، `host_permissions` دقيقة، `optional_permissions`، CSP صارم، بلا كود بعيد | إضافة Evifact المرافقة: WebSocket إلى `127.0.0.1` مع توكن اقتران، عمليات `chrome.debugger` فقط بعد موافقة المستخدم وضغطة «اتصال» |
| **WAI-ARIA 1.2 + AccName + WCAG 2.2** | أدوار/أسماء قابلة للوصول، تسمية الحقول، تباين/وصول | مولّد محددات `page.locate`: `role+name` أولًا، ثم `label/placeholder`, ثم سمات مستقرة، ثم نص، ثم CSS كخيار أخير |
| **Playwright-style Actionability (تقنية)** | العنصر: متصل، مرئي، مستقر عبر إطارَي رسم، يستقبل الأحداث، مفعّل، قابل للتحرير | `page.click/fill` ينتظر شروط الحالة فعليًا (بلا `sleep` ثابت) بمهلة سقف؛ فشل الشرط = `E6002/action_timeout` مع لقطة/أدلة |
| **Strict Mode Locators (تقنية)** | رفض المحدد الذي يطابق > عنصر بدل التخمين | `locate` يفشل `ambiguous_target` ويعيد مرشحين مع `next`؛ لا اختيار عشوائي |
| **W3C Trace Context + Baggage (اختياري)** | `traceparent`/`tracestate` | إذا فُعّل OpenTelemetry، يُمرَّر السياق للأدلة/التشخيص؛ معطّل إلى الخارج افتراضيًا |

## 8. سلسلة التوريد والإصدار (Supply Chain & Release)

| المعيار/التقنية | التفاصيل الملزمة | كيف تعمل في Evifact |
|---|---|---|
| **SLSA v1.0 (Build L3 هدفًا)** | بناء مستضاف موثوق + provenance غير قابل للتزييف + عزل | CI يبني ثنائي `evifact`/الحزم ويصدر provenance؛ التوقيع عبر CI بهوية معزولة |
| **in-toto Statement v1 + DSSE v1** | بيان provenance/subject يربط hash بالمخرجات ويُلفّ في DSSE | نشر مانيفست البناء/الحزمة `.evifact` مع attestation؛ التحقق مستقل |
| **CycloneDX 1.6 أو SPDX 3.0** | SBOM لكل الإصدارات والتبعيات والتراخيص | يُولَّد في CI ويُنشر مع الحزمة وبوابة النشر |
| **Sigstore (cosign + Rekor) اختياري** | توقيع شفاف وقابل للتحقق | توقيع الحاويات/الحزم/الإصدارات في CI؛ ليس شرطًا للتشغيل المحلي |
| **بناء قابل للتكرار (Reproducible Builds)** | `SOURCE_DATE_EPOCH`، تبعيات مقفلة (`Cargo.lock`, lockfile)، toolchain مثبّت، بلا شبكة وقت البناء | بناء الإصدار يُعاد في CI مرتين ويُقارَن hash الثنائي؛ `rust-toolchain.toml` مثبّت |
| **SPDX License Expressions + DCO** | تعريف الترخيص/التوافق | Apache-2.0 (ADR-0002 pending)؛ `cargo-deny` يفحص التراخيص/الثغرات/المصادر؛ DCO في المساهمات |
| **cargo-deny + cargo-audit / RustSec** | فحص advisory/تراخيص/مكرر/ممنوع | إلزامي في CI؛ ثغرة حرجة = يمنع الإصدار |
| **Conventional Commits 1.0.0 + Keep a Changelog** | رسائل/سجل تغيير قابلة للقراءة الآلية | إصدارات semver مولّدة؛ `CHANGELOG.md` لكل minor |

## 9. الأمان والتطوير الآمن

| المعيار/الإطار | كيف يُستخدم عمليًا |
|---|---|
| **OWASP ASVS 4.0.3 / 5.0 (البنود المنطبقة)** | قائمة تحقق للمصادقة المحلية، الجلسات، التحقق من المدخلات، التشفير، الأخطاء، السجلات، أمن الإمداد؛ تُوسم كل بند بـ`pass/N-A/waiver` في CI/مراجعة |
| **OWASP Top 10 for LLM Applications 2025** | `LLM01 Prompt Injection` → `Data<T>` + لا سلطة للموديل؛ `LLM02 Insecure Output Handling` → مخطط إلزامي + لا تنفيذ مباشر؛ `LLM05 Supply Chain` → توقيع/فحص/نسخ؛ `LLM06 Excessive Agency` → آثار/قدرات/موافقة؛ `LLM07 System Prompt Leakage` → لا أسرار في الـprompt |
| **NIST SSDF SP 800-218** | دورة تطوير آمنة: متطلبات/تصميم/بناء/مراجعة/استجابة؛ ربط المهام في `SECURITY.md` وCI |
| **CWE Top 25 + CVSS v4.0** | تصنيف العيوب الأمنية في الثغرات/السجل؛ تقييم Severity للثغرات المبلّغ عنها |
| **Least Privilege + Object-Capability** | لا متغير/اسم عالمي يمنح صلاحية؛ القدرات تُمرَّر وتُصفَّى (host/method/scope)؛ المنح لا تزيد على المعلن |
| **Taint Tracking (ساكن + وقت تشغيل)** | `Data<T>` و`Secret<T>` وسوم؛ مصادر غير الموثوقة (صفحة/HTTP/موديل/أداة) لا تصل إلى sink (URL/أمر/سياسة/`declassify`) بلا تحويل/علَم |
| **Threat Modeling STRIDE + Abuse Cases** | `07` يحدّد الأصول/الحدود؛ اختبارات سلبية لكل تهديد (سرّ، انتحال، حقن، إعادة تشغيل، تخريب سجل) |
| **Sandboxing متعدد** | VM لغوي (fuel/ذاكرة/قدرات) + عملية/جسر منفصل + عزل OS اختياري + WASI عبر `wasmi` اختياري بلا قدرات مضيف |
| **Rate Limiting / Token Bucket + Circuit Breaker + Bulkhead (تقنيات)** | حدود لكل مضيف/جسر، مهلة+تأخير+jitter، عزل تزامن لكل جسر؛ القيم في `19` |
| **Idempotency-Key (مسودة IETF + نمط Stripe)** | الكتابة تحمل مفتاحًا مشتقًا/مقدمًا (`"{order_id}:{amount}"`)؛ للـdaemon الداخلي نافذة 24h عقدنا؛ للخوادم الخارجية لا نفترض نافذة ولا احترامًا إلا بتوثيق الخادم؛ `unknown` يُغلق بالمصالحة |
| **Optimistic Concurrency (ETag/If-Match)** | عمليات القراءة-التعديل-الكتابة ترسل `If-Match`؛ `412` → `E6002/conflict` + `next` قراءة جديدة |
| **Saga/Compensation (للتركيب متعدد الكتابات)** | كل قدرة كتابة مُركّبة تعلن `compensate` أو تُرفض الكتابة المتعددة غير القابلة للتراجع عبر `par` |
| **Secret Scanning (قبل الختم/النشر)** | أنماط مفاتيح/جلسات/توكنات + إنتروبيا + فحص حقول `Secret`؛ نتيجة `E7001` تمنع الختم |
| **Log Redaction** | تنقيح رؤوس Authorization/Cookie/Set-Cookie والأسرار المعروفة من stdout/stderr/الإيصال/الأدلة |
| **Fail-Closed + Default-Deny** | أي شرط غير محسوم/خطأ داخلي = رفض العملية الحسّاسة مع `code/next` |

## 10. المراقبة والجودة والاعتمادية

| التقنية/المعيار | التطبيق |
|---|---|
| **OpenTelemetry (اختياري) + W3C Trace Context** | تتبّع محلي لأحداث `run`/`bridge`/`effect`؛ مُصدَّر فقط عند تفعيله صراحة؛ افتراضيًا معطّل |
| **JSON structured logs** | حقول ثابتة `ts, level, event, run_id, cap_id, receipt_id, code`؛ بلا أسرار؛ تدوير الحجم في `19` |
| **SLOs الداخلية** | نسبة تشغيل محلية، `p95` لزمن `call` الحتمي، نسبة الأخطاء المصنّفة، نسبة النجاح بعد seal؛ تُقاس في bench/release |
| **Property-based + Snapshot + Contract tests** | ثبات JCS/التوقيع، ثبات `fmt`/AST، عقد MCP/HTTP/SDK، ثبات رسائل الإضافة |
| **Benchmark harness (`evifact bench`)** | قياس ثنائي/ذاكرة/بدء/توكنز/زمن على عتاد مرجعي ومحدود؛ خطوط أساس محفوظة في CI مع حد انحدار 10% |

## 11. تقنيات المشاريع الحقيقية: ما نأخذه وما نرفضه

| المشروع/المصدر | التقنية/الفكرة | موقف Evifact |
|---|---|---|
| **api-anything** | `learn/add` deterministic extraction + clean replay gate + secret scan + `vetShared` + `allowWrites` write rules + reactive heal + SQLite lock (single writer) + لغة القدرات/السياق | **نأخذ:** نموذج دورة الحياة، المنح، clean replay، فحص الأسرار، القفل/الكتابة، إعادة التوليد التفاعلية. **نعدّل:** نضيف Ev + دليل/إيصال موقّعين + صندوق آثار + مخزن log افتراضي + نواة Rust خفيفة |
| **Playwright** | locators دلالية (`getByRole/...`), strict mode, auto-wait actionability, tracing, web-first assertions | **نأخذ:** المحددات الدلالية + strict + انتظار الحالة بلا sleep + لقطات/تتبع للأدلة. **نرفض:** الاعتماد على Chromium bundle ضخم في النواة |
| **Stagehand** | cache على مستوى الإجراء بمفتاح مستقل عن الموديل + `act/extract/observe` | **نأخذ:** مفتاح كاش JCS بلا اسم موديل + `observe` للأدلة. **نعدّل:** كاش لا يخدم الكتابة إلا بطلب/سياسة |
| **Cloudflare Code Mode** | أداة `codemode` واحدة + `search/describe` عند الطلب + V8 isolates | **نأخذ:** سطح أداة واحدة وإفصاح تدريجي. **نبدّل:** Ev VM بدل V8 (خفّة + تحقق ساكن) |
| **Anthropic programmatic tool calling** | الموديل يكتب كودًا ينسّق نداءات ويعيد النتيجة النهائية | **نأخذ:** النتيجة النهائية فقط تعود للسياق. **نقيّد:** بلا سلطة ambient، كل نداء عبر قدرة معلنة |
| **Rattle / AnTT** | عقود `requires/ensures`، التزامات إثبات، TCB صريح، Agent Skills، «اكسر العقد عمدًا» | **نأخذ:** الروح والمنهجية والالتزامات الخفيفة/الشهادات. **نرفض:** الأنواع الاعتمادية/المساعد الشكلي/ثقة المترجم غير المتحقق |
| **BAML / LMQL** | «نوع الإرجاع = مخطط»، مخرجات موديل مقيدة/متحققة، لغة لوظائف LLM | **نأخذ:** `model.ask(schema=...)` + تحقق صارم + `assist` أثر معلن. **نرفض:** الاعتماد على مفسّر/VM إضافي للغة أخرى |
| **Modeloptic DSL (رؤية)** | كل عملية عبر DSL = سجل تغييرات مُهيكل + إخراج الحتميات من الموديل | **نأخذ:** `do` يولد خطة Ev، وكل أثر عبر broker يُسجَّل في الإيصال/الأدلة |
| **Proof-Carrying Agents / Proofwright** | قرارات/مخرجات تحمل دليلها | **نأخذ:** `evidence_refs` + التزامات + إيصال موقّع. **نقيّد:** دليل عملي (استدلال/إعادة تشغيل) لا برهان شكلي |
| **SQLite** | WAL، معاملات، قفل كاتب واحد، `synchronous=FULL` | **نأخذ:** وضع `sqlite` الاختياري + نمط القفل/المعاملة. **نضيف:** افتراضي JSONL+CAS أخفّ بلا مكتبة C |
| **Stripe API (نمط)** | `Idempotency-Key`, تأخير/إعادة محاولة آمنة، مفاتيح API | **نأخذ:** المفتاح للكتابة + عدم إعادة إرسال غير الآمن. **نقيّد:** لا إعادة تلقائية للكتابة بلا مفتاح |
| **Starlark / Wasm sandboxing** | عزل بالبناء، بلا FS/شبكة افتراضيًا | **نأخذ:** مبدأ «لا قدرة بلا منح»؛ WASI اختياري معزول عبر `wasmi` فقط للإضافات |

## 12. مصفوفة «معيار → مكان التنفيذ → اختبار»

| المجال | مكان التنفيذ الرئيسي | الاختبار/البوابة |
|---|---|---|
| JCS/التوقيع/hash | `ev-ir`, `ev-runtime`, `canonical` | test vectors RFC 8785 + توقيع/تحقق + عبث |
| اللغة/العقود | `ev-syntax`, `ev-check` | conformance fixtures + property + break-contract + fuzz |
| VM/موارد | `ev-vm` | fuel/ذاكرة/مهلة + حتمية + Miri |
| الآثار/المنح | `ev-runtime` broker + grants | 12 اختبار كسر عقد + سيناريوهات 18 |
| HTTP/الشبكة | `ev-bridge-http` | fixture محلي: redirect/ETag/429/circuit/SSRF/حدود |
| المتصفح | `ev-bridge-cdp/extension/bidi` | fixture ويب محلي: locator/actionability/اعتراض/اقتران/تسليم |
| الأدلة/STH | `ev-runtime` log/CAS | تحقق سلسلة/إدراج/اتساق + عبث + تصدير/استيراد |
| MCP | `evifact-mcp` | عقد 2025-11-25 و2026-07-28 + stateless + حدود توكن |
| الإمداد/الإصدار | CI + `cargo-deny` + SBOM/provenance | بناء قابل للتكرار + فحص تراخيص/RustSec + توقيع |
| السياق/الذكاء | `evifact-cli`/context | بوابات توكن + إفصاح تدريجي + حقن برومبت |
