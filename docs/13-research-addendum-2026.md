# 13 — ملحق البحث والتحري (ديسمبر 2026) وتحديث الخطة

> هذا الملحق يوثّق جولة بحث أعمق (Rattle، Code Mode، BAML/LMQL، لغات القدرات، WASI/Wasm، أوقات التشغيل الخفيفة، MCP) ويربط الخيوط بما يغيّر الخطة. **حيث يتعارض هذا الملحق مع `03/06/08/10/PROJECT_STRUCTURE`، فهذا الملحق (ونصوص `14–16`) هو المرجع الأحدث.**

## 1. ما الذي وجدناه في Rattle وما الذي نأخذه منه فعلًا

**حقائق موثّقة (ديسمبر 2026):**
- **Rattle** من Anthropic: `github.com/anthropics/rattle`، رخصة Apache-2.0، أُطلق 17 ديسمبر 2026 كـ**research preview**، «غير مُصان وغير قابل للمساهمات»، وغير مُدقَّق أمنيًا، ويعمل فقط على x86-64 Linux مع AVX2؛ بناء المترجم نفسه يحتاج 4–6 ساعات و32GiB.
- لغة شبيهة بـRust: ملكية وborrows وstructs/enums/pattern matching/generics/traits/closures/async، مع **عقود** `requires`/`ensures` وسمات مثل `#[total]` و`#[never_panics]`. العقود والبراهين تُكتب في **AnTT** (مساعد إثبات بنيوي/اعتمادي) ولا تُنفَّذ أبدًا وقت التشغيل.
- **الفكرة الأهم:** العقود تتحول إلى **التزامات إثبات (proof obligations)** على MIR (تمثيل وسيط له دلالات شكلية)؛ المُصرِّف لا يقبل البرنامج إلا إذا ثبتت الالتزامات، والـbackend المُتحقَّق يحافظ على دلالات MIR حتى bytes التنفيذي. أهداف الأداء: تصريف أسرع ~10× من Rust للتصحيح و<100ms من التعديل إلى ثنائي في الوضع التزايدي.
- **حدود الثقة بصراحة:** الدلالات الشكلية تبدأ من MIR؛ **الواجهة الأمامية (المحلّل/المُصرِّف من المصدر إلى MIR) موثوقة وليست مُتحقَّقة**، وتدقيق خارجي (`dlgt.io`) لاحظ ~55 حالة موثّقة في threat model تُصرَّف بصمت بشكل خاطئ، واكتشاف ثغرات في المحلّل «المُتحقَّق» نفسه. البراهين تنتهي عند نموذج x86/Linux لا عند السيليكون الحقيقي.
- **Agent Skills:** المستودع يشحن مهارتين بصيغة Agent Skills (`skills/rattle` و`skills/antt`) مع `AGENTS.md`/`CLAUDE.md`؛ المهارة короткая + ملفات مرجعية تُقرأ عند الحاجة (إفصاح تدريجي). تحذيراتها صريحة: «لا تنجح بإضعاف عقد أو إضافة `unproved` إلا إذا طُلب منك»، «توقّع 20+ محاولة»، «بعد النجاح اكسر الكود عمدًا وتأكد أن البناء يرفضه لأن العقد قد يكون ضعيفًا».

**ما نأخذه:**
1. **العقود كالتزامات لا كتعليقات:** `requires`/`ensures`/`approve` في Ev تُتحقق جزئيًا ساكنًا وتظهر التزاماتها المفتوحة صراحةً (`proved` / `runtime` / `replay_tested` / `open`). لا نخفي ما لم نُثبته.
2. **قاعدة ثقة صريحة (TCB):** نكتب بدقة ما نثق به (المحلّل/المُحقِّق/الـVM/موزّع التأثيرات/السجل) وما لا نضمنه؛ لا ادعاء «verified» بلا برهان.
3. **الوضوح في الحدود:** بلا dependent types وبلا مساعد إثبات في النواة؛ إثباتاتنا عملية = تحقق ساكن خفيف + حُرّاس وقت تشغيل + إعادة تشغيل تفاضلية + سجل أدلة. أي شيء أثقل (SMT اختياري) يبقى خارج النواة.
4. **صيغة Agent Skills:** Skill قصير جدًا + مراجع (نحو، أخطاء، وصفات، قدرات) عبر `evifact doc --ai`، وتحذير صريح ضد إضعاف العقود/تجاوز التحقق.
5. **صياغة مألوفة للـLLM:** بيئة Rattle مألوفة (Rust-like) لأن الموديلات تكتبها أفضل. Ev يستعير مألوفية Python/TS/Rust (كلمات `let`, `if`, `match`, `for`, `try`, `fn`, `cap`، خطوط أنابيب `|>`، لامبدا `|x|`).
6. **اختبار العقد بالكسر:** جزء من اختباراتنا «متانة العقد»: حقن خطأ/تسريب/أثر غير معلن والتحقق أن المدقق/الصندوق/العقد يرفضه.

**ما لا نأخذه:** لا AnTT، لا cubical type theory، لا إثبات من المصدر إلى bytecode، لا Rust/Bazel bootstrap ضخم، ولا تسمية «formally verified» بلا استحقاق؛ ولا نعتمد على Rattle كمكوّن.

## 2. المسار المتقارب لأدوات الذكاء: Code Mode وDSL للوكلاء

- **Code Mode** أصبح نمطًا راسخًا بثلاث بنى: Cloudflare (V8 isolate على Workers، أداة `codemode` واحدة + `search/describe`)، Anthropic programmatic tool calling (حاوية مُدارة، Python)، وFastMCP Code Mode (مفسّر Starlark داخل gateway، 3.1.0 تجريبي). القواسم: أداة كود واحدة، اكتشاف الأدوات عند الطلب (لا تحميل كل المخططات في السياق)، كود واحد ينسّق خطوات متعددة، والنتيجة النهائية فقط تعود للموديل.
- **BAML v1 (متأخر 2026، Apache-2.0، beta):** لغة مُصنَّفة مُصرَّفة لوظائف LLM: نوع الإرجاع = المخطط الذي ينتجه الموديل؛ `class`/`enum`/`match`/حلقات/اختبارات/VM وتُصرَّف إلى عملاء Python/TS/Ruby/Go. **LMQL:** فوق Python مع قيود وتوزيعات. **DSPy:** برمجة لا prompting مع محسّنات.
- **Modeloptic (أكتوبر 2026):** «أعطِ وكيلك DSL»؛ النتيجة: أزل التفاصيل التنفيذية من سياق الموديل، نفّذ الحتميات في البرمجيات، استخدم الموديل للحكم فقط، واحصل على **سجل تغييرات مُهيكل** لكل ما أمر به الوكيل (لأن كل شيء يمرّ عبر عمليات معرّفة).
- **Agent Capability Standard** (36 قدرة ذرية + Workflow DSL مصنّف + نمذجة عالم/تعارض ثقة) و`dsl-kit-mcp` (مشتقات Rust تولّد AST/مخطط/مفسّر/سطح MCP لأي DSL).

**الخلاصة لـEvifact:** لا نبنِ «لغة عامة أخرى» بل **لغة قدرات رقيقة جدًا**: البرنامج Ev يجمع نداءات قدرات مُصنّفة + منطق تحويل حتمي + نقاط قرار محكومة؛ يُصرَّف إلى IR/بايت‌كود، ويُشغَّل بلا LLM؛ كل أثر إنتاج/استهلاك له إيصال. سطح MCP يصبح صغيرًا (أداة `evifact_run` للغة + أدوات استكشاف/تعلّم/تحقق) لأن الموديل يكتب برنامجًا واحدًا بدل نداءات متسلسلة كثيرة. هذا يقلّل التوكنات ويزيد الدقة ويجعل «الأوامر» مجرد واجهة بشرية/سطرية للغة نفسها.

## 3. خيوط الأداء والخفّة: ما تقوله الأرقام المنشورة

قياسات منشورة (تختلف بالبناء والمعمارية؛ نأخذها كاتجاه لا كوعد):

| المحرك | حجم مضاف (stripped) | RSS خامل تقريبي | ملاحظة |
|---|---|---|---|
| PUC Lua 5.4 (mlua) | +416 KiB | ~1.95 MiB | صغير جدًا؛ مفسّر C؛ لكن بلا نظام أنواع/تأثيرات |
| LuaJIT | +742 KiB | ~2.05 MiB | JIT؛ تعقيد/أمان إضافي |
| QuickJS-NG (rquickjs) | +1.0 MiB | ~2.16 MiB | ES حديث؛ حجم hello ~367 KiB (Bellard)؛ حِمل ذاكرة أعلى في التخصيص المكثف |
| wasmi 1.x | +1.4 MiB | ~2.13 MiB | WASM مفسّر حتمي، خفيف، مناسب للأنظمة المضمّنة |
| Rhai | +2.6 MiB | ~2.88 MiB | لغة Rust مضمّنة؛ فيه `eval` يجب تعطيله؛ بلا عزل بالبناء |
| Starlark-rust | +5.6 MiB | ~6.58 MiB | RSS يتضخم مع الحلقات؛ عزل جيد إن مُنع محمّل الملفات |
| Wasmtime | +7.3 MiB | ~6.56 MiB | قوي لكنه ثقيل للأجهزة المحدودة |
| V8 (للمقارنة) | ~36.6 MiB (host+runtime) | ~20 MiB | ليس خيارًا للأجهزة المحدودة |

- `wasm3` يعلن ~64KB كود و~10KB RAM (حسب الإعداد)، وهناك مشاريع مثل treVM تُشغّل WASM على ESP32/ARM Cortex-M (2026) — أي أن **WASM الصغير أوسع انتشارًا من Node بكثير**.
- **WebAssembly 3.0** (سبتمبر 2025) و**WASI 0.3** (يونيو 2026، async أصلي عبر Component Model: `async func`, `stream<T>`, `future<T>`؛ Wasmtime 46+ يشغّله افتراضيًا؛ ومشاريع أخرى ما زالت على 0.2). الـComponent Model يوفّر **handles** كقدرات وقت تشغيل (object-capability) ومناسب لعزل الإضافات غير الموثوقة.
- دروس أمنية: عزل بالبناء (WASM بلا WASI، Starlark بلا محمّل ملفات) هو ما يمنع FS/الشبكة/العمليات؛ المفسّرات المضمّنة (Rhai) قد تشحن `eval` خطيرًا ما لم يُعطَّل؛ JS المضمّن بلا `os/process/fetch` أفضل لكنه أثقل.

**القرار:** **نواة Rust صغيرة** (`evifact` كملف تنفيذي واحد، بلا Node) هي التوزيعة الأساسية للـCLI/الوكلاء/الأجهزة المحدودة؛ لغة Ev تُصرَّف إلى **بايت‌كود خاص صغير** يُنفَّذ على **VM خاص** بذاكرة arena بلا GC (قيم غير قابلة للتغيير + إعادة تهيئة منطقة لكل نداء)، مع عدّاد وقود (fuel) وحدود ذاكرة/وقت. تُستبدل الإضافات الثقيلة/غير الموثوقة اختياريًا بمكوّنات **WASI 0.2/0.3** تُشغَّل في wasmi أو host، وتظل Node/TS لـSDK وStudio والريجستري (Worker) فقط.

## 4. لغات القدرات والتأثيرات: الأساس النظري العملي

- **Object-capability (ocap):** الوسيلة الوحيدة لعمل شيء خطير هي تمرير مرجع/قدرة صريحة؛ لا سلطة محيطة (ambient authority). لغة **Jo** تُظهر `with`/`allow`/`receives` و”الحد الأدنى من القدرات“ وتوضح الفرق: **الآثار (effects) تُجمع، أما القدرات فتُركَّب وتُصفَّى (refine)** — يمكن تقسيم قدرة ملف إلى «قراءة سطر» فقط.
- **Effect systems** تُظهر أي آثار قد تحدث في التوقيع؛ مع القدرات، النوع يحدّد *أي* قدرة *وبأي صلاحية*.
- **WASM Component Model:** القدرات runtime handles؛ الاستيرادات/التصديرات صريحة، يمكن تدقيق أماكن استخدامها.

**الترجمة في Ev:** كل دالة/قدرة تعلن صف تأثيرات (`net`, `session`, `read`, `write`, `exec`, `fs`, `ui`, `assist`, `secret`, `declassify`, `clock`, `rand`, `download`, `clipboard`)؛ المُحقِّق يرفض أي أثر خارج الصف. القيم الحساسة أنواع مخصّصة: `Secret<T>` لا تُطبع/تُسلسل/تُدمج نصيًا، و`Data<T>` (محتوى صفحة/أداة/موديل) **بيانات غير موثوقة** لا تصلح لبناء أمر/سياسة/عنوان دون تحويل صريح (يمنع تحويل حقن البرومبت إلى فعل). القدرات نفسها تُمرَّر كقيم من الـruntime (`http`, `page`, `secrets`, `human`, `model`) ولا يوجد اسم عالمي يمنح صلاحية.

## 5. MCP في 2026: ما يجب أن يدعمه Evifact

- المراجعة المستقرة `2025-11-25`: `outputSchema`، `annotations` (تلميحات سلوك الأداة **غير موثوقة إلا من خادم موثوق**)، `execution.taskSupport` (تنفيذ معزّز بمهام)، Streamable HTTP مع SSE، فحص صارم لـ`Origin` (403 لغير الصالح) وتوصية OAuth.
- المراجعة الحالية `2026-07-28`: **بلا جلسات بروتوكول** (إزالة `Mcp-Session-Id`) و**بلا handshake `initialize`** — كل طلب يحمل `_meta` فيه إصدار البروتوكول/قدرات العميل/هوية العميل، ويجب على الخادم تنفيذ **`server/discover`**، والـStreamable HTTP صار بلا GET stream؛ السماح بأي JSON Schema 2020-12 في `inputSchema/outputSchema` و`structuredContent` أي JSON؛ إهمال (deprecation) لـRoots/Sampling/Logging وHTTP+SSE وDCR لمدة ≥12 شهرًا.
- **القرار:** خادم Evifact يدعم **المراجعتين** مع تفاوض `_meta`/`server/discover`، ويعمل بلا حالة على HTTP (الحالة كلها في القدرات/الإيصالات/المعرفات المصرّحة، لا في الجلسة)، ويستخدم `outputSchema` + `structuredContent` + `annotations` صادقة. أدوات Evifact لا تعتمد على Sampling/Logging؛ التوثيق وstdout/stderr كافيان.

## 6. تحديث القرارات (ADR-0015 … ADR-0022)

| ADR | القرار | يعدّل/يوسّع |
|---|---|---|
| **ADR-0015** | **النواة بلغة Rust أولًا** (ثنائي واحد بلا Node)؛ TS/Node لـSDK وStudio والريجستري وكود الإضافة | يحل محل ADR-0003/0004 جزئيًا (Node≥22 لم يعد شرطًا للتشغيل) |
| **ADR-0016** | **لغة Ev هي واجهة الذكاء الأساسية**؛ CLI/الأوامر وMCP وCode Mode كلها تُترجم/تستدعي نفس AST/IR/VM | يوسّع ADR-0011 (السياق/Code Mode) و08 (MCP) |
| **ADR-0017** | **Total-by-construction**: لا حلقات غير محدودة ولا استدعاء ذاتي غير محدود؛ `fuel` + حدود ذاكرة/وقت إلزامية؛ التزامات عقود خفيفة بدل dependent types | جديد؛ مستوحى من Rattle دون مساعد إثبات |
| **ADR-0018** | **قدرات + تأثيرات + أنواع `Secret<T>`/`Data<T>`**: لا سلطة محيطة، ومنع تدفق الأسرار/المحتوى غير الموثوق إلى أوامر/سياسات | يعمّق ADR-0008/0007 |
| **ADR-0019** | **سطح MCP v2** (7 أدوات، بينها `evifact_run`) ودعم `2025-11-25` و`2026-07-28` بلا حالة؛ أسماء v1 تبقى أسماءً مستعارة | يعدّل 08 |
| **ADR-0020** | **مخزن قابل للتبديل**: `log` افتراضي خفيف (JSONL إلحاقي + blobs content-addressed) و`sqlite` ميزة اختيارية للاستعلام الكبير؛ لا C إلزامي | يعدّل ADR-0012 |
| **ADR-0021** | **أوضاع موارد تكيّفية** (auto/minimal/standard/full) وحدود موارد معلنة لكل تشغيل؛ لا JIT في النواة؛ WASI اختياري معزول للإضافات | جديد |
| **ADR-0022** | **خارطة تنفيذ منقّحة**: اللغة/المحلّل/المُحقِّق في M0، نواة Rust + HTTP/CLI/MCP في M1، المتصفح في M1.5/M2، التحقق/الختم/السياق M2، الكتابة/المراقبة M3، الريجستري/الواجهات M4 | يعدّل 10 |

## 7. الخيوط التي ربطناها (من البحث إلى التصميم)

1. **Rattle:** عقود + التزامات + TCB صريح + Agent Skills + «اختبر العقد بالكسر» → قسم العقود في `14` وقواعد الجودة في `16`.
2. **Code Mode/DSL:** أداة كود واحدة تُرجع النتيجة النهائية + إبقاء الحتميات خارج الموديل + سجل تغييرات مُهيكل → لغة Ev + `evifact_run` + `do`/plan.
3. **BAML/LMQL:** «نوع الإرجاع = مخطط» و«الموديل دالة مُصنّفة» → `model.ask<T>` كأثر `assist` بنتيجة مُتحقَّقة من مخطط، لا سلطة لها.
4. **Ocap/effects/WASM:** القدرات الصريحة + صفوف التأثيرات + `Secret`/`Data` → مكافحة حقن البرومبت وتسريب الجلسات.
5. **الأرقام الصغيرة:** Lua/Rhai/wasmi وWASI 0.3 → Rust core + VM صغير + WASI اختياري؛ لا V8/Node في المسار الحرج.
6. **MCP 2026:** بلا جلسات + `server/discover` + `outputSchema`/annotations → خادم متوافق مع المراجعتين.
7. **Modeloptic:** كل عملية عبر DSL = سجل تغييرات مُهيكل → الإيصالات/الأدلة و`evifact explain` و`--dry-run`.

## 8. المراجع (روابط تمت زيارتها في 2026-12-23)

- Rattle: https://github.com/anthropics/rattle — https://rattlelang.net/ — https://rattlelang.net/agent-skills — https://rattlelang.net/verification — https://dlgt.io/blog/anthropic-rattle-verified-language-audit — https://thenewstack.io/anthropic-rattle-verified-language
- Code Mode: https://developers.cloudflare.com/agents/tools/codemode — https://developers.cloudflare.com/agents/model-context-protocol/codemode — https://gofastmcp.com/docs/servers/transforms/code-mode
- BAML/LMQL/DSPy/DSL: https://boundaryml.com/product — https://aidtoolstack.com/compare/dspy-vs-baml — https://lmql.ai/ — https://github.com/eth-sri/lmql — https://www.modeloptic.com/blog/give-your-ai-agent-a-dsl — https://github.com/synaptiai/agent-capability-standard — https://crates.io/crates/dsl-kit-mcp
- خفّة/مفسّرات: https://github.com/aakshintala/fiber/issues/3 — https://bellard.org/quickjs — https://github.com/wasmi-labs/wasmi — https://wasmi-labs.github.io/blog/posts/wasmi-v1.0 — https://github.com/trashguy/luavts — https://github.com/rhaiscript/rhai — https://arxiv.org/html/2604.27570 (treVM)
- WASM/WASI: https://webassembly.org/news/2025-09-17-wasm-3.0 — https://wasi.dev/releases — https://component-model.bytecodealliance.org/design/migrating-to-p3.html — https://webassembly.org/docs/security
- قدرات: https://blog.sunfishcode.online/what-is-a-capability — http://jo-lang.org/overview/capabilities.html
- MCP: https://modelcontextprotocol.io/specification/2025-11-25 — https://modelcontextprotocol.org/specification/2025-11-25/server/tools — https://modelcontextprotocol.org/specification/2026-07-28/changelog — https://modelcontextprotocol.org/docs/learn/versioning
