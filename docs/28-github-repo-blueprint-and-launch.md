# 28 — مخطط مستودع GitHub والإطلاق: الاسم، الوصف، الهيكل، التراخيص، والـHook

> **الغرض:** تحويل التخطيط (`00`–`27`) إلى **مستودع GitHub جاهز للعرض والتبني**: اسم ووصف وهوية، تراخيص، ملفات إلزامية، هيكل شجرة، README بمعايير المشاريع الناجحة (مع نص إنجليزي جاهز)، تسلسل إطلاق، إعدادات المستودع/الحماية/الأمان، وخطة جذب صادقة.
> **الحالة:** ديسمبر 2026؛ **خطة بلا كود** — لا يوجد كود قابل للتشغيل بعد؛ كل ما يبدو «أمرًا» أو «مخرجًا» هو **UX مستهدف (M0)** ويُوسم صراحةً بذلك.
> **العلاقة:** يبني على `25` (القيمة/التوقف)، `26` (مستويات الدعم/غير-الادعاءات)، `27` (الأبعاد المغفولة)، و`ADR-0037` (الشريحة العمودية أولًا)، ويفعّل `ADR-0047` في `12`.

## 0. القرارات التنفيذية أولًا

| البند | القرار المقترح |
|---|---|
| **الاسم** | **Evifact** (Evidence + Artifact) — عالمي، قصير، يُنطق، ويصف الجوهر |
| **اسم المستودع** | `evifact` تحت مؤسسة/حساب مثل `Omix01` (أو حسابك الشخصي مؤقتًا إن لم تُنشئ المؤسسة) |
| **تنبيه اسم** | فحص GitHub العام أظهر `valymirauta/Evifact` (فوترة جمعيات ملاك، رومانيا) و`wangchunliu/EviFactGraph`؛ لا تعارض في المجال، لكن يلزم فحص المؤسسة/الدومين/العلامة قبل الإطلاق (غير متحقق) |
| **الوصف (About)** | `Local-first capability compiler + evidence ledger: turn real interactions into sealed, verifiable, reusable tools.` (≈109 حرفًا؛ GitHub يقبل 350 نظريًا لكن عرض البحث/البطاقات يقصّ أقصر، فالأفضل 40–120) |
| **الوصف العربي** | «مُصرِّف قدرات محلي + سجل أدلة: يحوّل التفاعلات الحقيقية إلى أدوات مختومة وقابلة للتحقق وإعادة الاستخدام.» |
| **الشعار (Tagline)** | `Observe once. Verify. Seal. Reuse without the LLM.` |
| **الترخيص** | الكود والمواصفات الآلية والقوالب: **Apache-2.0**؛ الوثائق السردية: **CC-BY-4.0**؛ العلامة: `TRADEMARK.md` منفصل؛ مساهمات بـ**DCO** بلا CLA |
| **README** | **إنجليزي أساسي** (`README.md`) للانتشار العالمي + **عربي** (`README.ar.md`)؛ تبديل لغة في أول 3 أسطر |
| **حالة الإطلاق** | مستودع عام **Design Preview** (`v0.0.1-design-preview`) بالوثائق والمخططات؛ ثم **`v0.1.0` عند M0** بأول Demo حقيقي (لا إعلان «يعمل» قبله) |
| **الـHook** | جملة واحدة + رسم معماري + demo 20–60 ثانية في M0 + «Non-claims» صريحة؛ الجذب بالصدق لا بالمبالغة |

> **قرار توقيت:** يمكن إنشاء المستودع عامًا الآن كـDesign Preview لجذب المراجعة، لكن **دفعة الإطلاق الحقيقية تكون مع M0** لأن الـHook الأقوى هو demo حقيقي؛ المستودع الفارغ/الوثائقي وحده جذبُه محدود. (يمكن إبقاؤه private حتى M0 إن فُضِّل؛ القرار في `ADR-0047` قابل للمراجعة عند أول Demo.)

## 1. الهوية والاسم والوصف

### 1.1 ما يظهر في «About» و«Topics» و«Social Preview»

- **Description:** الجملة الإنجليزية أعلاه (تبدأ بالكلمات المفتاحية: Local-first capability compiler / evidence ledger).
- **Website:** `https://evifact.dev` **فقط بعد** التحقق من ملكية النطاق؛ وإلا اترك الحقل فارغًا أو ضع رابط Docs.
- **Topics (حد GitHub: 20 موضوعًا، أحرف صغيرة/أرقام/شرطات، ≤50 حرفًا):** اختر 12–14 دقيقة:
  `local-first`, `capability-compiler`, `evidence-ledger`, `rust`, `ai-agents`, `mcp`, `agent-tools`, `capability-based-security`, `audit-log`, `tamper-evident`, `browser-automation`, `llm-native`, `sandboxing`, `policy-engine`
- **Social preview:** PNG/JPG/GIF **<1MB** بأبعاد **1280×640** (الأدنى 640×320) حسب توثيق GitHub؛ التصميم: خلفية داكنة، كلمة `EVIFACT`، الشعار، مخطط صغير `Observe → Verify → Seal → Reuse`، وشارة `Local-first · Verifiable receipts · No LLM in runtime`.
- **اللوجو/الأصول (تُنشأ لاحقًا):** `assets/logo.svg` (أيقونة ختم + كتلة أثر)، `assets/banner.svg`، `assets/architecture.svg`، `assets/social-preview.png`، وأيقونة مربعة 512×512 للمنصات.

### 1.2 الصوت والرسالة (Positioning)

- Evifact **ليس** «وكيلًا آخر» ولا «محوّلًا لكل SaaS»؛ هو **طبقة تحويل تفاعل حقيقي → قدرة مختومة → إعادة استخدام محليًا بلا LLM في وقت التشغيل** مع سجل أدلة/إيصالات.
- الجملة التي يجب أن يفهمها الزائر في 5 ثوانٍ: «بدّل استدعاءات LLM المتكررة والمكلفة بقدرات مختومة موثّقة تعمل محليًا».
- ما لا يُكتب في أي مكان عام: «zero errors»، «formally verified»، «exactly-once»، «يدعم كل الأنظمة»، «enterprise-ready» قبل دليل.

## 2. التراخيص والحقوق (ملفات وأدوار)

| الملف/النطاق | الترخيص | لماذا |
|---|---|---|
| `LICENSE` (الجذر) — الكود، `scripts/`، `specs/**` (JSON Schema/EBNF)، `templates/**` | **Apache-2.0** | منح براءات اختراع صريح، صديق للشركات، شائع في Rust، يتيح التبني والنسخ مع إشعار |
| `LICENSE-DOCS` — `docs/**` (نصوص/مخططات) و`README*.md` | **CC-BY-4.0** | مشاركة/اقتباس الوثائق مع نسبة واضحة؛ يفصل الوثائق عن ترخيص الكود |
| `TRADEMARK.md` | بيان علامة (ليس ترخيص كود) | Apache-2.0 لا يمنح حق اسم/شعار Evifact؛ يوضح أن النسخ مسموح لكن دون إيحاء بتأييد |
| `NOTICE` | يُضاف فقط عند وجود محتوى/تبعيات تتطلبه | لا تُنشئ `NOTICE` فارغًا؛ يُولَّد مع `cargo-about`/`cargo-deny` عند الكود |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1 (CC-BY-4.0) | معيار مجتمعي معروف مع نسبة |
| `CONTRIBUTING.md` | DCO (`Signed-off-by`) | لا CLA؛ inward=outward Apache-2.0 للكود وCC-BY-4.0 للوثائق؛ يمنع تعقيد الملكية |
| `SECURITY.md` | سياسة إفصاح (ليست ترخيصًا) | إبلاغ خاص عبر GitHub Security Advisories، نافذة 90 يومًا مقترحة، إصدارات مدعومة |
| `GOVERNANCE.md` | وثيقة حكم | قيادة المشرف المؤسس مبدئيًا ثم توسّع بمعايير معلنة؛ ADR للقرارات المعمارية؛ إجماع كسول |
| `LICENSES/` أو `REUSE.toml` | اختياري لاحقًا | فقط إذا تبنّينا REUSE؛ ليس ضروريًا للإطلاق |
| ترويسات SPDX | `// SPDX-License-Identifier: Apache-2.0` في الكود؛ `<!-- SPDX-License-Identifier: CC-BY-4.0 -->` في الوثائق | فحص آلي للامتثال |

**قواعد لا تُخالف:** لا أسرار في `examples/` أو `specs/`؛ لا تبعية بترخيص غير متوافق (CI `cargo-deny`/`dependency-review-action` عند الكود)؛ `Copyright 2026 Evifact Contributors` مؤقتًا حتى كيان قانوني؛ **استشارة محامٍ وفحص علامة/دومين قبل الإطلاق العام** (ليست هذه استشارة قانونية).

## 3. شجرة المستودع (اليوم 0 ثم عند الكود)

### 3.1 Design Preview (الآن — وثائق فقط)

```text
evifact/
├─ README.md                  # إنجليزي (واجهة العرض)
├─ README.ar.md               # عربي
├─ LICENSE                    # Apache-2.0
├─ LICENSE-DOCS               # CC-BY-4.0
├─ TRADEMARK.md
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ SECURITY.md
├─ SUPPORT.md
├─ GOVERNANCE.md
├─ CHANGELOG.md               # Keep a Changelog
├─ ROADMAP.md                 # ملخص M0–M4 + روابط docs/10, 22, 26, 27
├─ AGENTS.md                  # قواعد وكلاء الكود: البناء/الاختبار/التراخيص/لا أسرار/لا كود مواقع
├─ .editorconfig
├─ .gitattributes             # LF، تصنيف linguist
├─ .gitignore
├─ .github/
│  ├─ CODEOWNERS
│  ├─ PULL_REQUEST_TEMPLATE.md
│  ├─ ISSUE_TEMPLATE/
│  │  ├─ bug.yml
│  │  ├─ feature.yml
│  │  ├─ design_rfc.yml
│  │  └─ config.yml           # يمنع الأسئلة العادية ويوجه للأمان/النقاشات
│  ├─ dependabot.yml
│  ├─ workflows/
│  │  ├─ docs-verify.yml      # يشغّل scripts/verify-docs.mjs
│  │  ├─ license-check.yml
│  │  └─ scorecard.yml        # OpenSSF Scorecard (صلاحيات محدودة + pinning)
│  └─ assets/
│     ├─ logo.svg
│     ├─ banner.svg
│     ├─ architecture.svg
│     └─ social-preview.png   # 1280×640 <1MB
├─ docs/                      # 00…28 + PROJECT_STRUCTURE.md (المصدر الوحيد)
├─ specs/                     # schemas + evifact-lang.ebnf
├─ templates/                 # capability/program/pilot-scorecard
└─ scripts/
   └─ verify-docs.mjs         # يُنقل سكربت التحقق من temp إلى المستودع
```

**ملاحظات:** `CITATION.cff` يُضاف عند أول إصدار قابل للاقتباس؛ `FUNDING.yml` لاحقًا عند الحاجة؛ لا `src/` وهمي ولا «كود placeholder».

### 3.2 عند بدء الكود (M0، مطابق لـ`PROJECT_STRUCTURE`)

```text
crates/        # ev-core, ev-vm, ev-cli ... (Rust، ثنائي واحد)
packages/      # sdk-ts, studio, registry (TS/Worker) لاحقًا
examples/      # مثال M0 loopback HTTP للقراءة فقط
test/          # fixtures محلية فقط (بلا شبكة خارجية)
bench/         # قياسات مع methodology (تُنشر فقط إن كانت مقاسة)
site/          # صفحة/وثائق ثابتة لاحقًا (GitHub Pages)
```

**قاعدة:** لا يُنشر أي مجلد كود قبل أن يعمل `evifact run` في M0؛ المخططات `specs/` تبقى المصدر للتحقق.

## 4. ملفات المجتمع والحكم (ما يفعله كل ملف)

| الملف | محتوى إلزامي | جودة النجاح |
|---|---|---|
| `README.md` | ما هو/لمن + لماذا + حالة + مخطط + تمييز + مثال (عند M0) + روابط + ترخيص + مساهمة | زائر يفهم الفكرة ويجد مكان البدء في <60 ثانية |
| `README.ar.md` | ترجمة أمينة بلا وعود إضافية؛ لغة التبديل أعلى الصفحة | لا تعارض أرقام/ادعاءات مع الإنجليزي |
| `CONTRIBUTING.md` | إعداد التطوير عند الكود، أسلوب الكود/الوثائق، ADR، DCO، مراجعة PR، «لا أسرار/لا محوّل موقعي» | مساهم جديد يفتح أول PR بلا سؤال |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1 + وسيلة تواصل خاصة | معالجة شكاوى بسرية |
| `SECURITY.md` | نطاق، إصدارات، قناة GitHub Security Advisories، 90 يومًا، لا مكافآت مبدئيًا | إبلاغ خاص يعمل |
| `GOVERNANCE.md` | مالك/مشرف مؤقت، معايير الترقية، ADR، فض النزاع، إصدار | لا غموض في القرار |
| `SUPPORT.md` | أين تسأل (Discussions) وأين لا (الأمان خاص) | تقليل Issues الضائعة |
| `CHANGELOG.md` | Keep a Changelog + SemVer قبل 1.0 | تغييرات واضحة لكل وسم |
| `ROADMAP.md` | M0–M4 ببوابات، وليس وعودًا زمنية | محدّث عند كل معلم |
| `AGENTS.md` | أوامر البناء/الاختبار، قواعد الترخيص، ممنوعات (eval/LLM في runtime/شبكة في الاختبارات) | وكلاء الكود لا يخالفون القواعد |
| `CODEOWNERS` | `* @maintainer` مبدئيًا ثم مجلدات | مراجعة تلقائية |
| `ISSUE_TEMPLATE/*` | bug (إصدار/بيئة/خطوات)، feature (قيمة/بديل)، design_rfc (مشكلة/قرار/بدائل/مخاطر) | كل Issue قابلة للتنفيذ |
| `PULL_REQUEST_TEMPLATE.md` | ماذا/لماذا/كيف اختُبر/قائمة ترخيص/ADR إن لزم | PR نظيف سريع المراجعة |

## 5. أفضل README ممكن (التصميم والنص)

### 5.1 مبادئ مستخلصة من المشاريع الناجحة
- **أول جملتين:** ما هو ولمن — قبل أي شارة/شعار. (دراسة 2,069 README: 77% من مشاريع >5000 نجمة تربط الوثائق، 73% تعطي تثبيتًا، 70% تذكر الترخيص، 61% فيها صورة/مخطط؛ والبداية الأقوى: جملة + مثال حقيقي + نتيجة.)
- **شارات قليلة:** الترخيص + الحالة + CI (عند الكود) فقط؛ لا جدار شارات.
- **مثال حقيقي قصير** مع مخرج؛ **وقبل M0 لا تُعرض أوامر/مخرجات مزيفة** — بدلها `Target UX (planned for M0)` داخل `<details>` مع وسم صريح.
- **روابط وثائق قليلة** (5–7 مداخل لا 29)، **صورة/مخطط** واحد يفهم منه النموذج الذهني.
- **الصدق** في صندوق «Status & non-claims» أعلى الصفحة بعد الفكرة؛ هذا يبني ثقة أعلى من المبالغة.
- **مسار مساهمة** واضح: «كيف تساعد الآن» + Issues موسومة `good first issue`.
- **الترخيص مذكور** في README مع الرابط.

### 5.2 الهيكل الموصى به (ترتيب الصفحة)

1. **شعار + اسم + Tagline** (سطر واحد).
2. **شارات مختصرة:** `License: Apache-2.0` · `Docs: CC-BY-4.0` · `Status: Design Preview (v0.0.1)` · `Roadmap: M0` (وعند الكود: CI/Scorecard).
3. **الوصف (2–3 أسطر):** المشكلة + الجمهور + الحل + «local-first».
4. **Status callout** (اقتباس): «🚧 Design phase — the architecture, language spec, and schemas are written. There is no executable release yet; M0 (runnable vertical slice) is in progress.»
5. **Why Evifact?** 4 نقاط: (1) LLM يعيد اكتشاف نفس العملية كل مرة (تكلفة/تأخير/عدم حتمية)؛ (2) Evifact يشغّل قدرة مختومة محليًا بلا LLM؛ (3) إيصالات وأدلة قابلة للتدقيق؛ (4) كتابة at-most-once + سياسة/عزل بدل «ثقة عمياء».
6. **How it works** — مخطط Mermaid:
```mermaid
flowchart LR
  A[Observe<br/>browser/API/CLI] --> B[Compile<br/>Ev + IR]
  B --> C[Verify<br/>contracts · conformance]
  C --> D[Seal<br/>manifest + signature]
  D --> E[Reuse<br/>no LLM in runtime]
  E --> F[Watch<br/>drift · receipts]
  F -->|drift| B
```
7. **What's different** — جدول قصير مقابل: "LLM agents / scripts / RPA / API SDKs": أين يوجد evidence ledger، seal، capability policy، zero-LLM runtime (بلا ادعاء تفوق غير مقاس).
8. **Target UX (M0, not yet shipped)** — `<details>` يحوي مثال CLI المتوقع (ليس «مخرجًا حقيقيًا»): `evifact init` → `learn` → `verify` → `seal` → `run`؛ وبعد M0 فقط يُستبدل بـGIF/خOutput حقيقي.
9. **Design principles / Non-claims** — قائمة صريحة: no formal verification claim، no exactly-once، no prebuilt connectors for every SaaS، no LLM in deterministic runtime، writes require consent/at-most-once.
10. **Docs** — 6 روابط: `00` ما هو، `03` المعمارية، `14` لغة Ev، `16` التشغيل/التحقق، `23` الموثوقية/التكامل أو `26` آليات التكامل، `12` القرارات؛ ثم «Full index: docs/PROJECT_STRUCTURE.md».
11. **Roadmap** — M0–M4 بسطر لكل مرحلة + رابط `10`/`22`.
12. **Contributing** — DCO، ADR، `good first issue`، «راجع وثيقة/اختبر افتراضًا/أضف مثالًا».
13. **License** — Apache-2.0 للكود/الـschemas، CC-BY-4.0 للوثائق، `TRADEMARK.md` للاسم/الشعار.
14. **Acknowledgments / References** لاحقًا (مصادر معايير، مشاريع ألهمت النهج).

### 5.3 نص جاهز لأول شاشة في `README.md` (إنجليزي)

```markdown
# Evifact

**Observe once. Verify. Seal. Reuse without the LLM.**

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Docs: CC-BY-4.0](https://img.shields.io/badge/docs-CC--BY--4.0-lightgrey.svg)](LICENSE-DOCS)
[![Status: Design Preview](https://img.shields.io/badge/status-design%20preview-orange.svg)](CHANGELOG.md)

**Evifact is a local-first capability compiler and evidence ledger.** It turns real
interactions (browser, API, CLI) into verified, sealed, reusable capabilities — then
runs them deterministically **without an LLM in the runtime**, with signed receipts
you can audit.

Read in Arabic: [README.ar.md](README.ar.md)

> 🚧 **Design phase.** The architecture, Ev language, schemas, and threat model are
> written. There is no executable release yet; **M0** (runnable vertical slice) is in
> progress. See [ROADMAP.md](ROADMAP.md) and [non-claims](docs/24-llm-native-universal-layer.md).

## Why Evifact?

- **Stop paying an LLM to rediscover the same workflow.** Learn a capability once, seal it, reuse it.
- **Evidence, not vibes.** Every run can produce a signed receipt and linked evidence.
- **Local-first and small.** One Rust binary, no Node at runtime, no telemetry by default.
- **Safe by construction at the boundary.** Effects are declared; writes need consent and at-most-once handling.
```

> ملاحظة: استبدل رابط non-claims بمستند مستقر عند الإطلاق؛ لا تضع أرقامًا/قياسات لم تُقَس؛ ضع `Target UX (planned for M0)` لا مخرجًا مفبركًا.

### 5.4 `README.ar.md`
نفس الترتيب واللغة الواحدة (السعودية/فصحى تقنية مبسطة)، مع الحفاظ على المصطلحات الإنجليزية (`capability`, `evidence ledger`, `receipt`, `M0`) بين قوسين؛ لا ترجمة لأرقام/وعود مختلفة؛ رابط تبديل في الأعلى؛ اختبار روابط عربي/إنجليزي في CI.

## 6. الـHook: كيف نجذب الناس بسرعة وبصدق

### 6.1 سلّم الـHook (هرم 5 ثوانٍ → 5 دقائق)
| المستوى | الأصل | الرسالة |
|---|---|---|
| **5 ثوانٍ** | Social preview 1280×640 + عنوان README | الاسم + «Reuse without the LLM» + شكل الختم/الأدلة |
| **15 ثانية** | أول 3 أسطر + صندوق الحالة | المشكلة: LLM يستهلك توكنات ويعيد الاكتشاف؛ Evifact يشغّل قدرة مختومة محليًا |
| **60 ثانية** | GIF/asciinema قصير (بعد M0) + المخطط | `learn → verify → seal → run` مع إيصال/أدلة ظاهرة |
| **5 دقائق** | Why/What's different/Principles + روابط `03`/`14`/`16` | النموذج الذهني، الحدود، والأدلة |
| **30 دقيقة** | وثائق `23`/`26`/`27` + ADRs | العمق الهندسي والصدق |

### 6.2 أمثلة Hook جاهزة (عناوين/جُمل)
- **الخطاف الأساسي:** «Your agent learns a workflow once. Evifact seals it so it can run again without the LLM.»
- **Show HN:** `Show HN: Evifact – local-first capability compiler with signed evidence receipts (design preview)`
- **منشور تقني:** «Why we put an evidence ledger under every agent capability (and what we refuse to claim)»
- **عربي:** «لا تجعل الـLLM يعيد اكتشاف نفس العملية كل مرة: Evifact يحوّل التفاعل إلى قدرة مختومة مع إيصال قابل للتدقيق — محليًا وبلا LLM في التشغيل.»

### 6.3 Proof assets قبل الإطلاق (لا تُفبرك)
- لوجو/بانر/Architecture SVG + social preview.
- بعد M0: GIF 20–30 ثانية (أو asciinema + صورة) يُظهر `init→learn→verify→seal→run` على fixture محلي، مع إيصال مختوم؛ **لا** يُظهر بيانات حقيقية/جلسات.
- صفحة «Non-claims» بارزة؛ قياس واحد صادق أفضل من عشرة شعارات.
- عند أول قياس: جدول قبل/بعد (توكنات/زمن/نجاح مع Wilson LB95 والمنهجية) بلا تضخيم.

### 6.4 تسلسل الإطلاق
1. **الآن:** إنشاء design preview (عام أو خاص)، إعداد الملفات، حماية `main`، 3–5 Issues بذرة (`good first issue` + RFC واحد + دعوة لمراجعة نموذج التهديد)، Discussions.
2. **M0:** وسم `v0.1.0` + Release Notes + GIF + تحديث README (إزالة صندوق «لا كود» وإضافة التثبيت الحقيقي) ثم إعلان.
3. **قنوات:** Show HN (بصدق وشفافية عن الحالة)، r/rust، مجتمعات MCP/الوكلاء، مجتمعات عربية تقنية، X/LinkedIn؛ رسالة واحدة موجهة لكل قناة بلا نسخ أعمى.
4. **ما بعد الإطلاق:** بيلوتات مع `pilot-scorecard`، دراسات حالة، ثم الريجستري؛ لا «enterprise-ready» قبل بيانات.

**ممنوع:** شراء نجوم/تفاعل، حسابات وهمية، ادعاء «صفر أخطاء» أو «يدعم كل SaaS»، إخفاء أن الكود غير جاهز.

## 7. دروس المشاريع الناجحة (ما يُنسخ وما لا يُنسخ)

| النمط الناجح | نماذج | كيف نطبقه |
|---|---|---|
| جملة واحدة + جمهور محدد | ripgrep، uv، Tailscale | `Local-first capability compiler + evidence ledger…` في أول سطر |
| نجاح أول في أقل من دقيقة | uv، Playwright | عند M0: أمر واحد/tنصيب واحد + مثال يعمل على fixture محلي |
| النموذج الذهني صورة | Temporal، Kubernetes | مخطط Observe→Compile→Verify→Seal→Reuse |
| الوثائق منتج | Stripe، Rust Book | `docs/` مصدر واحد + `verify-docs` في CI + README قصير |
| الصدق والحدود | Sigstore/TUF (نموذج تهديد) | صندوق Non-claims + `SECURITY.md` + ADRs |
| الترخيص والصحة المجتمعية | مشاريع Apache-2.0/Rust | Apache-2.0 + DCO + CoC + templates + Scorecard |
| إيقاع إصدارات واضح | بحسب المشاريع | SemVer + CHANGELOG + Releases + Roadmap مُحدَّث |
| مجتمع بلا احتكاك | GitHub Discussions | قوالب Issues + `good first issue` + ردود best-effort |
| جودة بصرية | Linear/Supabase | Social preview/لوجو/README نظيفان — لا مظهر «مشروع تجريبي» |
| **ما لا يُنسخ** | ضجيج ميزات/أرقام غير مقاسة/وعود timeline صارمة | نرفضه: قياسات موثقة ووعود محدودة |

## 8. إعدادات GitHub عند الإنشاء (قائمة تنفيذ)

### 8.1 عام
- [ ] Public، Default branch `main`، Description/Topics/Website/Social preview (1280×640، <1MB).
- [ ] Discussions مفعّل (Q&A, Ideas/RFC, Show and tell)؛ Wiki **مغلق** (المصدر `docs/`).
- [ ] Issues مفعّل + قوالب بأربعة نماذج + `config.yml` يوجه الأمان إلى Security Advisories.
- [ ] Releases/Tags + Milestones (M0–M4) + Labels (`good first issue`, `docs`, `security`, `adr`, `m0`, `needs-triage`).
- [ ] `CODEOWNERS`؛ `AGENTS.md`؛ `.editorconfig`؛ `.gitattributes` (LF, linguist).

### 8.2 الحماية (Branch Protection/Rulesets)
- [ ] `main`: PR إلزامي + مراجعة واحدة + Status checks (`docs-verify`) + Linear history + منع force-push + منع حذف + حل المحادثات؛ Merge: Squash (أو Rebase مع DCO).
- [ ] Tags `v*` محمية؛ `release` Environment بمراجع إلزامي عند الكود.
- [ ] DCO check workflow (يسقط commits بلا `Signed-off-by`).
- [ ] Auto-delete head branches بعد الدمج.

### 8.3 الأمان والجودة
- [ ] Private vulnerability reporting مفعّل؛ Dependabot alerts + updates؛ Secret scanning + Push protection.
- [ ] `docs-verify` workflow (يشغّل `scripts/verify-docs.mjs`) على كل PR؛ فحص روابط Markdown؛ فحص UTF-8.
- [ ] `license-check` (SPDX headers/`cargo-deny` عند الكود) + `dependency-review-action`.
- [ ] OpenSSF Scorecard workflow (صلاحيات `security-events: write` فقط، Actions مثبتة بـSHA).
- [ ] عند الكود: CodeQL/Rust lint + tests محلية فقط + artifact attestations (SLSA provenance) في الإصدار.
- [ ] مبدأ أقل صلاحية في كل Workflow (`permissions: contents: read` افتراضيًا).

### 8.4 الإصدارات
- [ ] `CHANGELOG.md` + GitHub Releases؛ وسوم: `v0.0.1-design-preview` الآن (اختياري)، `v0.1.0` عند M0؛ لا وسوم كاذبة.
- [ ] Release notes: ما تغير/كيف تجرب/حدود/بصمة/تحقق.
- [ ] GitHub Pages لاحقًا لصفحة/وثائق ثابتة؛ ليس شرطًا للإطلاق الأول.

## 9. أول Issues/Milestones للإطلاق (3–5 بذور)

| العنوان | النوع | لماذا يجذب |
|---|---|---|
| `M0: local loopback HTTP read fixture (learn → verify → seal → run)` | Milestone/Issue | هدف أول قابل للتجربة |
| `RFC: receipt & evidence chain format (JCS + Ed25519 + Merkle)` | design_rfc | يدعو مراجعين تقنيين |
| `Threat model review: map OWASP ASI01–ASI10 to Evifact controls` | docs/security | خبير أمني يساهم بسرعة |
| `Add examples for Evifact language (Ev) programs` | good first issue | مساهمة صغيرة واضحة |
| `Translate core README/docs to English (or review Arabic translation)` | good first issue | مشاركة مجتمعية بلا كود |

> قبل M0، اجعل «كيف تساعد» = مراجعة تصميم/ADR/نموذج تهديد/ترجمة/سكيما tests — لا تُطلب PRs لكود غير محدد.

## 10. معايير جاهزية الإطلاق (Definition of Ready)

- [ ] `README.md` + `README.ar.md` + `LICENSE` + `LICENSE-DOCS` + `TRADEMARK.md` + `CONTRIBUTING` + `CoC` + `SECURITY` + `GOVERNANCE` + `SUPPORT` + `CHANGELOG` + `ROADMAP` + `AGENTS.md`.
- [ ] `scripts/verify-docs.mjs` داخل المستودع ويعمل في CI (لا سكربت في temp).
- [ ] social preview 1280×640 + لوجو/مخطط + Topics ≤20 + وصف ≤120 حرفًا للمقدمة.
- [ ] حماية `main` + DCO + Security advisories + Issue templates + 3–5 Issues بذرة + Discussions.
- [ ] لا وعود/أرقام/مخرجات غير مقاسة؛ «Target UX (planned for M0)» موسومة؛ Non-claims ظاهرة.
- [ ] فحص اسم/نطاق/علامة (المستودع `evifact` تحت نطاقك)؛ لا تعارض مربك مع `valymirauta/Evifact`.
- [ ] عند M0: Demo حقيقي/Release `v0.1.0`/Quickstart مُختبر على جهاز نظيف.

## 11. المخاطر والحدود

- **اسم مأخوذ مسبقًا في مجال آخر** (`valymirauta/Evifact`): لا يمنع الاستخدام لكن يتطلب تمييزًا وفحص علامة/دومين؛ لا تُدّعِ ملكية الاسم عالميًا.
- **مستودع وثائقي بلا كود قد لا يجذب نجومًا بسرعة:** طبيعي؛ الجذب الحقيقي عند M0 مع Demo؛ لا تفبرك ضجيجًا.
- **تأجيل الإطلاق حتى «الكمال»:** فخ؛ الإطلاق الأولي بصدق + تحديث مع M0 أفضل.
- **تعارض ترخيص الوثائق/الكود:** يجب توضيح النطاق في README وCONTRIBUTING وترويسات SPDX وتجنب الملفات المختلطة.
- **الترجمة العربية تتخلف:** اجعل `README.ar.md` قصيرًا ومُحدَّثًا مع كل تغيير للـHook؛ الوثائق العربية تبقى المصدر التخطيطي حاليًا.
- **الاحتراق/الإشراف:** ابدأ بمشرف واحد + أتمتة (CI/قوالب)؛ لا وعود SLA؛ `GOVERNANCE.md` يوضح التوسع.
- **قانوني/علامة:** راجع محاميًا قبل الإطلاق العام وأي ادعاء CRA/AI Act/GDPR؛ لا شهادات تسويقية.

## 12. المصادر

- GitHub Docs — **Classifying your repository with topics** (≤20 موضوعًا، أحرف صغيرة/أرقام/شرطات، ≤50 حرفًا): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics`.
- GitHub Docs — **Customizing your repository's social media preview** (PNG/JPG/GIF <1MB؛ 640×320 أدنى و1280×640 أفضل): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview`.
- GitHub Docs — **Repository description** (حد الحقل 350 حرفًا نظريًا؛ الأفضل 40–120 للعرض — بحسب تحليلات 2026): `https://docs.github.com/`؛ مرجع تحليلي: `https://orviqa.dev/blog/github-repository-description` (ديسمبر 2026).
- **README Benchmark / 2,069 READMEs** — All Things Open (9 ديسمبر 2026): `https://allthingsopen.org/articles/github-readme-study-open-source`.
- **Open Source Documentation Checklist (أعلى 200 مستودع)** — Zeroserver (11 ديسمبر 2026): `https://zeroserver.tools/blog/open-source-documentation-guide`.
- **Google Open Source — Preparing For Release** (README + Apache-2.0 + CONTRIBUTING): `https://opensource.google/documentation/reference/releasing/preparing`.
- **Apache License 2.0**: `https://www.apache.org/licenses/LICENSE-2.0`؛ **CC-BY-4.0**: `https://creativecommons.org/licenses/by/4.0/`؛ **Contributor Covenant 2.1**: `https://www.contributor-covenant.org/version/2/1/code_of_conduct/`؛ **DCO**: `https://developercertificate.org/`.
- **OpenSSF Scorecard**: `https://github.com/ossf/scorecard`؛ **SLSA 1.1** (إصدار الإصدار): `https://slsa.dev/spec/v1.1/`.
- **فحص اسم GitHub (قراءة عامة، ديسمبر 2026):** `https://api.github.com/search/repositories?q=evifact+in:name` أظهر `valymirauta/Evifact` و`wangchunliu/EviFactGraph`.
- داخلية: `25` §1/§4 (ROI وقواعد التوقف)، `26` §4 (غير-الادعاءات)، `27` §1–§3 (GAP والمناسب/المرفوض)، `ADR-0037` (الشريحة العمودية)، `docs/PROJECT_STRUCTURE.md`.
