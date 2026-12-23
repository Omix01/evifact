# 31 — تقوية المستودع على الخطة المجانية: نقاط الضعف، GitHub Pages والتوثيق التلقائي، وما يجب أن يوجد ولم يوجد بعد

> **الغرض:** إغلاق أكبر ثغرات الحزمة/الخطة قبل إنشاء المستودع: **نقاط ضعف قابلة للكسر** (Actions قديمة، ملفات مجتمع ناقصة، لا بوابة CI، لا موقع وثائق)، **سياسة تبقى مجانية على GitHub Free**، **GitHub Pages مجاني + توثيق تلقائي من `docs/`** (صفر اعتماديات، RTL، بحث، `llms.txt`)، و**سجل أهم الأشياء التي يجب أن توجد وما زالت غائبة**.
> **الحالة:** ديسمبر 2026؛ قوالب ومدقّقات محلية فقط — **لم يُنشأ مستودع ولا Pages بعد**، ولم تُشغَّل workflows على GitHub. حدود المجانية من توثيق GitHub بتاريخ التحقق وليست ضمانًا أبديًا.
> **العلاقة:** يكمّل `28`/`29`/`30`، ويفعّل `ADR-0050`؛ لا يخالف `ADR-0037` (لا ميزات قبل الشريحة العمودية) — كل الإضافات هنا **بنية مستودع وتوثيق** لا كود منتج.

## 0. الحقائق التي نبني عليها (متحقَّق منها ديسمبر 2026)

- **GitHub Pages مجاني للمستودعات العامة** على GitHub Free (وللخاصة على Pro/Team/Enterprise)؛ للاستخدام غير التجاري/غير المتجر الإلكتروني/غير SaaS. حدّث التوثيق: `https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages` و`https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits`.
- **حدود Pages:** حجم الموقع المنشور ≤ **1 GB**؛ حد نطاق ترددي **لين** ~**100 GB/شهر**؛ مهلة النشر **10 دقائق**؛ حد بناء **لين** 10/ساعة من الفرع، **ولا حد بناء مع workflow مخصص** (نستخدم `actions/deploy-pages`). مصدر: صفحة Limits أعلاه.
- **Actions على public runners مجانية ولا تخصم من الدقائق المضمّنة** (توثيق الفوترة، كما في `30` §2.1). المستودع الخاص قد يستهلك دقائق/فوترة.
- **إجراءات GitHub الرسمية الحالية (ديسمبر 2026):** `actions/checkout@v7`، `actions/setup-node@v7`، `actions/configure-pages@v6`، `actions/upload-pages-artifact@v5`، `actions/deploy-pages@v5` (النسخ الأقدم كانت مبنية على Node 20 الذي تقاعده GitHub من الـrunners). تبقى **التثبيت على commit SHA** إلزاميًا قبل التفعيل.
- **إعداد Pages المخصص يتطلب**: `Settings → Pages → Source = GitHub Actions`، صلاحيات `pages: write` + `id-token: write` (على job النشر فقط)، وبيئة `github-pages`، و`needs` بين البناء والنشر. مصدر: `https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages`.
- **`upload-pages-artifact` من v4 يستبعد الملفات المخفية** افتراضيًا؛ نمرّر `include-hidden-files: true` للحفاظ على `.nojekyll` (إن لزم) والملفات المخفية.

## 1. نقاط الضعف التي وُجدت (وكيف عُولجت)

| المعرف | الضعف | الأثر | العلاج في هذه الدفعة | الحالة |
|---|---|---|---|---|
| **W31-01** | لا موقع وثائق منشور؛ المستخدم يجب أن يقرأ Markdown خامًا على GitHub | اكتشاف وصفر قيمة للخطة المجانية | `scripts/build-pages.mjs` + `workflows/pages.yml` | **مُعالج في الحزمة** (يُفعَّل من Settings) |
| **W31-02** | التوثيق يدوي بالكامل (فهرس README وروابط) | نسيان وثائق جديدة/روابط مكسورة | المولّد يقرأ `README.md` + كل `docs/*.md` تلقائيًا ويبني التنقل والبحث و`llms.txt`؛ `verify-docs.mjs` يفحص الروابط الداخلية | **مُعالج في الحزمة** |
| **W31-03** | workflows تستخدم `actions/checkout@v4` و`setup-node@v4` (Node 20) | فشل محتمل على runners حديثة | حُدّثت إجراءات GitHub الرسمية إلى v7 وPages إلى v6/v5/v5 | **مُعالج** (تبقى SHA) |
| **W31-04** | ملفات المجتمع اليوم-0 غير موجودة في الحزمة (CONTRIBUTING/SECURITY/CoC/TRADEMARK/.gitignore) | repo غير مكتمل، لا مسار إبلاغ أمني | أُضيفت قوالب جاهزة للنسخ (مع placeholders جهة الاتصال) | **مُعالج في الحزمة** |
| **W31-05** | لا workflow لبوابة الكود (`ci-gate`) في الحزمة | لا فحص بناء/اختبار عند M0 | `workflows/ci.yml` يتخطى بأمان حتى يوجد `Cargo.toml`/`package.json` | **مُعالج في الحزمة** |
| **W31-06** | خطر منح `pages: write`/`id-token: write` لكل الـworkflow | توسيع صلاحيات غير ضروري | فصل `build` (contents: read) عن `deploy` (pages/id-token فقط) + بيئة `github-pages` | **مُعالج** |
| **W31-07** | خطر خروج المستخدم عن المجانية: repo خاص، runners أكبر، خدمات مدفوعة | فواتير غير متوقعة | سياسة §2: public + standard runners + لا خدمة خارجية في البوابة؛ لا runners أكبر/paid apps | **مُعالج كسياسة** |
| **W31-08** | إجراءات/خدمات قديمة أو غير مثبتة SHA | مخاطر سلسلة توريد وفشل | المدقّق يحذّر من استخدامات Actions غير مثبتة بـSHA؛ التوثيق يطلب SHA؛ Dependabot يحدّث | **مفتوح مقصود** |
| **W31-09** | لا بحث/تنقل في الوثائق (~33 ملفًا) | صعوبة الاستخدام | موقع ثابت بفهرس جانبي + بحث عميل من `search-index.json` + وضع داكن + RTL | **مُعالج في الحزمة** |
| **W31-10** | لا `.gitignore`؛ خطر إدخال `target/`/`node_modules/`/`_site/`/أسرار | تضخيم المستودع وتعريض أسرار | `.gitignore` جاهز (Rust/Node/Evifact/Secrets/Editors) | **مُعالج في الحزمة** |
| **W31-11** | موقع ثابت بلا `llms.txt`/مدخل للوكلاء | فرصة ضائعة للمنتج AI-native | المولّد يكتب `_site/llms.txt` (عناوين + روابط نسبية) | **مُعالج في الحزمة** |
| **W31-12** | `README.ar.md` و`ROADMAP.md` و`LICENSE` الفعلية غير مولّدة | نقص هوية/قانوني عند الإطلاق | موثّق في §4 كأولووية P0 قبل الإطلاق؛ النصوص في `28` | **مفتوح** |
| **W31-13** | `CODE_OF_CONDUCT` يحتاج بريدًا حقيقيًا؛ `SECURITY` يحتاج مستودعًا حقيقيًا | قوالب بلا جهة اتصال | placeholders واضحة `hassan02939@gmail.com` و`Omix01/evifact` | **مفتوح مقصود** |
| **W31-14** | لا فحص لـ`actionlint`/`zizmor` ولا تحقق YAML كامل | أخطاء workflows محتملة | مذكور في `30`/GAP؛ يُضاف عند أول تشغيل حقيقي | **مفتوح** |
| **W31-15** | المولّد Markdown مبسّط (ليس CommonMark كاملًا) | بعض Markdown المتقدم قد لا يُعرض | يكفي للوثائق الحالية (عناوين/جداول/قوائم/كود/اقتباس/روابط)؛ `verify-docs` يفحص الروابط؛ يُستبدل لاحقًا إن لزم | **حدّ معروف** |
| **W31-16** | لا قياس لاستهلاك Pages/Actions ولا تنبيه اقتراب 1 GB/100 GB | تجاوز حدود لينة مستقبلًا | مستودع نصي صغير (<10 MB متوقع) والصور/الفيديو تُستبعد من git؛ مراجعة ربع سنوية | **مفتوح بطبيعته** |
| **W31-17** | لا API reference/أمثلة تشغيل حقيقية بعد (لا كود) | الموقع يوثّق خطة لا منتجًا | متعمد وفق `ADR-0037`؛ عند M0 تُضاف `cargo doc`/TypeDoc إلى `_site/api/` | **مؤجَّل للكود** |
| **W31-18** | `pages.yml` بلا `environment` protection rules | أي push على main ينشر | مقبول للتوثيق؛ يمكن إضافة مراجعة بيئة لاحقًا (لكنها تعطل النشر التلقائي) | **مقبول** |
| **W31-19** | بعض إجراءات الطرف الثالث (labeler/pr-title/release-please/scorecard/upload-sarif) قد يكون لها major أحدث | فشل/تحذير Node | Dependabot يحدّث؛ راجع الإصدار الحالي وقت التثبيت وثبّت SHA | **مفتوح** |
| **W31-20** | لا تغطية اختبارات/تغطية/قياسات أداء بعد | لا أرقام قيمة | `BENCHMARKS.md` وقياسات `22`/`25` عند الكود | **مؤجَّل** |

## 2. سياسة «تبقى مجانية على الخطة المجانية» (Free-Plan Guardrails)

### 2.1 قواعد ملزمة
1. **المستودع عام (public)** وتحت GitHub Free (حساب شخصي أو مؤسسة مجانية). لا تحويل إلى private في المسار المجاني.
2. **GitHub-hosted standard runners فقط** (`ubuntu-latest`)، وبلا **larger runners** أو **paid Actions** أو **Marketplace apps مدفوعة** أو بطاقة ائتمان.
3. **Pages:** مصدر GitHub Actions، موقع ثابت نقي (HTML/CSS/JS فقط)، بلا خادم/قاعدة بيانات/دوال؛ حجم `_site` صغير (كيلوبايتات) وليس >1 GB.
4. **لا خدمة خارجية في بوابة الدمج الحرجة**: كل الفحوص المطلوبة (docs-verify، dco، pr-title، ci-gate) تعمل عبر Actions عديمة الحالة/محلية. الخدمات المجتمعية (Codecov/SonarQube/Renovate/pre-commit.ci) اختيارية وقابلة للإطفاء.
5. **لا تكرار للـworkflows الثقيلة**: لا Cron كل 5 دقائق؛ lychee أسبوعي؛ Scorecard أسبوعي/على main؛ Stale غير مفعّل افتراضيًا.
6. **حماية الاستهلاك**: `concurrency` مع `cancel-in-progress` لكل workflow PR؛ `docs-verify` سريع؛ لا بناء Rust على PRs للوثائق فقط (عند الكود استخدم `paths` filters).
7. **مراقبة دورية (ربع سنوية):** حجم المستودع/الموقع، حالة Pages، استهلاك Actions، مراجعة إجراءات/بوتات، هل بقيت شروط المجانية كما هي.
8. **الأصول الثقيلة** (فيديو/GIF كبير/أرشيفات) تُخزَّن في Releases أو خارج git، لا في `docs/`.

### 2.2 ما الذي يكسر المجانية أو يفاجئك؟
| السبب | الأثر | الحكم |
|---|---|---|
| تحويل repo إلى private | Actions تُخصم من الدقائق المضمّنة/تتجاوز؛ Pages يتوقف؛ GHAS يتطلب ترخيصًا | **ممنوع في المسار المجاني** |
| Larger runners / GitHub-hosted GPU | فوترة | **ممنوع** |
| Pages >1 GB أو 100 GB/شهر (لين) | تقييد/إيقاف مؤقت | مستبعد بحجم الوثائق؛ راقب |
| Pages للاستخدام التجاري/متجر/SaaS | يخالف شروط استخدام Pages | الموقع توثيق مشروع فقط |
| Custom domain | النطاق نفسه مدفوع خارج GitHub | اختياري لاحقًا؛ ليس مطلوبًا |
| Codespaces/Copilot/Actions Minutes خاصة | مدفوعة/محدودة | غير مطلوبة للمسار |

## 3. GitHub Pages والتوثيق التلقائي

### 3.1 كيف يعمل
```
README.md + docs/*.md ──(scripts/build-pages.mjs، صفر اعتماديات)──► _site/
  ├─ index.html (README)
  ├─ docs/<name>.html (كل docs/*.md تلقائيًا)
  ├─ docs/PROJECT_STRUCTURE.html …
  ├─ assets/style.css (RTL + وضع داكن + جداول قابلة للتمرير)
  ├─ assets/search.js + search-index.json (بحث محلي بلا خادم)
  ├─ llms.txt (فهرس للوكلاء/المحركات: العناوين + الروابط)
  ├─ .nojekyll + robots.txt (+ sitemap.xml عند ضبط SITE_URL)
```
- **`pages.yml`:** على `push` إلى `main` أو يدويًا؛ job البناء يقرأ فقط (`contents: read`) ويشغّل `node scripts/build-pages.mjs`؛ job النشر (`needs: build`) يملك `pages: write` و`id-token: write` فقط وببيئة `github-pages`. لا خطوات خارجية مدفوعة.
- **إضافة وثيقة جديدة = رفع `docs/NN-*.md` فقط**؛ تظهر تلقائيًا في الشريط الجانبي والبحث و`llms.txt` والموقع.
- **“Auto-document” عمليًا:** الموقع هو مرآة تلقائية لمصادر Markdown؛ لا نولّد وثائق من الكود بعد (لا كود). عند M0 نضيف توليد API (`cargo doc`/TypeDoc) داخل نفس `_site/api/` مع الحفاظ على الصفر اعتماديات.

### 3.2 التفعيل مرة واحدة (يدوي)
1. أنشئ المستودع العام وادفع الملفات (بعد استبدال placeholders وتثبيت SHA).
2. `Settings → Pages → Build and deployment → Source = GitHub Actions`.
3. ادفع إلى `main` أو شغّل `pages` يدويًا؛ الرابط غالبًا `https://<owner>.github.io/evifact/` (أو `<owner>.github.io` إن كان repo اسمه `<owner>.github.io`).
4. تحقق من `_site/index.html` والبحث وفتح صفحة عربية/جدول؛ أضف `SITE_URL` اختياريًا لتوليد `sitemap.xml`.
5. لا تفعّل “Deploy from a branch” بالتوازي مع workflow (تجنب نشرين متعارضين).

### 3.3 الخصوصية والحدود
- **بلا CDN/خطوط/تحليلات خارجية**: CSS/JS مدمجان محليًا؛ لا تتبّع ولا كوكيز.
- الصفحات ثابتة؛ البحث يجري في متصفح الزائر عبر `search-index.json`.
- المولّد مبسّط ولا يدعم كل امتدادات CommonMark (مثل HTML الخام المعقد)؛ الوثائق الحالية مدعومة (عناوين/جداول/قوائم/كود/اقتباسات/روابط/عريض).
- لا يعرض ملفات `templates/`/`specs/` كصفحات؛ الروابط إليها تُحوَّل إلى GitHub (`blob/main/...`) عبر `GITHUB_REPOSITORY` تلقائيًا في Actions.

## 4. الأهم: ما يجب أن يوجد وما زال غائبًا (مرتّب بالأولوية)

### 4.1 موجود الآن في الحزمة (جاهز للنسخ)
README، تراخيص (خطة `28`)، PR/Issue templates، labels/labeler/dependabot، workflows (docs-verify/dco/pr-title/labeler/scorecard/release-please/welcome/dependency-review/typos/lychee/pages/ci)، مدقّقان محليان، مولّد موقع، **CONTRIBUTING، SECURITY، CODE_OF_CONDUCT، TRADEMARK، `.gitignore`**، release configs، markdownlint/editorconfig.

### 4.2 غائب ويجب إنشاؤه (P0 قبل الإطلاق العام)
| # | العنصر | لماذا مهم | أين/كيف |
|---|---|---|---|
| 1 | **إنشاء المستودع العام فعليًا** + وضعه تحت `Omix01` (أو المالك) | لا شيء يعمل قبل ذلك | GitHub UI/CLI؛ ثم تطبيق `29` §1 |
| 2 | **`LICENSE` (Apache-2.0) + `LICENSE-docs` أو بيان CC-BY-4.0 + `README.ar.md` + `ROADMAP.md`** | ادعاء الترخيص بلا ملف غير مكتمل؛ الجمهور العربي | نصوص `28` جاهزة تقريبًا؛ انسخها إلى الجذر |
| 3 | **تثبيت كل Action على commit SHA** | أمان سلسلة التوريد ومنع الفشل | `pinact`/Dependabot؛ كل تحذيرات SHA الحالية (المدقّق يعدّها) |
| 4 | **استبدال placeholders** (`Omix01/evifact`، `@Omix01`، `hassan02939@gmail.com`) | روابط الأمان/أكواد المالك/السلوك معطلة | قبل أول push |
| 5 | **صورة Social Preview 1280×640 + Topics + وصف** | أول انطباع | `28` §2/§3 |
| 6 | **Milestones M0–M4 + Project Board + Discussions + 3–5 Issues بذرة (`good first issue`)** | يوجّه المساهمين ويثبت الجدية | `29` §3.4–3.6 |
| 7 | **تفعيل Pages (Source=GitHub Actions) + التحقق من النشر** | القيمة الإضافية للخطة المجانية | §3.2 |
| 8 | **ملفات مجتمع حقيقية غير placeholder** (بريد CoC، سياسة SECURITY مرتبطة بـrepo) | الثقة والامتثال الأساسي | بعد إنشاء المستودع |
| 9 | **Seed `LICENSE` SPDX headers/README لقطات حقيقية** لاحقًا | الاتساق القانوني | عند الكود |

### 4.3 غائب لكنه مؤجَّل عمدًا (P1/P2 بعد M0)
| # | العنصر | متى |
|---|---|---|
| 1 | `actionlint`/`zizmor` في CI + كشف YAML كامل | الموجة 1 |
| 2 | مزامنة `labels.yml` يدويًا/بـ`gh` (أو Action كتابة عند الحاجة) | الموجة 0 |
| 3 | `ci-gate` فعّال ببناء/اختبار Rust/TS + `cargo-deny/audit/semver-checks/mutants` | M0 |
| 4 | `CODEQL` + `dependency review` + attestations + `release-please` | M0 |
| 5 | `cargo doc`/TypeDoc داخل `_site/api/` + أمثلة/عرض حي | M0 |
| 6 | Benchmarks/`BENCHMARKS.md` وأرقام قيمة/أداء موثقة | M0/M4 |
| 7 | `README.ar.md` متزامن تلقائيًا مع README الإنجليزي | بعد الإطلاق |
| 8 | خطة نسخ احتياطي/ترحيل للوثائق ومراجعة روابط دورية | الموجة 2 |
| 9 | تغطية/Codecov/SonarQube/Harden-Runner اختيارية بموافقة | الموجة 2 |
| 10 | `.well-known/security.txt` (اختياري) | بعد الاستقرار |

### 4.4 ما لا يجب أن يوجد (يبقى مرفوضًا)
خدمات مدفوعة في المسار الحرج؛ بوتات LLM سحابية افتراضية؛ auto-merge للبشر/major؛ `pull_request_target` مع checkout؛ أسرار في git؛ خوادم/قواعد بيانات للموقع؛ تتبّع/تحليلات خارجية؛ نجوم/ضجيج.

## 5. ما أُضيف في هذه الدفعة

| الملف في `templates/github/` | الوجهة | الغرض |
|---|---|---|
| `scripts/build-pages.mjs` | `scripts/build-pages.mjs` | مولّد موقع ثابت صفر اعتماديات (RTL، بحث، llms.txt) |
| `workflows/pages.yml` | `.github/workflows/pages.yml` | نشر GitHub Pages مجاني بأقل صلاحيات |
| `workflows/ci.yml` | `.github/workflows/ci.yml` | بوابة كود M0 تتخطى بأمان قبل وجود Cargo/package |
| `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `TRADEMARK.md` | جذر المستودع | ملفات المجتمع/الأمان/العلامة |
| `.gitignore` | `.gitignore` | منع `target/`/`node_modules/`/`_site/`/أسرار |
| تحديث workflows | `.github/workflows/` | `checkout@v7`/`setup-node@v7` للإجراءات الرسمية |

## 6. التحقق
- `node templates/github/scripts/verify-docs.mjs` (روابط داخلية + JSON).
- `node templates/github/scripts/validate-github-kit.mjs` (نماذج Issues + صلاحيات workflows + منع `pull_request_target`+checkout + تحذيرات SHA/placeholder).
- تشغيل المولّد محليًا: `node templates/github/scripts/build-pages.mjs` ثم فتح `_site/index.html` (يُنشئ 33 صفحة + بحث + `llms.txt`).
- **ما لم يُتحقق منه:** النشر الفعلي على Pages، تشغيل workflows على GitHub، استهلاك حقيقي للحدود، ولقطات المتصفح — لا تُدَّعى.

## 7. المصادر
- GitHub Docs — **What is GitHub Pages?**: `https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages`
- GitHub Docs — **GitHub Pages limits**: `https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits`
- GitHub Docs — **Using custom workflows with GitHub Pages**: `https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages`
- GitHub Docs — **Deploying your website automatically**: `https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically`
- `actions/upload-pages-artifact` releases (v4 dotfile behavior، v5 include-hidden-files): `https://github.com/actions/upload-pages-artifact/releases`
- `actions/deploy-pages`: `https://github.com/actions/deploy-pages`؛ `actions/configure-pages`: `https://github.com/actions/configure-pages`
- GitHub Docs — **Actions billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`
- داخلية: `28`، `29`، `30`، `12` (ADR-0050)، `templates/github/`.

> **ملاحظة:** لا يمكن ضمان «مجاني للأبد» قانونيًا؛ نضمن تصميمًا لا يحتاج أي ميزة مدفوعة للعمل، ونتحقق من الشروط دوريًا. إن غيّر GitHub شروط Pages/Actions فالمسار البديل هو استمرار المصادر Markdown في المستودع (الموقع مجرد مرآة مولّدة يمكن إعادة نشرها على أي مستضيف ثابت).
