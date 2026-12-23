# 30 — المعايير والتحقق منها للـPRs والـIssues والمستودع: مصفوفة الفحوص، البوتات المجانية، وسجل الفجوات

> **الغرض:** الإجابة عن ثلاثة أسئلة قبل إنشاء المستودع: (1) **أي معايير** نلتزم بها لكل نوع مساهمة وكيف **نتحقق آليًا** منها؛ (2) أي **بوتات/خدمات مجانية** تستحق الإضافة للمستودع العام بلا تكلفة وبلا مخاطر خصوصية أو ضجيج؛ (3) **ما الفجوات والأخطاء** في الحزمة الحالية `templates/github/` وما يُصلَح الآن وما يُؤجَّل.
> **الحالة:** ديسمبر 2026؛ **خطة + قوالب + مدقّق محلي فقط** — لا مستودع GitHub منشأ بعد، ولا فحوص CI شُغّلت فعليًا على GitHub. كل ما يوصف بأنه «مجاني» هو شرط موثَّق من المزوّد بتاريخ التحقق، وليس وعدًا أبديًا.
> **العلاقة:** يكمّل `28` (الهوية والإطلاق) و`29` (الإعدادات/البوتات/القوالب)، ويفعّل `ADR-0049`؛ يربط القوالب بمعايير `17`/`19`/`23`/`25`/`26`.

## 0. القاعدة الصادقة: لا يوجد «مجاني للأبد بلا أي مشكلة»

1. **«مجاني للأبد» ليس مصطلحًا تعاقديًا موحدًا**: GitHub يقدّم بعض الميزات مجانًا للمستودعات العامة، ومزوّد مثل `pre-commit.ci` يكتب «always free for open source repositories» على صفحته، وآخرون يقدّمون طبقة مجتمعية. قد تتغير الشروط أو الحدود؛ لذلك نلتزم بقاعدة: **لا نعتمد على خدمة خارجية في بوابة الدمج الحرجة**، وأي خدمة خارجية تُضاف optional ولها زر إيقاف.
2. **«بلا أي مشكلة» مستحيل**؛ البديل: تقليل المخاطر إلى حد مقبول عبر:
   - تفضيل **GitHub الأصلي** ثم **Actions عديمة الحالة** (لا حساب خارجي، لا توكن إضافي، لا رفع كود).
   - أقل صلاحيات (`contents: read` افتراضيًا)، منع `pull_request_target` مع checkout لكود PR، تثبيت كل Action على **commit SHA**.
   - لا بوتات ترسل الكود لطرف ثالث افتراضيًا (مراجعة LLM/تحليل سحابي اختياري بموافقة صريحة).
   - كل بوت له **مالك وزر إيقاف ومقياس أثر**؛ إن زاد الضجيج يُطفأ.
3. **المستودع عام (public)** شرط لمعظم المجاني؛ إذا تحوّل لخاص فقد تُطبَّق فواتير/حدود مختلفة (خاصة GitHub Actions وميزات الأمان).
4. **التثبيت الفعلي للـActions**: القوالب تستخدم وسوم `@vN` للقراءة فقط؛ المدقّق يحذّر منها حتى تُستبدل بـSHA كامل من الإصدار الحالي وقت الإنشاء.

## 1. المعايير والتحقق: مصفوفة لكل نوع مساهمة

**مستويات التنفيذ في هذا الجدول:**
- **جاهز في الحزمة** = الملف موجود في `templates/github/` ويمرّ المدقّق المحلي.
- **مطلوب عند الإنشاء** = إعداد GitHub يدوي من `29` §1 لا يُخزَّن في المستودع.
- **عند الكود (M0)** = يُفعَّل مع أول كود Rust/TS.
- **مستهدف** = مواصفة مخططة في `17`/`23` وليست منفَّذة بعد.

| المجال | المعيار/القاعدة | الفحص الآلي | البوابة البشرية | المستوى |
|---|---|---|---|---|
| **عنوان PR** | Conventional Commits 1.0.0 (`type(scope): subject`، subject يبدأ بحرف صغير) | `workflows/pr-title.yml` (`amannn/action-semantic-pull-request`) + `pr-title` status check | مراجعة المشرف؛ لأن Squash title يصبح رسالة الـcommit | **جاهز في الحزمة** (يتطلب SHA) |
| **توقيع DCO** | Developer Certificate of Origin 1.1: كل commit يحمل `Signed-off-by: Name <email>` (`git commit -s`) | `workflows/dco.yml` (bash داخل المستودع، بلا Action خارجي) | عند الخلاف في الـsquash commit النهائي | **جاهز في الحزمة** |
| **وصف PR وأدلة التحقق** | قالب PR: What/Why، Type، Scope، Verification (لا ادعاء فحص غير منفَّذ)، Risk/Rollback، Checklist | لا فحص آلي كامل؛ يمكن لاحقًا فحص وجود أقسام | مراجعة المشرف؛ القالب يقلل الأسئلة | **جاهز في الحزمة** |
| **نماذج Issues** | GitHub Issue Forms YAML: مفاتيح مسموحة، `name`/`description`/`body`، `id` فريد، عناصر `input/textarea/dropdown/checkboxes/markdown/upload`، `required: true|false`، labels معرّفة، `config.yml` بـ`blank_issues_enabled` وروابط HTTPS | `scripts/validate-github-kit.mjs` (مدقّق محلي صفري الاعتماديات) + فتح Issue تجريبي قبل الإطلاق | مراجعة `needs-triage`؛ اكتمال التقرير يقاس | **جاهز في الحزمة** |
| **وسوم المسار** | `labels.yml` هو المصدر؛ `labeler.yml` يستخدم **نفس** الأسماء (Type/Action/Area canonical) | المدقّق يرفض أي وسم في `labeler.yml` غير موجود في `labels.yml` | وسم بشري للحالة/الأولوية | **جاهز في الحزمة** (أُصلح تعارض أسماء) |
| **أمان Workflows** | أقل صلاحيات، لا `write-all`، لا `pull_request_target` مع checkout لكود PR، تثبيت SHA، عدم وجود أسرار في YAML | المدقّق يفحص الصلاحيات و`pull_request_target` والـSHA؛ ويُنصح بإضافة `zizmor`/`actionlint` لاحقًا | مراجعة عند إضافة workflow | **جزئي** (SHA وzizmor مؤجلان) |
| **الوثائق والروابط الداخلية** | Markdown غير فارغ، لا U+FFFD، روابط نسبية تعمل (مع تجاهل كتل الكود)، صحة JSON/JSONC | `scripts/verify-docs.mjs` + `verify_evifact_plan.js` الحالي للخطة | مراجعة المحتوى | **جاهز في الحزمة** (`docs-verify.yml` يشغّل المدقّقين) |
| **فحص الروابط الخارجية** | رابط خارجي ميت أو محجوب/محدود المعدل | `workflows/lychee.yml` أسبوعيًا/عند الطلب (`lycheeverse/lychee-action`) | لا بوابة PR (لتفادي التقلب) | **جاهز اختياري** |
| **الأخطاء الإملائية** | تصحيح كلمات في الكود/الوثائق | `workflows/typos.yml` (`crate-ci/typos`) | لا | **جاهز اختياري** |
| **الأسرار** | منع دفع Tokens/مفاتيح | GitHub Secret scanning + Push protection (عام، يُفعّل من الإعدادات) + فحص بشري في القالب | مراجعة | **مطلوب عند الإنشاء** |
| **التبعيات** | تحديث وتنبيه الثغرات | Dependabot alerts/security updates + `dependabot.yml` (مجموعات أسبوعية، Actions الآن) + Dependency review (عند lockfiles) | مراجعة PRs الخاصة بالـmajor | **جزئي** (cargo/npm معلّقان) |
| **تحليل الكود** | SAST للـRust/TS | CodeQL (مجاني للمستودعات العامة) + `cargo-deny`/`cargo-audit` عند الكود | مراجعة النتائج | **عند الكود (M0)** |
| **صحة أمان المستودع** | OpenSSF Scorecard | `workflows/scorecard.yml` أسبوعيًا + على `main` | مراجعة دورية | **جاهز في الحزمة** (يتطلب SHA) |
| **الإصدارات** | Conventional Commits + SemVer + CHANGELOG | `release-please` عند الكود + وسم `v*` محمي بقاعدة | موافقة على PR الإصدار | **عند الكود (M0)** |
| **العقود/المعايير** | OpenAPI 3.1/3.2، JSON Schema 2020-12، Arazzo 1.1، AsyncAPI 3.1، CloudEvents 1.0.2، RFC 9110/9457… (كما في `23`) | اختبارات fixtures محلية G1–G13 و`ev-adapter` | مراجعة عقد | **مستهدف** (لا كود بعد) |
| **الثقة/الأدلة** | `verify-docs` للخطة؛ لاحقًا `evifact check/verify/seal` وبوابات `16`/`23` | لا شيء بعد | لا شيء بعد | **مستهدف** |

### 1.1 ما الذي يُعدّ «مطلوبًا» في Ruleset مقابل «إرشادي»؟
- **مطلوب في بوابة الدمج (حتمي وسريع):** `docs-verify` الآن؛ `dco` و`pr-title` عند تفعيلهما؛ `ci-gate` عند الكود.
- **إرشادي/دوري:** `scorecard`، `lychee`، `typos` (يمكن جعله مطلوبًا لاحقًا بعد استقراره)، `zizmor`، `cargo-mutants` الأسبوعي.
- **بشري:** مراجعة الكود/الـADR، قرار الإغلاق، الموافقة على الكتابات/الإصدار، وأي تصعيد `security`.
- **قاعدة ذهبية:** لا نضع فحصًا متقلبًا (شبكة/خدمة خارجية) كشرط دمج؛ إن احتجناه نجعله دوريًا مع تنبيه بشري.

## 2. سجل البوتات والخدمات المجانية (تحقق ديسمبر 2026)

### 2.1 GitHub الأصلي — مجاني للمستودعات العامة

| الميزة | شرط المجانية (وفق توثيق GitHub) | القيمة | ملاحظات/صلاحيات |
|---|---|---|---|
| **Actions على public runners** | Standard GitHub-hosted runners في المستودعات العامة **مجانية ولا تخصم من الدقائق المضمّنة** | تشغيل `docs-verify`/DCO/PR title/labeler/Scorecard مجانًا | المستودع العام فقط؛ الفروع الخاصة/الداخلية تُحاسب |
| **Rulesets** | متاحة للمستودعات العامة (والخاصة حسب الخطة) | منع الحذف/force-push، فحوص مطلوبة، مراجعات، حماية وسوم | تُدار من الواجهة/API؛ وضع Evaluate قبل Active |
| **Issue Forms + PR template + قوالب Issues** | مجانية | بيانات منظمة وتوجيه | يُتحقق منها محليًا بالمدقّق |
| **Secret scanning + Push protection** | للمستودعات العامة: Secret scanning مجاني؛ Push protection للمستخدمين مفعّل افتراضيًا على الدفع للمستودعات العامة، وللمستودع يُفعّل من الإعدادات | منع تسرب الأسرار | يُفعّل من Security settings |
| **Code scanning (CodeQL)** | Code scanning متاح لكل المستودعات العامة مجانًا | SAST | عند وجود كود؛ يتطلب workflow |
| **Dependency review** | متاح للمستودعات العامة | منع تبعية عالية الخطورة في PR | عند lockfiles |
| **Dependabot alerts/security updates** | مجاني (يفعّل يدويًا) | تنبيهات وتحديثات أمنية | يتطلب Dependency graph |
| **Merge queue** | متاح للمستودعات العامة المملوكة لمؤسسة (organization) | دمج آمن بالدفعات | لا حاجة لـMergify في البداية |
| **Attestations (SLSA provenance)** | متاحة للمستودعات العامة | إثبات بناء | عند أول Release ثنائي |
| **Projects / Discussions / Issues** | مجانية ضمن الخطة | تخطيط ونقاش | إعداد يدوي |

**مصادر:** GitHub Docs — Actions billing: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`؛ GitHub Advanced Security billing: `https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security`؛ Enabling secret scanning: `https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enabling-secret-scanning-for-your-repository`؛ Quickstart securing repository: `https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository`؛ Merge queue: `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/merging-a-pull-request-with-a-merge-queue`.

### 2.2 Actions/أدوات مفتوحة عديمة الحالة (لا خدمة خارجية، بلا تكلفة)

| الأداة | ما تفعله | الصلاحيات/البيانات | الضجيج | الحكم |
|---|---|---|---|---|
| **`scripts/verify-docs.mjs` + `validate-github-kit.mjs`** | فحص الوثائق/الروابط/JSON ونماذج Issues والـworkflows | `contents: read`؛ محلي | صفر | **إلزامي/مطلوب** |
| **فحص DCO بـbash** | `Signed-off-by` على كل commit | `contents: read` | صفر | **إلزامي** |
| **`amannn/action-semantic-pull-request`** | Conventional Commits على عنوان PR | `pull-requests: read` | فحص/تعليق واحد | **إلزامي** |
| **`actions/labeler`** | وسم PR حسب المسار من `labeler.yml` | `contents: read`, `pull-requests: write` | صفر تعليقات | **مستحسن** |
| **`actions/first-interaction`** | ترحيب مرة واحدة بأول Issue/PR | `issues: write`, `pull-requests: write` | تعليق واحد لكل مساهم | **اختياري لطيف** |
| **`ossf/scorecard-action`** | تقييم أمان المستودع ورفع SARIF | `security-events: write`, `id-token: write`, `contents: read`, `actions: read` | تقرير فقط | **مستحسن** |
| **`crate-ci/typos`** | تدقيق إملائي | `contents: read`؛ Action عديم الحالة | فشل/تعليق عند الخطأ فقط | **اختياري مفيد** (قالب `typos.yml`) |
| **`lycheeverse/lychee-action`** | فحص الروابط الخارجية (أحدث إصدار موثّق `v2.9.0` في 9 يوليو 2026) | `contents: read`؛ شبكة فقط | تقرير أسبوعي بلا إغلاق آلي | **اختياري مفيد** (قالب `lychee.yml`) |
| **`release-please`** | PR إصدار + CHANGELOG + وسم من Conventional Commits | `contents: write`, `pull-requests: write` (أو GitHub App) | PR إصدار واحد | **عند الكود** |
| **`zizmor` / `actionlint` / `pinact`** | تحليل ساكن لـworkflows، كشف `pull_request_target`/صلاحيات/تثبيت | عديمة الحالة | تقرير | **مستحسن عند إضافة workflows** |
| **`cargo-deny` / `cargo-audit` / `cargo-semver-checks` / `cargo-mutants`** | تراخيص/ثغرات/كسر API/جودة اختبارات Rust | عديمة الحالة (شبكة/crates) | دوري | **عند الكود** |
| **`markdownlint-cli2`** | لنت Markdown | عديم الحالة | قد يعترض على جداول/عناوين عربية طويلة | **اختياري مع إعداد مخفف** |

### 2.3 خدمات مجتمعية مجانية للمشاريع المفتوحة — **اختيارية بحذر**

| الخدمة | المجانية الموثّقة (ديسمبر 2026) | القيمة | المخاطر/الخصوصية | الحكم |
|---|---|---|---|---|
| **pre-commit.ci** | «always free for open source repositories» (صفحة التسعير)؛ الإصدارات الخاصة مدفوعة | إصلاح تلقائي للتنسيق + تحديث أسبوعي | تطبيق GitHub خارجي + صلاحية كتابة للفروع ليُصلح؛ يحتاج `.pre-commit-config.yaml` ولغات Python | **اختياري لاحقًا** (ليس افتراضيًا لأن لدينا `typos`/markdownlint) |
| **Renovate Community Cloud** | طبقة مجانية غير محدودة المستودعات العامة والخاصة؛ OSS Cloud محسّنة | تحديث تبعيات بجدولة/تجميع أقوى من Dependabot | تطبيق خارجي + صلاحيات؛ **لا يُثبَّت مع Dependabot** | **بديل لاحق** فقط عند تعقيد monorepo |
| **Codecov** | طبقة Open Source مجانية للمستودعات العامة | تقارير تغطية وتعليقات PR | رفع تقارير تغطية لخادم خارجي؛ يحتاج توكن؛ لا يجعل التغطية بوابة مبكرة | **اختياري عند الكود** |
| **SonarQube Cloud (OSS plan)** | خطة OSS مجانية لمنظمات المصادر المفتوحة: تحليل غير محدود للمستودعات العامة، فرع وPR | SAST/جودة إضافية | خدمة سحابية تستورد الكود/التحليل؛ تحتاج منظمة GitHub + إعداد خارجي | **اختياري لاحقًا** (CodeQL كافٍ افتراضيًا) |
| **StepSecurity Harden-Runner (Community)** | Community مجانًا للمستودعات العامة على GitHub-hosted runners | مراقبة خروج الشبكة في CI | يضيف خطوة/خدمة أمنية خارجية إلى الـworkflow | **اختياري بعد استقرار CI** |
| **Mergify** | مجاني لمشاريع OSS (وفرق خاصة ≤5) | Merge queue + أتمتة | يضيف تطبيقًا خارجيًا؛ **GitHub merge queue الأصلي متاح للمستودعات العامة للمؤسسات** | **لا حاجة افتراضيًا** |
| **OpenSSF Allstar** | **تطبيق Allstar المستضاف من OpenSSF أُوقف (retired)**؛ الأداة تُشغَّل بنفسك كـAction أو daemon | فرض سياسات أمان | يتطلب تشغيلًا ذاتيًا وصيانة | **مؤجَّل/ذاتي فقط** — لا تعتمد عليه كخدمة جاهزة |
| **CodeRabbit** | خطة OSS مجانية (مراجعات غير محدودة للمستودعات العامة) | مراجعة كود بالذكاء الاصطناعي | توثيقها يذكر مشاركة الكود مع OpenAI/Anthropic لأغراض المراجعة | **مرفوض افتراضيًا** (خصوصية الكود)؛ لا يُفعّل إلا بموافقة صريحة |

**مصادر:** pre-commit.ci pricing: `https://pre-commit.ci/`؛ Renovate Cloud tiers: `https://docs.mend.io/renovate/latest/mend-renovate-cloud-resource-tiers`؛ Codecov pricing: `https://about.codecov.io/pricing`؛ SonarQube Cloud subscription plans: `https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans`؛ Harden-Runner tiers: `https://docs.stepsecurity.io/github-actions/harden-runner/features-and-tiers`؛ Mergify pricing: `https://mergify.com/pricing`؛ Allstar (retired hosted app): `https://github.com/ossf/allstar`؛ CodeRabbit FAQ/privacy: `https://docs.coderabbit.ai/faq` وplans: `https://docs.coderabbit.ai/management/plans`؛ typos action docs: `https://github.com/crate-ci/typos/blob/master/docs/github-action.md`؛ lychee-action releases: `https://github.com/lycheeverse/lychee-action/releases`؛ OpenSSF Scorecard Action: `https://github.com/ossf/scorecard-action`؛ release-please: `https://github.com/googleapis/release-please-action`؛ action-semantic-pull-request: `https://github.com/amannn/action-semantic-pull-request`؛ actions/labeler: `https://github.com/actions/labeler`؛ actions/first-interaction: `https://github.com/actions/first-interaction`؛ lychee-action: `https://github.com/lycheeverse/lychee-action`.

### 2.4 الخلاصة العملية للبوتات

- **الآن (موجة 0):** GitHub الأصلي (Actions/Security/Dependabot) + `docs-verify` + DCO bash + pr-title + labeler + Scorecard + `typos.yml` (اختياري) + `lychee.yml` (أسبوعي اختياري) + `first-interaction` (اختياري).
- **عند الكود (M0):** CodeQL + dependency review + cargo-deny/audit + release-please + markdownlint + auto-merge patch/minor بعد CI أخضر (وفق `29`).
- **لاحقًا ببوابة:** pre-commit.ci، Codecov، SonarQube Cloud OSS، Harden-Runner Community، Renovate (بدل Dependabot)، Allstar ذاتي، backport، coverage.
- **مرفوض افتراضيًا:** CodeRabbit/مراجعة LLM السحابية، بوتات نجوم/ضجيج، أي بوت بصلاحية كتابة على `main`، auto-merge واسع، إغلاق آلي بالـAI.

## 3. المراجع داخل القوالب (حتى يعرف المستخدم)

أُضيفت مراجع في القوالب نفسها (وليس فقط في هذه الوثيقة):

| القالب | المرجع المضاف | الظهور للمستخدم |
|---|---|---|
| `ISSUE_TEMPLATE/bug.yml` | تعليق توثيق GitHub لصيغة Issue Forms + روابط Contributing/Security/Docs index | ظاهر في أعلى النموذج |
| `ISSUE_TEMPLATE/feature.yml` | توثيق Issue Forms + رابطا `docs/25` (بوابة القيمة) و`CONTRIBUTING.md` | ظاهر |
| `ISSUE_TEMPLATE/design_rfc.yml` | توثيق Issue Forms + رابطا `docs/12` وقالب ADR | ظاهر |
| `ISSUE_TEMPLATE/integration.yml` | توثيق Issue Forms + رابطا `docs/26` و`docs/23` | ظاهر |
| `ISSUE_TEMPLATE/docs.yml` | توثيق Issue Forms + فهرس الوثائق و`docs/17` و`CONTRIBUTING.md` | ظاهر |
| `ISSUE_TEMPLATE/config.yml` | تعليق توثيق إعداد القوالب | للمشرف |
| `PULL_REQUEST_TEMPLATE.md` | DCO (`https://developercertificate.org/`) + Contributing/Security/Code of Conduct | ظاهر أعلى القالب |
| `workflows/typos.yml` / `lychee.yml` | رابط توثيق كل Action | للمشرف |
| `README.md` (الحزمة) | `docs/28` و`docs/29` و`docs/30` وأوامر المدقّق | للمشرف |

**ملاحظة:** روابط `github.com/Omix01/evifact/...` placeholders تُستبدل مع `config.yml` و`CODEOWNERS` عند إنشاء المستودع الحقيقي.

## 4. سجل الفجوات والأخطاء (GAP-30)

| المعرف | الفجوة/المشكلة | الحالة | العلاج |
|---|---|---|---|
| **GAP-30-01** | تعارض أسماء الوسوم بين `labeler.yml` (templates/ci/core/sdk) و`labels.yml` (area-*) — كان سيكسر وسم PR | **أُصلح** | حُوّلت إلى `area-docs`/`area-ci`/`area-core`/`area-studio`؛ المدقّق يمنع التكرار |
| **GAP-30-02** | القوالب بلا مراجع للمستخدم (ولا تعليقات توثيق في النماذج) | **أُصلح** | تعليقات رأس + سطور مراجع ظاهرة في النماذج وقالب PR |
| **GAP-30-03** | `docs-verify.yml` كان يشير إلى `scripts/verify-docs.mjs` غير الموجود في الحزمة | **أُصلح** | أُضيف `scripts/verify-docs.mjs` (صفر اعتماديات) ويشغّل المدقّقين معًا |
| **GAP-30-04** | 16 Action بوسوم `@vN`/`@vX` غير مثبتة بـSHA | **مفتوح (مقصود)** | تثبيت SHA من الإصدار الحالي قبل التفعيل؛ Dependabot يحدّث؛ المدقّق يحذّر |
| **GAP-30-05** | placeholders: `Omix01/evifact` في `config.yml`/النماذج و`@Omix01` في `CODEOWNERS` | **مفتوح** | يُستبدل قبل الإطلاق؛ المدقّق يحذّر من CODEOWNERS |
| **GAP-30-06** | توقيع DCO على PR commits لا يضمن بالضرورة وجود `Signed-off-by` في **squash commit** النهائي | **مفتوح** | بعد أول PR مدموج: تحقق من رسالة الـsquash؛ يمكن ضبط رسالة Squash لتضمين commit messages أو سياسة PR body؛ يُختبر عمليًا |
| **GAP-30-07** | المدقّق نصّي (لا YAML parser كامل) ولا يفحص صحة Actions schema | **مفتوح** | إضافة `actionlint` و`zizmor` (مجانيان) في CI عند أول workflows؛ فتح Issue تجريبي وPR تجريبي قبل الإطلاق |
| **GAP-30-08** | لا workflow لمزامنة `labels.yml` (GitHub لا يقرأه تلقائيًا) | **مفتوح** | إنشاء الوسوم يدويًا أو بـ`gh label` مرة واحدة وفق `labels.yml`؛ لا نضيف Action كتابة إلا عند الحاجة |
| **GAP-30-09** | ملفات المجتمع اليوم-0 (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE`, `TRADEMARK.md`, `README.ar.md`, `ROADMAP.md`) مخططة في `28` لكنها ليست في الحزمة | **مفتوح** | إنشاؤها من نصوص `28` قبل الإطلاق؛ `verify-docs.mjs` يفشل في المستودع الحقيقي إن غابت |
| **GAP-30-10** | لا قياس فعلي لمعدل إكمال النماذج/زمن أول رد/ضجيج البوتات | **مفتوح** | تُقاس بعد الإطلاق وفق `29` §5.2؛ لا تُدَّعى أرقام الآن |
| **GAP-30-11** | `docs-verify` الحالي في الخطة (`verify_evifact_plan.js`) غير مناسب للنسخ المباشر (جذر مكتوب وفحوص خطة) | **مُدار** | `scripts/verify-docs.mjs` للحزمة/المستودع، و`verify_evifact_plan.js` يبقى للخطة فقط |
| **GAP-30-12** | `lychee`/`typos` لم يُشغّلا على المستودع بعد؛ قد يظهر ضجيج روابط خارجية أو كلمات | **مفتوح** | تشغيل تجريبي يدوي قبل جعلهما مطلوبين؛ lychee أسبوعي غير معطِّل للدمج |
| **GAP-30-13** | `Scorecard` يتطلب صلاحيات `security-events: write` و`id-token: write`؛ قد يفشل على forks/إعدادات غير مفعّلة | **مفتوح** | اختبار على `main` بعد الإنشاء؛ لا يجعله مطلوبًا للدمج |
| **GAP-30-14** | لا فحص آلي لاتساق SPDX headers/الترخيص ولا للوصولية/اللغة | **مفتوح** | فحص بشري + مراجعة ربع سنوية؛ لاحقًا سكربت بسيط |
| **GAP-30-15** | «مجاني للأبد» قد يتغير؛ الخدمات الخارجية تحتاج مالكًا ومراجعة | **مفتوح بطبيعته** | مراجعة ربع سنوية؛ لا خدمة خارجية في البوابة الحرجة؛ توثيق تاريخ التحقق هنا |

## 5. خطوات التحقق العملية قبل الإطلاق

1. `node templates/github/scripts/verify-docs.mjs` ثم `node templates/github/scripts/validate-github-kit.mjs` (يجب 0 أخطاء؛ التحذيرات المتوقعة: SHA + placeholder).
2. استبدال placeholders وتثبيت كل Action على SHA.
3. إنشاء المستودع العام + تطبيق إعدادات `29` §1 (Rulesets في وضع Evaluate أولًا).
4. فتح PR تجريبي (بعنوان صالح وcommit موقّع) للتأكد من ظهور `docs-verify` و`dco` و`pr-title`؛ ثم محاولة push مباشر على `main` للتأكد من المنع.
5. فتح Issue تجريبي من كل نموذج للتأكد من ظهوره ووسمه؛ والتحقق من `config.yml` (روابط الأمان/Discussions).
6. دمج PR تجريبي والتحقق من توقيع DCO في squash commit (GAP-30-06).
7. تشغيل `typos`/`lychee` يدويًا قبل إضافتهما للجدولة؛ مراجعة نتائج `Scorecard`.
8. تدوين النتائج وتواريخها في Issue/ADR؛ لا نعلن نجاح فحص لم يُشغَّل.

## 6. المصادر

- GitHub Docs — **Actions billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`
- GitHub Docs — **GitHub Advanced Security billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security`
- GitHub Docs — **Enabling secret scanning**: `https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enabling-secret-scanning-for-your-repository`
- GitHub Docs — **Quickstart for securing your repository**: `https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository`
- GitHub Docs — **Merging a pull request with a merge queue**: `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/merging-a-pull-request-with-a-merge-queue`
- GitHub Docs — **About rulesets**: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets`
- GitHub Docs — **Syntax for issue forms**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms`
- GitHub Docs — **Common validation errors when creating issue forms**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/common-validation-errors-when-creating-issue-forms`
- GitHub Docs — **Configuring issue templates**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository`
- GitHub Docs — **Managing GitHub Actions settings**: `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository`
- **Conventional Commits 1.0.0**: `https://www.conventionalcommits.org/en/v1.0.0/`
- **Developer Certificate of Origin**: `https://developercertificate.org/`
- **pre-commit.ci**: `https://pre-commit.ci/`
- **Renovate Cloud resource tiers**: `https://docs.mend.io/renovate/latest/mend-renovate-cloud-resource-tiers`
- **Codecov pricing**: `https://about.codecov.io/pricing`
- **SonarQube Cloud subscription plans (OSS plan)**: `https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans`
- **StepSecurity Harden-Runner features and tiers**: `https://docs.stepsecurity.io/github-actions/harden-runner/features-and-tiers`
- **Mergify pricing**: `https://mergify.com/pricing`
- **OpenSSF Allstar**: `https://github.com/ossf/allstar`
- **CodeRabbit FAQ (privacy)**: `https://docs.coderabbit.ai/faq`؛ **plans**: `https://docs.coderabbit.ai/management/plans`
- **crate-ci/typos GitHub Action docs**: `https://github.com/crate-ci/typos/blob/master/docs/github-action.md`
- **lycheeverse/lychee-action releases**: `https://github.com/lycheeverse/lychee-action/releases`
- **OpenSSF Scorecard Action**: `https://github.com/ossf/scorecard-action`
- **release-please-action**: `https://github.com/googleapis/release-please-action`
- **amannn/action-semantic-pull-request**: `https://github.com/amannn/action-semantic-pull-request`
- **actions/labeler**: `https://github.com/actions/labeler`؛ **actions/first-interaction**: `https://github.com/actions/first-interaction`
- داخلية: `28`، `29`، `25`، `26`، `23`، `17`، `12` (ADR-0049)، الحزمة `templates/github/` (بما فيها `scripts/validate-github-kit.mjs` و`scripts/verify-docs.mjs`).

> **ملاحظة صياغة:** شروط المجانية وصلاحيات الخدمات قابلة للتغيير؛ التواريخ المذكورة هي تاريخ التحقق من التوثيق (ديسمبر 2026). أعد التحقق قبل التفعيل النهائي، وثبّت كل Action على commit SHA.
