# 11 — الاختبار والجودة والعمليات والتوافق

## 1. استراتيجية الاختبار

### هرم الاختبار
| الطبقة | النطاق | أدوات | أمثلة إلزامية |
|---|---|---|---|
| **وحدة** | النطاق النقي، canonicalization، Ids، schema، policy | `node:test` + `assert` | JCS vectors، EvidenceID mismatch، منع أثر غير معلن، مولّد بطاقة |
| **خصائص/Fuzz** | سلاسل hash، JSON، انتخابات المحددات، تحليل URL | property tests + مُولّدات | تعديل سجل يُكتشف دائمًا؛ أسماء/مسارات خبيثة |
| **عقد** | Adapters، MCP tools، REST، Extension protocol | schemas + mock peers | كل جسر يعلن القدرات/الحدود؛ رسائل WS مرفوضة عند نقص التوكن |
| **تكامل** | HTTP fixture، SQLite، daemon، CLI | خادم fixture محلي | learn→compile→verify→seal→call عبر CLI/API/MCP |
| **E2E** | متصفح حقيقي (Chromium headless/Chrome) + الإضافة | Playwright/CDP + fixture pages | قراءة جدول/نموذج/شبكة/اعتراض كتابة/حوار/رفع/تنزيل |
| **أمن** | رفض الأثر غير المعلن، حقن برومبت، سر، اقتران، إعادة تشغيل replay | سيناريوهات اختراق | 0 نجاح في كل محاولات التجاوز |
| **أداء** | overhead، ذاكرة، إقلاع | microbenchmarks | مطابقة ميزانيات `03` |
| **توافق** | إصدارات Node/OS/متصفح/عملاء MCP | مصفوفة CI | إصدارات مدعومة فقط؛ رفض أعلى صريحة |

### قواعد
- **بلا شبكة خارجية:** كل الاختبارات على localhost؛ مزوّد الموديل mock أو معطل؛ اختبارات اختيارية فقط بمتغير بيئة.
- **لا سكون ثابت في الاختبارات:** انتظار حالة/شرط؛ المهلات سقوف.
- **حتمية:** بذور عشوائية ثابتة حيث يلزم؛ اختبارات زمنية بمحاكاة (fake timers) حيث أمكن.
- **الأمن يختبر سلوك الرفض** لا سلوك النجاح فقط.
- **تغطية الحدود:** أخطاء `next` تُختبر؛ كل `code` في التعداد له اختبار.

### مصفوفة CI
- OS: `windows-latest`, `ubuntu-latest`, `macos-latest`.
- Node: 22.x، 24.x (حسب دعم الميزات؛ `node:sqlite` متاح في 22+).
- خطوات: install (lockfile) → lint/typecheck → unit/property → contract/integration → build → اختبارات windows-path/unicode → security checks (`npm audit --omit=dev --audit-level=high`) → SBOM/حزمة.
- **اختبارات المتصفح:** Linux: Chromium headless مثبت؛ macOS/Windows: Chrome إن توفر؛ غير الحاسمة للـPRs الخارجية إن لم تتوفر البيئة مع بديل محاكاة؛ nightly لاختبارات Chrome الحقيقية/الإضافة.
- **دورات نايتلي:** benchmark التوكنات/الزمن، فحص الاعتماديات، اختبارات E2E موسّعة، اختبار ترحيل قاعدة بيانات من الإصدار السابق.

## 2. بيئة الاختبار المحلية (Fixtures)

- `fixture/http`: API محلي مع GET/POST/PUT/DELETE، مصادقة جلسة، تحويلات، تدفق صفحات، معدل، أخطاء.
- `fixture/web`: صفحات: جدول/list، نموذج، iframe، حوارات (`alert/confirm/prompt`)، رفع/تنزيل، عنصر متأخر الظهور، DOM مزدوج المحددات (لاكتشاف الغموض)، صفحة كتابة تُعترض، صفحة إضافة تجريبية `chrome-extension://` بسيطة.
- `fixture/cli`: أوامر وهمية stdout/stderr/exit codes/interactive.
- `fixture/mcp`: خادم MCP تجريبي لاختبار الجسور.
- **لا استدعاء خدمات حقيقية** في الاختبارات؛ أي اختبار حي اختياري/موسوم.

## 3. إدارة الإصدارات والعقود

- Semver لكل حزمة؛ changesets/تسجيل تغييرات؛ الوسوم (`vX.Y.Z`).
- إصدارات الصيغ (`evidence/ir/manifest/receipt/card`) مستقلة داخل الحزمة؛ رفض الأعلى؛ دعم `N-1` على الأقل أو سياسة إهمال معلنة.
- **سياسة التوافق الخلفي:** لا كسر في MCP/HTTP/CLI قبل major + 6 أشهر إشعار؛ إضافة حقول اختيارية آمنة فقط؛ الصيغ الأمنية `additionalProperties: false` تُغيّر بإصدار جديد.
- **ترحيلات SQLite:** ملفات مرقمة + اختبار ترقية + نسخة احتياطية قبل الترحيل + `schema_migrations`.
- قنوات: `latest`, `next` (تجريبي)؛ تثبيت الإصدار في المؤسسات عبر lockfile/package manager.

## 4. الجودة والأمان في خط النشر

- مراجعات إلزامية لمسارات: canonical/evidence/seal/runtime/daemon-auth/extension messaging/registry audit.
- فحص تلقائي: مخططات (schema validation)، فحص أسرار في المستودع، CodeQL/SAST (إن توفر)، `npm audit`، توقيع/نشر provenance، SBOM.
- **سياسة التبعيات:** عدد أدنى، مثبتة بإصدارات دقيقة/قفل، مراقبة تحديثات، لا استثناءات أمنية دون توثيق.
- **إصدار قابل للتكرار** حيث أمكن؛ أرشفة artifacts؛ checksums منشورة.
- **بوابة أمنية** قبل كل إصدار (قائمة `07`).

## 5. العمليات (Operations)

### التثبيت والتشخيص
- تثبيت `npm i -g evifact` أو ثنائي (لاحقًا عبر pkg/SEA)؛ `evifact doctor --verbose` يعطي تقريرًا قابلًا للمشاركة مُنقّى.
- **الإضافة:** من متجر Chrome (مستقر/مستهدف) أو تحميل غير محزوم للمطورين/سياسة مؤسسية؛ صفحة إعدادات تشرح الصلاحيات.
- **التحديث:** فحص إصدار محلي؛ لا تحديث ذاتي صامت للـdaemon (إشعار + أمر ترقية)؛ الإضافة تُحدَّث عبر المتصفح.

### المراقبة والتشخيص المحلي
- سجلات JSON دوّارة (`logs/`) مُنقّاة (لا أسرار/أجسام) بمستويات؛ `run_id`/`request_id` للتتبع.
- مقاييس محلية: زمن، نجاح، كاش، أخطاء؛ تُعرض في `status`/UI؛ لا تُرسل خارجيًا.
- **Otel اختياري** للتصدير إلى مجمع مؤسسي بموافقة.
- أوامر تشخيص: `evifact doctor`, `bridge status`, `evidence verify-ledger`, `status --json`.

### النسخ الاحتياطي والاسترداد
- نسخ احتياطي: `evifact backup --out file` (db + مفاتيح اختيارية مشفرة بحذر + packs)؛ استرداد موثق.
- اختبار استرداد دوري؛ فقدان المفتاح الخاص لا يمنع التحقق (المفتاح العام)، يمنع التوقيع الجديد.
- الاحتفاظ/التدوير: إعدادات حد للقرص/الأيام؛ السجلات/الأدلة الكبيرة قابلة للتنظيف مع الحفاظ على السلسلة (checkpoint).

### SLOs داخلية (للمنتج المحلي/المؤسسي)
| المؤشر | الهدف |
|---|---|
| توفر الـdaemon (أثناء الجلسة) | 99.9% (إعادة تشغيل تلقائية عند الفشل) |
| زمن استجابة `call` (overhead محلي p95) | ≤ 50ms |
| زمن بدء cold start | ≤ 2s (الـdaemon ≤ 500ms) |
| فقدان إيصال بعد تشغيل مكتمل | 0 |
| كشف تعديل سجل/قدرة | 100% |
| نجاح upgrading migration | 100% على الإصدارات المدعومة |

### دعم المستخدمين (إن وُجد)
- قوالب مشكلات مع `evifact doctor --json` (منقّى) وإصدارات؛ `SECURITY.md` لقناة الإبلاغ الأمني؛ سجل تغييرات؛ مناقشات/أسئلة.

## 6. مصفوفة التوافق المستهدفة (1.0)

| العنصر | مدعوم في 1.0 | ملاحظات |
|---|---|---|
| **Windows** | Windows 10/11 x64 (arm64 تجريبي) | مسارات/صلاحيات/أنابيب؛ اختبار مسارات مسافات/Unicode |
| **macOS** | 13+ (Intel/Apple Silicon) | Keychain/صلاحيات |
| **Linux** | Ubuntu 22.04+/Debian 12+/Fedora حديث | XDG؛ headless CI |
| **Node.js** | 22 LTS، 24 LTS | ESM فقط؛ `engine` صريح |
| **Chrome/Chromium** | 144+ (CDP attach الرسمي) وMV3 حديث | نعلن أي إصدار مدعوم |
| **Edge/Brave/Vivaldi/Arc** | اختبار إضافي عبر الإضافة/CDP | حالة كل متصفح في `doctor`/docs |
| **Firefox** | BiDi (0.9+) | قدرات محدودة معلنة |
| **Safari** | WebDriver (تجريبي/بعد 1.0) | قدرات أقل؛ لا CDP |
| **العملاء (MCP)** | Hermes، OpenCode، Claude Code، Codex، Cursor، أي MCP | عقود MCP + REST + SDK |
| **Python** | 3.10+ (SDK) | لاحق/متوازٍ |
| **SQLite** | 3.45+ (عبر Node) | WAL |
| **المتصفحات السحابية** | لاحقًا عبر adapter | لا تغيير معماري |

## 7. تشغيل المؤسسات

- **نشر داخلي:** `evifact daemon` على جهاز المطور (افتراضي) أو خادم داخلي للمشاركة؛ مصادقة/token، صلاحيات ملفات، سجل تدقيق، سياسة موزعة (`policy.yaml` + توقيع).
- **الموافقات:** في البيئات غير التفاعلية، الكتابة تتطلب منحًا مسبقًا مصرحًا به بحدود أو رفض افتراضي؛ لا تجاوز صامت.
- **خصوصية:** إعداد `no_external` يمنع أي اتصال خارجي (بما فيه الموديل/الريجستري)؛ وضع `air-gapped` يعتمد على imports محلية.
- **الترخيص والامتثال:** Apache-2.0؛ تصدير SBOM/إشعارات؛ بيانات التدقيق قابلة للتصدير بتنسيق موثق (JSONL/Parquet لاحقًا).

## 8. كتالوج أكواد الأخطاء (مرجعي)

| الفئة | أكواد |
|---|---|
| الاستخدام | `bad_request`, `invalid_input`, `unsupported_format_version`, `not_found`, `conflict`, `version_mismatch` |
| الجسر/المتصفح | `bridge_unavailable`, `bridge_disconnected`, `needs_consent`, `permission_denied`, `debugger_busy`, `tab_closed`, `ambiguous_target`, `timeout`, `download_blocked`, `dialog_blocked` |
| السياسة | `policy_blocked`, `write_requires_consent`, `effect_not_declared`, `limit_exceeded`, `rate_limited` |
| التحقق/السلامة | `verification_failed`, `threshold_not_met`, `secret_detected`, `integrity_error`, `signature_invalid`, `evidence_id_mismatch`, `ledger_broken` |
| التشغيل | `capability_stale`, `precondition_failed`, `postcondition_failed`, `handoff_required`, `user_cancelled`, `resource_exhausted`, `internal_error` |

كل خطأ: `{ ok:false, code, message, next, details? }`؛ `next` جملة عملية واحدة قابلة للتنفيذ.

## 9. دليل الترحيل والتغييرات

- أي تغيير في صيغة مادة (evidence/ir/manifest/receipt/card/grant) يرفع رقم الإصدار + أداة ترحيل/محوّل؛ لا تغيير حقول بصمت.
- `evifact upgrade --check` يعرض التغييرات؛ migrations تُشغَّل مرة واحدة في معاملة مع نسخة احتياطية.
- عند إزالة ميزة: إشعار مسبق 6 أشهر + تحذير وقت التشغيل + توثيق البديل.
- **توافق الوكيل:** إضافة أدوات جديدة لا تكسر القديم؛ سطح MCP مستقر؛ إن أُضيفت أداة تُخفى إلا بطلب/بروفايل حتى لا تتضخم بطاقة السياق.
