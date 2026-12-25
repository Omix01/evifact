# Evifact — خطة المشروع الكاملة

[English](README.md)

> **Evifact** (Evidence + Artifact) — «حوِّل أي تفاعل إلى قدرةٍ مُثبَتة».
> مشروع مستقل محلي أولًا (**local-first**) لتجميع سلوك التطبيقات والجسور إلى **قدرات (Capabilities) موثوقة، موقّعة، قابلة للتحقق، وقابلة للتنفيذ بلا LLM**، مع سجل أدلة غير قابل للتغيير، وفرض صلاحيات فعلي، وطبقة سياق رخيصة جدًا للوكلاء.

يحتوي هذا المستودع **الخطة الكاملة** (الرؤية، البحث، المواصفات، المعمارية، الأمن، الواجهات، خارطة الطريق، المخططات، القرارات، المراجع) قبل كتابة أي كود. الهدف أن تُبنى الأداة بحيث تعتمد عليها مشاريع إنتاجية حقيقية عالية القيمة دون مفاجآت.

## خريطة الوثائق

| # | الملف | ماذا يغطي |
|---|---|---|
| 00 | [docs/00-executive-summary.md](docs/00-executive-summary.md) | الملخص التنفيذي، الرؤية، التموضع، المقاييس، المبادئ غير القابلة للتفاوض |
| 01 | [docs/01-prior-art-and-references.md](docs/01-prior-art-and-references.md) | تحليل معمّق لكل المشاريع المرجعية (الثلاثة + مشاريع إضافية) وما نأخذه/نرفضه، والمراجع الكاملة |
| 02 | [docs/02-product-spec.md](docs/02-product-spec.md) | مواصفة المنتج: المستخدمون، قصص الاستخدام، الوظائف، دورة الحياة، الأمثلة، حالات الفشل |
| 03 | [docs/03-architecture.md](docs/03-architecture.md) | المعمارية الكاملة: المكوّنات، تدفق البيانات، العمليات، التخزين، الحزم، التقنيات، النشر |
| 04 | [docs/04-browser-fabric.md](docs/04-browser-fabric.md) | **Browser Fabric**: الوصول إلى المتصفح والإضافات، جسر الإضافة الأولى، CDP/BiDi/MCP/WebMCP، المصفوفة والأمان ودروس `browse-extension-bridge` |
| 05 | [docs/05-capability-and-evidence-spec.md](docs/05-capability-and-evidence-spec.md) | مواصفة سجل الأدلة، معرّفات الأدلة، IR القدرة، المانيفست، الإيصال، التوقيع، إدارة الإصدارات |
| 06 | [docs/06-context-and-ai-engine.md](docs/06-context-and-ai-engine.md) | محرك السياق والذكاء: مستويات الموديلات، Code Mode، الإفصاح التدريجي، الكاش، الدقة، التقطير، التقييم |
| 07 | [docs/07-security-and-trust.md](docs/07-security-and-trust.md) | نموذج التهديد، الصلاحيات، بيئة العزل، الأسرار، حقن الموجّهات، سلامة سلسلة التوريد، الخصوصية |
| 08 | [docs/08-interfaces-and-integrations.md](docs/08-interfaces-and-integrations.md) | CLI، MCP، Daemon HTTP/WS، SDKs، تكامل Hermes/OpenCode/Claude Code/Codex، UI منفصل |
| 09 | [docs/09-registry-and-ecosystem.md](docs/09-registry-and-ecosystem.md) | السجلّ، النشر والفحص وإعادة التشغيل النظيف، الحزم، التوافق، الشراكات |
| 10 | [docs/10-roadmap-and-execution.md](docs/10-roadmap-and-execution.md) | خارطة الطريق المرحلية، المهام، معايير الخروج، الفريق، المخاطر، خطة البداية |
| 11 | [docs/11-testing-ops-and-compatibility.md](docs/11-testing-ops-and-compatibility.md) | الاختبار، الجودة، CI/CD، التوافق، العمليات، SLOs، الترحيل، الإصدارات |
| 12 | [docs/12-decisions-and-glossary.md](docs/12-decisions-and-glossary.md) | سجل القرارات (ADRs)، المسرد، أسماء بديلة، الأسئلة المفتوحة |
| 13 | [docs/13-research-addendum-2026.md](docs/13-research-addendum-2026.md) | ملحق البحث (ديسمبر 2026): Rattle، Code Mode، BAML/LMQL، لغات القدرات، خفّة المحركات، MCP 2026، ADR-0015…0022 |
| 14 | [docs/14-evifact-language.md](docs/14-evifact-language.md) | **لغة Ev**: الأنواع، الآثار والقدرات، العقود والالتزامات، الكلية، النحو، المكتبة القياسية، البايت‌كود، الإرشاد للذكاء |
| 15 | [docs/15-commands-and-flexibility.md](docs/15-commands-and-flexibility.md) | سطح الأوامر المرن: القواعد، الأعلام، الأنابيب، `do`، الأسماء المستعارة، الـshebang، التركيب، الأمان |
| 16 | [docs/16-runtime-and-verification.md](docs/16-runtime-and-verification.md) | التشغيل الخفيف (Rust + VM)، ميزانيات الموارد، التحقق متعدد الطبقات، TCB، الحتمية، ميزانيات الذكاء |
| 17 | [docs/17-standards-and-techniques.md](docs/17-standards-and-techniques.md) | **سجل المعايير العالمية والتقنيات**: الترميز القانوني، التشفير، الأدلة/Merkle، HTTP/TLS، MCP، لغة Ev/التحقق، المتصفح، سلسلة التوريد، الأمان، الجودة، وتقنيات المشاريع الحقيقية |
| 18 | [docs/18-conditions-and-integration.md](docs/18-conditions-and-integration.md) | **التكامل الذكي وكيف تعمل الشروط معًا**: القرار الموحّد `decide()`، طبقات C1–C4، جداول حسم الكتابة/القراءة/العقود/الموارد، دورة حياة الطلب، تدفقات متكاملة، الثوابت الأمنية |
| 19 | [docs/19-parameters-and-thresholds.md](docs/19-parameters-and-thresholds.md) | **القيم الافتراضية والحدود**: قاعدة التركيب `min()`، حدود VM واللغة، HTTP/الشبكة، المتصفح/الجسور، السلطة والموافقات، التحقق/الختم/النشر، السياق/الذكاء، التخزين/التشفير، الـdaemon |
| 20 | [docs/20-comparative-study-gaps-and-fixes.md](docs/20-comparative-study-gaps-and-fixes.md) | **الدراسة المقارنة**: جدول مع الأنظمة الحقيقية، سجل فجوات G01–G20، حلول الفجوات الحرجة، الأسئلة المفتوحة والقرارات المقترحة، خطة السد ومعايير القبول |
| 21 | [docs/21-real-projects-techniques.md](docs/21-real-projects-techniques.md) | **تقنيات المشاريع الحقيقية**: 21 تقنية حرجة (CaMeL، MCP security، TUF، OCI/ORAS، Temporal، Stripe idempotency، Landlock/AppContainer/Seatbelt، Kani/Miri، pass^k…) مع التطبيق ومعايير القبول وما لا يُنسخ |
| 22 | [docs/22-real-world-adoption-and-value.md](docs/22-real-world-adoption-and-value.md) | **الاستخدام في المشاريع الحقيقية**: القيمة والأسواق والعوائق R01–R22، خطة إثبات بفرضيات وبوابات قرار، نموذج قيمة مالي، الشريحة الأولى والتوسع |
| 23 | [docs/23-reliability-and-integration-standards.md](docs/23-reliability-and-integration-standards.md) | **الموثوقية والتكامل الشامل**: SLO/ميزانية خطأ/حرق، تصنيف فشل وإعادة محاولة ومصالحة، محوّلات معيارية (OpenAPI 3.1/3.2، Arazzo 1.1، AsyncAPI 3.1، CloudEvents 1.0.2، Standard Webhooks، RFC 9457/9745/8594، gRPC، JSON-RPC 2.0، MCP، A2A 1.0، SCIM 2.0) ومصفوفة استخدامات كاملة |
| 24 | [docs/24-llm-native-universal-layer.md](docs/24-llm-native-universal-layer.md) | **الطبقة العالمية القريبة من الـLLM**: عقد LLM-Native (بطاقات ≤60 توكن، أخطاء ≤150 مع fix، صفر LLM في التشغيل)، أي LM في أي مجال، هندسة «بلا أخطاء»، سجل التعارضات المحسومة C-01…C-08 وتوحيد معايير الجودة بلا تعارض |
| 25 | [docs/25-value-stress-test-and-critical-questions.md](docs/25-value-stress-test-and-critical-questions.md) | **اختبار تحمّل القيمة**: النقاط الضعيفة W01–W22، الأسئلة المكثفة Q01–Q40 وإجابات أفضل المشاريع، خريطة أين تنكسر القيمة، معادلة ROI وقواعد التوقف |
| 26 | [docs/26-real-integration-mechanics.md](docs/26-real-integration-mechanics.md) | **التكامل الفعلي**: مستويات الدعم L0–L5، دورة إدخال المشروع الحقيقي، الآلية على السلك لكل عائلة (OpenAPI/Arazzo، Webhooks/CloudEvents/AsyncAPI، MCP/A2A بدورَي خادم وعميل، gRPC، SCIM، OAuth، Browser Fabric، workflow/CI، CLI/fs)، اختبارات المطابقة، وما لا يُدَّعى |
| 27 | [docs/27-overlooked-dimensions-and-emerging-tech.md](docs/27-overlooked-dimensions-and-emerging-tech.md) | **الأبعاد المغفولة والتقنيات الناشئة**: GAP-01…GAP-14 (OWASP ASI 2026، PQC/NIST IR 8547، SCITT، SLSA 1.1/CycloneDX 1.7، DPoP/SPIFFE، RATS/EAT، CRA/AI Act، الخصوصية، UX، OTel، Wasm، C2PA)، ما يُطبَّق الآن/لاحقًا/يُرفض، ومخاطر الإضافات |
| 28 | [docs/28-github-repo-blueprint-and-launch.md](docs/28-github-repo-blueprint-and-launch.md) | **مخطط مستودع GitHub والإطلاق**: الاسم/الوصف/Topics/Social Preview، التراخيص (Apache-2.0 + CC-BY-4.0 + DCO)، شجرة المستودع، ملفات المجتمع والحكم والأمان، README إنجليزي/عربي جاهز، الـHook وتسلسل الإطلاق، إعدادات الحماية/CI، ودروس المشاريع الناجحة |
| 29 | [docs/29-repo-config-bots-and-templates.md](docs/29-repo-config-bots-and-templates.md) | **تهيئة المستودع والبوتات والقوالب**: إعدادات General/Rulesets/Actions/Security، بوتات مسؤولة بصلاحيات وزر إيقاف (DCO، PR title، labeler، Scorecard، release-please…)، قوالب PR/Issues، Labels/Milestones/Projects/Discussions، التفعيل التدريجي والقياس، وحزمة جاهزة في `templates/github/` |
| 30 | [docs/30-standards-verification-and-free-bots.md](docs/30-standards-verification-and-free-bots.md) | **المعايير والتحقق والبوتات المجانية**: مصفوفة معايير وفحوص لكل نوع مساهمة (Conventional Commits، DCO، Issue Forms، PR template، Labels، أمان workflows)، سجل بوتات/خدمات مجانية موثّق (GitHub الأصلي + Actions عديمة الحالة + خيارات مجتمعية بحذر)، مراجع ظاهرة في القوالب، وGAP-30-01…GAP-30-15 |
| 31 | [docs/31-free-plan-hardening-pages-and-must-haves.md](docs/31-free-plan-hardening-pages-and-must-haves.md) | **تقوية الخطة المجانية وGitHub Pages**: نقاط الضعف W31-01…W31-20، سياسة البقاء على GitHub Free، موقع وثائق تلقائي من `docs/` (RTL + بحث + `llms.txt`) ونشره مجانًا، ملفات المجتمع الناقصة، CI gate للكود، وسجل أهم ما يجب أن يوجد وما زال غائبًا |
| — | [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) | الشجرة المستهدفة للمستودع (monorepo + crates Rust) ومسؤولية كل حزمة |
| — | [specs/](specs/) | مخططات JSON Schema (الدليل، القدرة، المانيفست، الإيصال، البطاقة، منح الجسر، برنامج Ev) + `evifact-lang.ebnf` |
| — | [templates/](templates/) | قوالب قدرة (IR) / منح جسر / ADR / برنامج Ev نموذجي |

## المبادئ العشرة الحاكمة

1. **الحتمي أولًا**: التجميع مرة واحدة، والتنفيذ المتكرر بلا LLM. الموديل يُستخدم عند التجميع/الغموض فقط.
2. **لا ادعاء بلا دليل**: كل حقل وشرط استنتاج يحمل `evidence_id` قابلًا للتحقق؛ ويُذكر صراحةً «ما لم يُثبَت».
3. **الضمانات المقيسة فقط**: لا وعود؛ أرقام نجاح/زمن/حتمية مقيسة ومختومة في المانيفست.
4. **مخرجات الموديل بيانات لا سلطة**: القدرة تعلن تأثيراتها، وبيئة العزل تفرضها؛ المنتج لا يمنح نفسه صلاحية.
5. **الكتابة fail-closed**: القراءة افتراضية؛ الكتابة تحتاج `allowWrites` + تأكيد/تجربة جافة + إيصال.
6. **واجهات عامة فقط**: لا استيلاء على native hosts لإضافات مغلقة ولا بروتوكولات خاصة؛ المتصفح والملحقات عبر واجهات موثقة أو إضافتنا المرافقة بموافقة المستخدم.
7. **الأسرار مراجع لا قيم**: `session:`/`cookie:`/`keychain:` فقط، مع فحص تسرّب قبل أي نشر.
8. **محلي أولًا وقابل للتشغيل الذاتي**: بلا حساب أو تليمتري افتراضيًا؛ السحابة/السجلّ اختياريان.
9. **طبقة واحدة لكل شيء**: المحرك (Engine) هو مصدر الحقيقة؛ CLI/MCP/UI/أي وكيل (Hermes, OpenCode, Codex, Claude Code) يتحدثون إليه بعقود مستقرة.
10. **توافق واستمرارية**: إصدارات صريحة لكل الصيغ، semver، ترحيلات، ومخططات مفتوحة قابلة للتصدير (OpenAPI/MCP/WebMCP).

## تحديث ديسمبر 2026: لغة Ev ونواة خفيفة

- **لغة Ev** (`.ev`) هي الواجهة الأساسية للذكاء: لغة قدرات صغيرة، **كلية البناء**، **مصنّفة الآثار**، **قائمة على القدرات**، **بعقود والتزامات**، ومألوفة للـLLM. تُصرَّف إلى AST قانوني ثم IR/بايت‌كود يعمل بلا LLM وبلا Node.
- **نواة Rust بثنائي واحد** (`evifact`) + VM خاص بلا GC/JIT؛ Node/TS يبقيان لـSDK وStudio والسجلّ فقط. الميزانيات (حجم/ذاكرة/بدء/توكنات) أهداف تُقاس في CI (`16`).
- **تحقق عملي متعدد الطبقات** مستوحى من روح Rattle (عقود → التزامات `proved/runtime/replay_tested/open`، قاعدة ثقة صريحة، «اختبار العقد بالكسر») **بلا** dependent types ولا مساعد إثبات ولا ادعاء «formally verified».
- **سطح أوامر موحّد**: CLI/`do`/الأسماء المستعارة/الأنابيب/`evifact_run`/REST/SDK كلها تنتهي إلى نفس المحرك والمنح؛ لا باب يتجاوز السياسة أو الفاحص.
- التفاصيل في `13` (البحث والأدلة)، `14` (اللغة)، `15` (الأوامر)، `16` (التشغيل والتحقق)، `17` (المعايير)، `18` (تركيب الشروط)، `19` (الافتراضيات)، `20` (المقارنة والفجوات)، `21` (تقنيات المشاريع الحقيقية)، `22` (الاستخدام في المشاريع الحقيقية وإثبات الجدوى)، `23` (الموثوقية والتكامل الشامل والمعايير)، `24` (الطبقة العالمية القريبة من الـLLM وتوحيد المعايير)، `25` (اختبار تحمّل القيمة والنقاط الضعيفة والأسئلة المكثفة)، `26` (التكامل الفعلي وآلياته على السلك)، `27` (الأبعاد المغفولة والتقنيات الناشئة وما يُضاف/يؤجَّل/يُرفض)، `28` (مخطط مستودع GitHub والتراخيص والـREADME والـHook والإطلاق)، `29` (تهيئة المستودع والبوتات والقوالب والإعدادات والحزمة الجاهزة في `templates/github/`)، `30` (المعايير والتحقق والبوتات المجانية والمراجع في القوالب وسجل الفجوات GAP-30)، `31` (تقوية الخطة المجانية ونقاط الضعف W31 وسياسة GitHub Free وGitHub Pages والتوليد التلقائي وملفات المجتمع المفقودة وأولويات ما يجب أن يوجد)، والقرارات `ADR-0015…ADR-0050` في `12`.
- **المعايير والتركيب**: `17` يسجّل المعايير والتقنيات وطريقة تنفيذها؛ `18` يوضح كيف تتركّب كل الشروط في قرار واحد `decide()`؛ `19` يجمع القيم الافتراضية والحدود القابلة للضبط.
- **المقارنة والفجوات**: `20` يقارن Evifact بأنظمة قائمة، يكشف الفجوات ويغلقها بقرارات قابلة للاختبار (Wilson LB95 الصادق: 20 smoke، 73/73 لـ≥95%؛ 381/381 لـ≥99%) ويجيب عن الأسئلة المفتوحة.
- **تقنيات المشاريع الحقيقية**: `21` يستخرج من مشاريع ومعايير حقيقية (CaMeL، MCP security، Cedar، Biscuit، TUF، OCI/ORAS، Temporal، Stripe، FoundationDB، Kani/Miri، Landlock/AppContainer/Seatbelt) 21 تقنية إلزامية مع تطبيقها الأفضل واختبار قبول وما لا يُنسخ (`ADR-0031…0036`).
- **الاستخدام في المشاريع الحقيقية**: `22` يحدد القيمة والعوائق الحقيقية R01–R22، خطة إثبات بفرضيات قابلة للتكذيب وبوابات قرار، نموذج قيمة مالي بافتراضات معلنة، والشريحة الأولى والتوسع (`ADR-0037/0038`، قالب `templates/pilot-scorecard.template.md`).
- **الموثوقية والتكامل الشامل**: `23` يحدد عقد الموثوقية (SLO/ميزانية خطأ/حرق وفق Google SRE، تصنيف فشل موحّد، مصفوفة إعادة محاولة، قاطع دائرة، idempotency/مصالحة، صحة/جاهزية، RPO=0) ومحوّلات معيارية لكل الأنظمة الحية: OpenAPI 3.1/3.2 وArazzo 1.1، AsyncAPI 3.1، CloudEvents 1.0.2، Standard Webhooks، RFC 9110/9457/9745/8594/6902/7396، JSON-RPC 2.0، gRPC Health v1، MCP (2025-11-25 و2026-07-28)، A2A 1.0.x، OAuth 2.1/RFC 9700/9728/8414/8707، SCIM 2.0؛ مع فصل «بلا تخمين» بين المعايير المستقرة والمسودات (`ADR-0039…0041`).
- **الطبقة العالمية القريبة من الـLLM**: `24` يحدد عقد «النموذج يقترح وEvifact ينفّذ ويثبت» (بطاقات ≤60 توكن، سياق تدريجي، أخطاء ≤150 مع `fix`، حلقة إصلاح ≤2، صفر LLM في التشغيل الحتمي)، ومصفوفة أي LM في أي مجال، وطبقات هندسة «بلا أخطاء»، وسجل التعارضات المحسومة `C-01…C-08` وتوحيد معايير الجودة العالمية بلا تعارض (`ADR-0042/0043`).
- **اختبار تحمّل القيمة**: `25` يكشف النقاط الضعيفة W01–W22 والأسئلة المكثفة Q01–Q40 وإجابات أفضل المشاريع (Stripe، Google SRE، Temporal، FoundationDB/TigerBeetle، TUF/Sigstore، CaMeL، Playwright/Chrome، Agent Skills/MCP/A2A)، ومعادلة ROI وخريطة أين تنكسر القيمة وقواعد التوقف (`ADR-0044`).
- **التكامل الفعلي**: `26` يشرح كيف يندمج Evifact فعليًا مع كل عائلة أنظمة: سلّم مستويات الدعم `described→…→pilot_proven` (لا «دعم» بلا L5)، دورة إدخال من 10 مراحل، الآلية على السلك لـHTTP/OpenAPI/Arazzo وWebhooks/CloudEvents/AsyncAPI وMCP/A2A (خادم وعميل) وgRPC وSCIM وOAuth وBrowser Fabric وworkflow/CI وCLI/fs، اختبارات fixtures المحلية G1–G13، وما لا يُدَّعى (`ADR-0045`).
- **الأبعاد المغفولة والتقنيات الناشئة**: `27` يضيف سجل GAP-01…GAP-14 ويربطه ببوابات: تهديدات OWASP Agentic 2026 (ASI01–ASI10)، مرونة التشفير وما بعد الكم (NIST IR 8547)، الشفافية الخارجية (SCITT/RFC 9943 وRFC 3161)، تحديث سلسلة التوريد (SLSA 1.1، CycloneDX 1.7، SPDX 3.0.1، OpenSSF Scorecard)، DPoP/SPIFFE، RATS/EAT وWebAuthn L3، CRA/AI Act، خصوصية الأدلة، UX الموافقة، نضج OTel، حدود Wasm، C2PA؛ يفصل ما يُطبَّق الآن/لاحقًا/يُرفض ومخاطر الإضافات (`ADR-0046`).
- **مخطط مستودع GitHub والإطلاق**: `28` يحدد الاسم `evifact` والوصف وTopics وSocial Preview (1280×640)، والتراخيص (Apache-2.0 للكود/المواصفات + CC-BY-4.0 للوثائق + TRADEMARK + DCO)، وشجرة اليوم 0 وملفات المجتمع والحكم والأمان والأتمتة، ونص README إنجليزي/عربي، والـHook وتسلسل الإطلاق (Design Preview ثم `v0.1.0` عند M0)، وإعدادات الحماية/CI، ودروس المشاريع الناجحة (`ADR-0047`).
- **تهيئة المستودع والبوتات والقوالب**: `29` يفصّل Settings (Squash فقط، Rulesets متدرجة لـ`main` و`v*`، Actions بأقل صلاحيات وتثبيت SHA، الأمان)، والبوتات بطبقات (DCO، PR title، labeler، Scorecard، welcome، Dependabot، ثم release-please/CodeQL/cargo-deny عند الكود؛ وتأجيل Stale/Renovate/Allstar؛ ورفض بوتات الضجيج والـLLM الافتراضي)، وخمسة Issue Forms وقالب PR ونظام Labels/Milestones/Projects/Discussions، والتفعيل التدريجي والقياس (`ADR-0048`، حزمة `templates/github/`).
- **المعايير والتحقق والبوتات المجانية**: `30` يقدّم مصفوفة المعايير/الفحوص للـPRs والـIssues والوثائق والـworkflows (Conventional Commits، DCO، Issue Forms، PR template، Labels، أمان Actions، Release/Code عند الكود)، وسجل البوتات/الخدمات المجانية للمستودعات العامة (GitHub الأصلي، Actions عديمة الحالة مثل typos/lychee/Scorecard، وخدمات مجتمعية اختيارية بحذر مثل pre-commit.ci وCodecov وRenovate؛ ورفض مراجعة LLM السحابية افتراضيًا)، والمراجع الظاهرة في القوالب، وGAP-30-01…GAP-30-15 وطريقة التحقق قبل الإطلاق (`ADR-0049`، مدقّقا `templates/github/scripts/`).
- **تقوية الخطة المجانية وGitHub Pages**: `31` يكشف نقاط الضعف W31-01…W31-20 ويعالجها: موقع وثائق مجاني على GitHub Pages يُولَّد تلقائيًا من `README.md` + `docs/*.md` عبر `scripts/build-pages.mjs` (صفر اعتماديات، RTL، بحث محلي، `llms.txt`) ونشره بـ`workflows/pages.yml` بأقل صلاحيات؛ تحديث إجراءات GitHub الرسمية؛ إضافة `CONTRIBUTING.md` و`SECURITY.md` و`CODE_OF_CONDUCT.md` و`TRADEMARK.md` و`.gitignore`؛ `workflows/ci.yml` يتخطى بأمان قبل الكود؛ سياسة البقاء على GitHub Free؛ وقائمة أولويات ما يجب أن يوجد وما زال غائبًا (`ADR-0050`).

## الحالة
- المرحلة: **تخطيط وتصميم مكتمل** — لا كود بعد.
- التحديث الأخير: **لغة Ev + نواة Rust خفيفة + تحقق متعدد الطبقات + معايير/تركيب شروط/افتراضيات + دراسة مقارنة وسد فجوات + تقنيات المشاريع الحقيقية + الاستخدام في المشاريع الحقيقية + الموثوقية والتكامل الشامل + الطبقة العالمية القريبة من الـLLM وتوحيد المعايير + اختبار تحمّل القيمة + التكامل الفعلي + الأبعاد المغفولة والتقنيات الناشئة + مخطط المستودع والإطلاق + تهيئة المستودع والبوتات والقوالب + المعايير والتحقق والبوتات المجانية + تقوية الخطة المجانية وGitHub Pages** (انظر `13–31` و`ADR-0015…ADR-0050`).
- مصادر الأرقام/المعايير: `17` (المعايير والتقنيات)، `18` (تركيب الشروط)، `19` (الافتراضيات والحدود)؛ كلها افتراضيات تصميم تُقاس عند التنفيذ.
- المشروع مستقل تمامًا عن فرع `feat/browse-extension-bridge` في مستودع `api-anything`، ولا يعدّله.
- الترخيص المقترح: **Apache-2.0** (قرار مبدئي؛ انظر ADR-0002) — قابل للنقاش قبل أول إصدار.
- تاريخ الخطة: 2026-12-23.
- الموقع: `C:\Users\Node\Desktop\new project`.
