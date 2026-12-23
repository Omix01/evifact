# 01 — الخلفية والأعمال السابقة والمراجع

> تاريخ البحث: 2026-12-23. كل ما هنا مبني على README/توثيق/أكواد المصادر المذكورة في نهاية الملف. حيث كان المصدر تجريبيًا أو ادعاءً من فريق، ذُكر ذلك.

## 1. المشاريع الثلاثة المذكورة في الطلب

### 1.1 goodnight000/api-anything
**الفكرة الأصلية (من README):** «الويب كـ API للوكلاء. وكيل واحد يتعلّم قراءة من حركة الموقع؛ وكل الوكلاء الآخرين يحصلون عليها مجانًا». يركّز على **قراءات** يتعلمها مرة ويستدعيها JSON عبر MCP/CLI/الكود، مع كتالوج مشترك.

**ما هو موجود فعليًا (من مستودع المستخدم والفرع `feat/browse-extension-bridge`):**
- سلّم مستويات: HTTP، جلب صفحة عبر متصفح/جسر (tier 2)، ثم CDP على Chrome مشغّل (tier 3) عبر `API_ANYTHING_CDP=chrome` + `API_ANYTHING_CDP_SESSIONS=user`.
- `learn_site`/`add`/`capture`: التقاط التبادلات، استخراج العملية، مطابقة URL/المعاملات، مسح الأسرار، فحص مشترك (`vetShared`)، `publish` مع بوابة إعادة تشغيل نظيفة (`clean replay`)، ريجستري.
- حماية الكتابة: `allowWrites` في كل المداخل، عدم تنفيذ كتابة للتعلّم/الإصلاح (اعتراض وإلغاء)، إرسال مرة واحدة وإعادة المحاولة فقط على 400/401/403/404، تأكيد نوافذ `confirm()`.
- إصلاح تفاعلي (reactive heal): يُرسل القالب المخزّن أولًا ثم يُصلح.
- `graph.ts`/`context.ts`: `find_context` و`context` — رسم بياني للمواصفات المثبتة يُرتّب للسياق ضمن ميزانية نصية.
- جسور إضافات في الفرع: `API_ANYTHING_BROWSE` (عبر CLI الخاص بـ OpenCode Browse، قراءة tier 2 فقط، مع رفض مشدد) و`API_ANYTHING_CODEX` ونماذج `CodexDriver`/`ClaudeDriver`.
- `src/extensions.ts`: اكتشاف قراءة فقط لمتصفحات Chromium وملفات التعريف (`Local State` + `Extensions/<id>/<version>/manifest.json`) والملفات الشخصية.
- `docs/research/browser-extensions.md`: حقائق عن إضافات ChatGPT/Claude/OpenCode Browse، وحدود الجسور، وأن Browse 0.5.1 لا يوفّر نقطة CDP (يرد 410 على مسارات relay القديمة) ويلتقط الشبكة مع تحجب الاعتماد.

**الدرس المهم — PR #386 المغلق:** المشرف رفض تضمين جسور تتحكم بامتدادات مغلقة (استيلاء على manifest الـnative-host، سائقون غير محميين، بروتوكولات خاصة قابلة للتغير)؛ اقترح بدلًا منها CDP الرسمي (`API_ANYTHING_CDP=chrome` + `SESSIONS=user`) لجلسات المستخدم، أو جسر OpenCode Browse للقراءات المسجّلة فقط. وفتح المستخدم Issue #397 لعرض نطاق Browse-only ونتظر الرد.

**ما نأخذه في Evifact:**
- سلّم مستويات/جسور مع رفض صريح لما لا يمكن ضمانه (`next` توضيحي).
- reactive heal + بوابة إعادة تشغيل نظيفة + vetShared + فحص أسرار + `allowWrites`.
- مراجع أسرار (`cookie:x`/`session:x`) بدل القيم.
- graph/context لتقليل السياق.
- README «الويب كـAPI» وروح المشاركة عبر ريجستري.
- الدروس السلبية (لا استيلاء على native hosts، لا سائق غير محمي، لا صلاحيات ضمنية).

**ما لا نأخذه:** ربط Evifact ببروتوكولات إضافات مغلقة أو التعديل على إضافات الآخرين؛ ولا الاكتفاء بقراءات المواقع.

### 1.2 morluto/rea — Reverse Engineer Anything
**الفكرة (من README):** «ترى ميزة تعجبك؟ افهم كيف تعمل حتى مستوى الثنائي». أداة MCP/CLI للوكيل لفحص تطبيق/لعبة/موقع/ثنائي وشرح كيف تعمل الميزة مع الأدلة وبناء نسخة لمشروعك.

**التفاصيل الجوهرية (من `docs/rea-guide.md`):**
- **سجل أدلة مملوك للجلسة:** كل اتصال MCP (أو عملية CLI) يملك `EvidenceLedger` في الذاكرة لسجلات غير قابلة للتغيير ومراجعات غير معروفة.
- **`evidence_format: 2`:** كل سجل وحزمة مُصدَّرة تعلن الإصدار؛ القرّاء يرفضون الغياب أو الاختلاف.
- **معرّف الدليل (Evidence ID):** يلتزم بـ`subject.identity` وبالملاحظة الدلالية؛ لا يلتزم بـ`evidence_format` نفسه ولا بالمعرّف ولا بمسارات الإدخال التي اختارها المستدعي. الاستيراد يعيد حساب المعرّف ويرفض أي عدم تطابق.
- **نطاق محايد للمزوّد مع محوّلات:** Ghidra، Hopper، IDA، JADX، محلل JavaScript وغيرها تنتج نفس شكل الدليل. النطاق والتطبيق لا يحويان كود مزوّد؛ التبعيات تتجه للداخل. «JavaScript Application Graph» نموذج نقي بلا آثار جانبية.
- **سير تحقق** يختبر هل إعادة البناء تحافظ على السلوك الذي حدده المحلل.
- **التوصية للمستخدم:** أعطِ الوكيل هدفًا مصرحًا به وسؤالًا محددًا واحدًا؛ اطلب الاستشهاد بالدليل لكل استنتاج وتسمية ما لم يُثبَت.

**ما نأخذه:** سجل الأدلة، حساب المعرّف وإعادة التحقق عند الاستيراد، إصدارات الصيغ ورفض المختلف، فصل النطاق/المحوّلات، الاستشهاد الإلزامي، تسمية «ما لم يُثبَت»، سير تحقق سلوكي، أرشفة/مقارنة/ترقيم الأدلة.

**ما نؤجله:** محوّلات Ghidra/IDA/JADX الثقيلة (اختيارية في مرحلة متأخرة)؛ Evifact ليس بديلًا عن REA في الهندسة العكسية.

### 1.3 kalil0321/reverse-api-engineer
**الفكرة (من README):** «حوّل المواقع إلى APIs». تتصفح (أو تدع وكيلًا يتصفح) فتحصل على عميل API نظيف ومُصنّف الأنواع لنقاط النهاية التي يستخدمها الموقع فعلًا. يعمل مع Claude Code وCodex وCursor؛ PyPI، Python 3.11+، MIT. له «agent mode» (مثال: تحويل صفحة رسوم Steam إلى عميل API).

**ما نأخذه:** توليد عقود/أكواد مُصنّفة من حركة حقيقية لا توثيق نظري؛ تجربة تكامل مع كل عملاء البرمجة؛ فكرة أن الوكيل يمكن أن يستكشف بنفسه ثم يسلّم كودًا نظيفًا.

**ما نضيفه/نرفضه:** لا نتوقف عند الكود؛ نضيف الأدلة، التحقق، المانيفست، فرض الصلاحيات، الإيصالات، كشف الانحراف، وطبقة السياق.

## 2. مشاريع وتقنيات قوية أخرى (بحث موسّع)

### 2.1 Capability Compiler (`capability-compiler` على PyPI، 0.1.2 alpha)
- **الفكرة:** يراقب برنامجًا أسود الصندوق، يستكشفه بأمان، ويجمّع مسارات التفاعل إلى **قدرات** مُصنّفة وذات إصدار ومحدودة الصلاحيات: مدخلات، شروط مسبقة/لاحقة، مدققون، وثقة مشتقة من أدلة التنفيذ. تُنفَّذ بلا LLM عبر `cc execute` و`cc serve` (MCP) وPython API. محلي أولًا، بلا حساب/تليمتري. يعمل على تصنيف الاستجابات بفروق حالة دلالية حتمية.
- **موقعه:** أقرب منافس مباشر لـEvifact؛ وجوده يثبت أن الفكرة لها سوق، لكن التمييز يجب أن يكون هندسيًا لا تسويقيًا.

### 2.2 Auto: The AGI Compiler (arXiv 2607.04542)
- يسجّل تشغيل الوكلاء عبر SDK shims، يقيس نسبة السلوك الحتمي المُشاهَد لكل نطاق، يخفضه إلى **typed task-graph IR** عقدةً عقدة مع **تأثيرات قدرات وفئات عدم يقين**، يستخرج الأجزاء الرمزية بالبرمجة التركيبية (تعدادي + LLM-guided مع counterexamples)، يقطّر الباقي إلى متخصصين صغار، يتحقق من كل مرشح بعقد سلوكي عبر **إعادة تشغيل تفاضلية**، ويُصدر **cognition binaries** على WebAssembly بمانيفست يعلن أرقامًا **مقيسة فقط** وصلاحيات يفرضها الصندوق فعليًا.
- **ما نأخذه:** قياس الحتمية، IR بالتأثيرات/عدم اليقين، البرمجة التركيبية، التقطير، التحقق التفاضلي، إصدار «أثر تنفيذ» موقّع بأرقام مقيسة.

### 2.3 Proof-Carrying Agents (PCA) — نموذج بحثي (GitHub: Pranshurs/proof-carrying-agents)
- يفحص ثابتًا الثقة وتدفق المعلومات والتأثيرات والقدرات وقيود البروتوكول، ثم يُصدر **شهادات حاملة تجريدية** يعيد التحقق منها **فاحص منفصل** حسب بيئة الناشر؛ ثم runtime مرجعي يقبل ويراقب. المبدأ: «مخرجات الموديل بيانات لا سلطة. المنتج قد يطلب السلطة ويستخدمها؛ لكنه لا يستطيع إنشاء السلطة التي يُحاكَم بها». ليس ضمانًا أمنيًا إنتاجيًا بعد (نموذج بحثي).
- **ما نأخذه:** الفصل بين المُنتِج والفاحص، فحص المانيفست/التأثيرات قبل القبول، مبدأ أن القدرة لا تمنح نفسها صلاحية.

### 2.4 Proofwright (GitHub: bogacsmz/proofwright)
- تحقق قائم على الأدلة لوكلاء البرمجة: اختبارات مضادة + تجذير AST + سجل متسلسل بالهاش، حتمي بلا شبكة. يعالج سؤال «هل أُنجز العمل؟» لا «هل كذب الوكيل؟».
- **ما نأخذه:** الاختبار المضاد جزءًا من التحقق، وسجل الهاش كجزء من الإيصال.

### 2.5 Stagehand (Browserbase)
- واجهات `act/observe/extract` لوكلاء المتصفح. توثيق الكاش: يخزّن نتائج `act/observe/extract` على الخادم لخفض تكلفة LLM؛ مفتاح الكاش من التعليمات ومحتوى الصفحة والخيارات، ولا يتضمن إعدادات الموديل عمدًا كي لا يُبطل تغيير الموديل الكاش؛ بعض النداءات غير مؤهلة. إصلاح ذاتي عند تغير الصفحة.
- **ما نأخذه:** الكاش وإعادة الاستخدام، ثبات المفتاح عبر الموديلات، الإصلاح الذاتي — لكن بمستوى القدرة المُجمّعة لا بمستوى النداء.

### 2.6 browser-use / Skyvern / Notte / Hyperbrowser / Induced AI
- فئة «وكلاء يتصفحون بالهدف الطبيعي» يقررون كل نقرة بLLM وقت التشغيل؛ Induced AI روّجت «تعلّم مرة ثم نفّذ حتميًا» عبر واجهة API. البنية التحتية (سحابة/متصفحات معزولة) سوق ناضج.
- **علاقتنا:** مكمّلون: Evifact يجمّع السلوك المتكرر الذي ينتجه هؤلاء إلى قدرات مُتحقَّقة؛ ويمكن لاحقًا استخدام متصفحاتهم السحابية كمحوّل تشغيل.

### 2.7 Playwright MCP / chrome-devtools-mcp
- خوادم MCP تعطي الوكيل أدوات متصفح: الأول للتحكم عبر المحركات، الثاني لتشخيص الأداء/الشبكة/الكونسول. التمييز في الفئة: «أدوات تعطي وكيلك عيونًا ويدين» مقابل «أداة تجمّع المهام».
- **ما نأخذه:** استخدامها كمحوّلات أطراف (bridge adapters) عند وجودها، واستخدام CDP/Playwright داخليًا للملفات الشخصية المملوكة.

### 2.8 mitmproxy2swagger (alufers)
- يحوّل ملفات mitmproxy أو HAR إلى OpenAPI 3.0 («هندسة عكسية آلية لواجهات REST بالتقاط الحركة»).
- **ما نأخذه:** الالتقاط كمصدر أدلة خام، والاستيراد/التصدير إلى OpenAPI 3.1؛ نضيف ما بعده: شروط، تحقق، جلسات، كتابة آمنة، قدرة تنفيذية.

### 2.9 Cloudflare Code Mode / Anthropic Skills
- **Code Mode:** كشف تدريجي للأدوات (`search`/`describe`)، وتشغيل شيفرة يستدعي الأدوات ويمرّر النتائج الوسيطة داخل صندوق فلا تعود للموديل إلا القيمة النهائية؛ مهام متعددة الأدوات بكفاءة أعلى وقابلية تعميم.
- **Skills:** إفصاح تدريجي للمهارات (ملف قصير + مراجع عند الحاجة).
- **ما نأخذه:** قلب Context Compiler: بطاقة قصيرة، بحث/وصف، sandbox تنفيذ، إرجاع الحد الأدنى.

### 2.10 WebMCP (W3C Web Machine Learning Community Group — مسودة ديسمبر 2026، مراجعة 16 ديسمبر؛ ليست معيار W3C وتجريبية فقط)
- واجهة تتيح لتطبيقات الويب تقديم أدوات JavaScript قائمة على الويب لوكلاء الذكاء الاصطناعي.
- **ما نأخذه:** محوّل استهلاك WebMCP داخل Browser Fabric: إن أعلن الموقع أدوات، تُستعمل وتُسجَّل كأدلة/قدرات بدل التخمين. Evifact يمكنه أيضًا **نشر** أدوات WebMCP اختيارية من المواقع المتعاونة لاحقًا.

### 2.11 خوادم MCP للهندسة العكسية: GhidraMCP (LaurieWired)، IDA Pro MCP (mrexodia)، GhidrAssistMCP، ReVa، إلخ
- أكبر الخوادم (GhidraMCP ~12k نجمة، IDA Pro MCP ~13.6k حسب جرد 2026-12-03) تُظهر نضج «إمداد الوكيل بأدلة من أدوات متخصصة». توافق مع Whisper/أدوات أخرى.
- **ما نأخذه:** إثبات نمط «أدلة من أداة متخصصة إلى وكيل»؛ Evifact يحتضنها لاحقًا كمحوّلات اختيارية (وليس كبديل عنها).

### 2.12 سجلات ومفاهيم القدرات للوكلاء
- **ClawHub** (سجل مهارات/إضافات OpenClaw، بحث متجهي، تثبيت إصدارات).
- **agentcaps/registry** (سجل ARD للمؤسسات لقدرات الوكلاء المعتمدة).
- **ACDS — Agent Capability Declaration SDK**: مانيفست JSON صارم يعلن القدرات قبل التنفيذ (ليس إطار تنفيذ).
- **Agents Shipgate**: بوابة دمج حتمية ثابتة (بلا تشغيل/شبكة) لمراجعة جاهزية أسطح أدوات الوكلاء (MCP/OpenAPI/…).
- **ما نأخذه:** المانيفست القابل للقراءة آليًا، بوابة الجودة قبل الصلاحيات، أفكار الفهرسة/الاعتماد؛ Evifact يتطلب إعادة تشغيل نظيفة + أدلة لا مجرد بيان.

### 2.13 Athar (Abdur-Rafay-AR/athar) — مصادفة اسم
- مصحح أخطاء سفر-زمني محلي للأنظمة متعددة الوكلاء: تسجيل SQLite WAL، خطافات/حالات، تجميد/تفريع/إعادة تشغيل. الاسم «أثر» مستخدم هنا؛ لذلك اخترنا **Evifact**.
- **ما نأخذه:** SQLite WAL، سجل خطوات ببصمات SHA-256، إمكانية إعادة التشغيل من حالة — مفاهيم تقنية نافعة.

### 2.14 ISNAD (alizahidraja/isnad)
- «درجة كل وكيل/كاشف/موديل في سلسلة الادعاء»: سلسلة الرواة/الناقلين، تقدير الموثوقية، ضعيف الحلقة يقيّد السلسلة، قرار serve/review/quarantine، سجل تدقيق موقّع (SHA-256/HMAC/Ed25519 + سجل Merkle). الاسم مستخدم أيضًا.
- **ما نأخذه:** فكرة «الحلقة الأضعف» في سلسلة الأدلة، سجل Merkle الإلحاقي، تصنيف القرارات.

### 2.15 mozzo.ai — «The agent loop is an interpreter. We compiled it.» (سبتمبر 2026)
- أرقام إنتاجية معلنة: 346 برنامج وكيل، 1729 تشغيلًا؛ نداءات الموديل لكل تشغيل أقل 40%، أخطاء نداءات الأدوات أقل 2.2×، برنامج واحد على تشغيله الـ393 من تجميع واحد. (ادعاء منشور من الفريق، لا تحقق مستقل.)
- **ما نأخذه:** تأكيد تجاري لأطروحة «التجميع بدل التفسير»، وأهمية قياس «الحتمية».

### 2.16 Postman 2026 State of the API (18 نوفمبر 2026)
- 55.6% في الإنتاج أو يجربون MCP، 23.8% بالفعل في الإنتاج؛ طلبات الوكلاء إلى Postman API عبر MCP نمت 3.3× من مايو إلى أكتوبر إلى أكثر من 2 مليون/شهر؛ 18 ألف تثبيت لPostman CLI استدعته وكلاء البرمجة في أسبوع واحد؛ **37.7% لم يفعّلوا أي اكتشاف للوكلاء** رغم أن 12.2% يرون توصيات الوكلاء عاملًا رئيسيًا لاختيار API.
- **ما نأخذه:** الاكتشاف والكلفة والثقة هي المشكلة الحقيقية؛ Evifact يبيع «قدرات مكتشَفة موثوقة» لا «أداة أتمتة أخرى».

### 2.17 بدائل/أسماء مصادفة تم فحصها
- **Tabayyun** (سيراليبس/منصة سعودية/بحث إسلامي)، **Athar** (مصحح وكلاء)، **Isnad** (سلسلة ثقة/أمن)، **Vericap** (تمويل كربون)، **Provenact** (ضمان قرارات مؤسسية/أوبرتوس). **Evifact** لم تظهر له نتائج استخدام برمجي منشور في الفحص اليوم؛ الفحص ليس ضمانًا قانونيًا.

## 3. جدول «ماذا نأخذ من ماذا»

| المصدر | الفكرة المنقولة | مكانها في Evifact |
|---|---|---|
| api-anything | سلّم مستويات، reactive heal، ريجستري مع clean replay، أسرار كمراجع، `allowWrites`، graph/context | Runtime/Adapters/Registry/Context |
| rea | سجل أدلة غير قابل للتغيير، EvidenceID قابل للتحقق، إصدارات صيغ ترفض الاختلاف، استشهاد إلزامي، «ما لم يُثبَت»، محوّلات محايدة | Evidence + Verifier + Reports |
| reverse-api-engineer | توليد عقد/كود مُصنّف من حركة حقيقية وتكامل مع وكلاء البرمجة | Compiler + SDKs + Interop |
| Capability Compiler | مسار→قدرة موثقة قابلة للتنفيذ بلا LLM، شروط/مدققون | Product thesis (مع تمييز إضافي) |
| Auto (AGI Compiler) | قياس الحتمية، IR تأثيرات/عدم يقين، استخراج رمزي، تقطير، إعادة تشغيل تفاضلية، صندوق بصلاحيات | Compiler + Verifier + Runtime |
| Proof-Carrying Agents | فاحص مستقل، «المخرجات بيانات لا سلطة»، فرض القدرات | Seal + Runtime + Security |
| Proofwright | اختبارات مضادة + سجل هاش | Verifier + Receipt |
| Stagehand | كاش بمفتاح ثابت عبر الموديلات + إصلاح ذاتي | Context/Replay/Heal |
| Cloudflare Code Mode / Skills | كشف تدريجي، صندوق شيفرة، إفصاح تدريجي | Context Compiler + MCP |
| WebMCP | أدوات معلنة من الموقع | Browser Fabric adapter |
| OpenCode Browse / Codex / Claude bridges | تجارب واقعية في الوصول لمتصفح المستخدم؛ Browse tool-level read-only، CDP attach للجلسات | Browser Fabric (مع رفض الخاص/المغلق) |
| Athar | SQLite WAL + خطوات هاش + إعادة تشغيل | Store/Ledger |
| ISNAD | الحلقة الأضعف + سجل Merkle + قرارات | Evidence graph/trust (اختياري) |
| mitmproxy2swagger | HAR→OpenAPI | Adapters/Interop |
| ACDS / Agents Shipgate / ClawHub / agentcaps | مانيفست، بوابة فحص، سجل | Registry |
| Postman 2026 / mozzo.ai | تحقق سوقي وتجريبي | Strategy/KPIs |

## 4. المراجع (روابط)

**الثلاثة الأساسية**
- https://github.com/goodnight000/api-anything — وREADME: https://raw.githubusercontent.com/goodnight000/api-anything/main/README.md
- https://github.com/goodnight000/api-anything/pull/386 (مغلق) و https://github.com/goodnight000/api-anything/issues/397 (مقترح النطاق)
- https://github.com/morluto/rea — دليل الأدلة: https://github.com/morluto/rea/blob/main/docs/rea-guide.md
- https://github.com/kalil0321/reverse-api-engineer

**الإضافية**
- Capability Compiler: https://pypi.org/project/capability-compiler/
- Auto: The AGI Compiler: https://arxiv.org/html/2607.04542v1
- Proof-Carrying Agents: https://github.com/Pranshurs/proof-carrying-agents
- Proofwright: https://github.com/bogacsmz/proofwright
- Stagehand caching: https://docs.stagehand.dev/v4/best-practices/caching
- مقارنة وكلاء المتصفح: https://github.com/RyanAlberts/best-of-Agent-Harnesses/blob/main/comparisons/browser-agents.md
- mitmproxy2swagger: https://github.com/alufers/mitmproxy2swagger
- Cloudflare Code Mode: https://developers.cloudflare.com/agents/tools/codemode
- WebMCP: https://webmachinelearning.github.io/webmcp/
- AI RE tools inventory: https://abliterator.ai/ai-reverse-engineering
- GhidraMCP: https://github.com/LaurieWired/GhidraMCP — IDA Pro MCP: https://github.com/mrexodia/ida-pro-mcp
- ClawHub: https://github.com/openclaw/clawhub — agentcaps/registry: https://github.com/agentcaps/registry
- ACDS: https://github.com/Hashtrust-technology-private-limited/agent-capability-declaration-sdk
- Agents Shipgate: https://github.com/ThreeMoonsLab/agents-shipgate
- Athar: https://github.com/Abdur-Rafay-AR/athar — ISNAD: https://github.com/alizahidraja/isnad
- mozzo.ai: https://mozzo.ai/blog/compiling-ai-agents
- Postman 2026 State of the API: https://blog.postman.com/2026-state-of-the-api-report-agents-are-in-production-and-most-apis-arent-ready
- OpenCode Browse: https://github.com/anomalyco/browse — https://opencode.ai/product/browse

**مراجع محلية (فرع المستخدم، للقراءة فقط)**
- `C:\Users\Node\Desktop\api anything\api-anything\docs\research\browser-extensions.md`
- `C:\Users\Node\Desktop\api anything\api-anything\docs\DESIGN.md`
- `src/browse.ts`, `src/extensions.ts`, `src/attach.ts`, `src/browser.ts`, `src/codex.ts`, `src/codex-driver.ts`, `src/claude.ts`, `src/claude-driver.ts`, `src/heal.ts`, `src/vet.ts`, `src/clean.ts`, `src/context.ts`, `src/graph.ts`
