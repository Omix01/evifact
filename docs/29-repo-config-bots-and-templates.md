# 29 — تهيئة المستودع والبوتات والقوالب: إعدادات وأتمتة على مستوى المشاريع الناجحة

> **الغرض:** تنفيذ ما بدأه `28` في الإعدادات والأتمتة بتفصيل قابل للتطبيق: **إعدادات المستودع خطوة بخطوة**، **حزمة بوتات مسؤولة** (ماذا، لماذا، أي صلاحيات، أي ضجيج، وكيف يُطفأ)، **قوالب PR وIssues**، **نظام Labels/Milestones/Projects/Discussions**، و**ملفات جاهزة للنسخ** في `templates/github/`.
> **الحالة:** ديسمبر 2026؛ **تخطيط وقوالب بلا مستودع منشأ فعليًا وبلا كود** — لم تُنشأ إعدادات GitHub بعد، والقيم هنا هي ما يجب إدخاله عند الإنشاء.
> **العلاقة:** يكمّل `28` (الهوية/التراخيص/الـREADME/الإطلاق) ويفعّل `ADR-0048` في `12`؛ يحترم `ADR-0037` (لا إضافة ميزات قبل الشريحة العمودية) و`ADR-0047` (Design Preview ثم M0).

## 0. المبدأ: الأتمتة لخدمة الثقة وتقليل الاحتكاك، لا الضجيج

أفضل المشاريع ليست الأكثر بوتات، بل التي تجعل **أول مساهمة وأول إجابة سريعتين وواضحتين**:

1. **بوت بلا صلاحية كتابة إلا ما يلزم**؛ لا بوت يكتب على `main`، ولا PAT شخصي في Secrets.
2. **كل Action مثبّت بـcommit SHA** (لا وسوم متحركة)، وDependabot/Renovate يحدّث التثبيت؛ هذا شرط أمني لا رفاهية.
3. **لا `pull_request_target` مع `checkout` لكود PR غير موثوق** (ثغرة حقن شائعة)؛ يُستخدم فقط لقراءة العنوان/الملفات أو التعليق.
4. **كل فحص مطلوب يجب أن يكون حتميًا وسريعًا**؛ الفحص البطيء أو المتقلب يُقتل ويكسر الثقة أكثر من غيابه.
5. **قوالب قصيرة**: ≤7 حقول مطلوبة في النماذج؛ نُفضّل bug report مكتملًا على نموذج من 20 حقلًا يهرب منه المستخدم. تُقاس نسبة اكتمال التقارير بعد التفعيل.
6. **لا بوتات تفاعل مصطنع** (نجوم/متابعات/تعليقات آلية)، ولا بوتات مراجعة بالذكاء الاصطناعي ترسل الكود لطرف ثالث افتراضيًا — تُفعّل فقط بموافقة صريحة لأن خصوصية الكود جزء من قيم المشروع.
7. **كل بوت له مالك وزر إيقاف**؛ يُراجع ربع سنوي: هل يقلل الاحتكاك فعلًا أم يضيف ضجيجًا؟

## 1. إعدادات المستودع (Settings) — القائمة الكاملة

### 1.1 General

| الإعداد | القيمة المقترحة | لماذا |
|---|---|---|
| Default branch | `main` | خط واحد، حماية واحدة |
| Features | Issues ✅ · Discussions ✅ · Wiki ❌ · Projects ✅ · Sponsors لاحقًا | `docs/` هي المصدر، لا Wiki مزدوجة |
| Merge options | **Squash merge ✅** فقط؛ Merge commit ❌؛ Rebase ❌ | تاريخ خطي + عنوان PR الموحّد يطابق Conventional Commits؛ DCO على الـsquash |
| Auto-delete head branches | ✅ | تنظيف تلقائي للفروع |
| Always suggest updating PR branches | ✅ | يقلل تعارضات الدمج |
| Allow update branch | ✅ (Squash) | يسرّع PRs الخارجية |
| Confirm merge / squash options | Squash title = **PR title**، squash message = description/commit list | يضمن رسالة إصدار نظيفة لـrelease-please |
| Archive / rename | مقفول على المشرفين | حماية الهوية |
| Releases / Tags | Pages لاحقًا؛ Releases عند M0؛ Tags `v*` محمية | لا وسوم كاذبة قبل M0 |

### 1.2 Rulesets (بدل Branch Protection الكلاسيكي)

GitHub Rulesets تدعم وضع **Evaluate** قبل التنفيذ؛ يُنفَّذ بها:

**Ruleset 1 — `main` (Target: `refs/heads/main`)**

| القاعدة | الإعداد | ملاحظة |
|---|---|---|
| Restrict deletions | ✅ | لا حذف للفرع الرئيسي |
| Block force pushes | ✅ | مع منع non-fast-forward |
| Require linear history | ✅ | يتوافق مع Squash فقط |
| Require pull request before merging | ✅ | حتى للمشرف |
| Required approvals | **0 في Design Preview (مشرف واحد)** → **1 عند وجود مشرف ثانٍ** | GitHub لا يسمح بالتصديق على PR الخاص؛ فرض 1 مع مشرف واحد يعطّل المشروع |
| Dismiss stale pull request approvals | ✅ (عند تفعيل المراجعات) | |
| Require review of latest push | ✅ (عند تفعيل المراجعات) | |
| Require code owner review | ✅ عند وجود فريق/أكثر من مشرف | `CODEOWNERS` جاهز |
| Require conversation resolution | ✅ | يمنع دمج نقاش مفتوح |
| Require status checks | `docs-verify` الآن؛ `dco`، `pr-title` قريبًا؛ `ci-gate` عند الكود | فحوص حتمية سريعة فقط |
| Require branches up to date | بعد استقرار CI السريع | يمنع التعارضات الدلالية |
| Require signed commits | ❌ مبدئيًا (DCO يكفي)؛ يراجع مع الكود | يضيف احتكاكًا على مساهمين جدد؛ البديل artifact attestations للإصدارات |
| Bypass list | **فارغ** (تعديل مؤقت موثّق في Issue/ADR عند الطوارئ) | شفافية |

> تُنشأ القاعدة أولًا في وضع **Evaluate** لبضعة أيام (أو حتى أول PR) ثم تُفعَّل؛ لا فرض في اللحظة الأولى بلا مراقبة.

**Ruleset 2 — وسوم الإصدار (Target: `refs/tags/v*`)**
- Restrict creations/updates/deletions: ✅ (إنشاء الوسوم عبر فريق المشرفين أو GitHub App للإصدار، مع bypass مضبوط للمشرفين فقط).
- يمنع إعادة كتابة وسم `v0.1.0` بعد نشره.

**أين تُخزَّن الإعدادات؟** Rulesets تُدار من الواجهة أو REST API؛ لا يوجد ملف تصدير/استيراد قياسي موثّق كامل، لذا يُوثَّق الإعداد في `docs/` (هذا المستند) ويُراجع عند أي تغيير. الحماية تُختبر بفتح PR تجريبي والتأكد من ظهور الفحوص.

### 1.3 GitHub Actions (صلاحيات وتقليل مخاطر)

| الإعداد | القيمة |
|---|---|
| Default `GITHUB_TOKEN` permissions | **Read repository contents** (وليست Read and write) |
| Allow GitHub Actions to create/approve PRs | **Off**؛ يُفتح فقط عند تفعيل `release-please` (أو الأفضل: GitHub App مخصص بتوكن قصير العمر) |
| Fork pull request workflows | **Require approval for all outside collaborators** |
| Allowed actions | GitHub verified + selected: `actions/*`, `github/codeql-action`, `ossf/scorecard-action`, `actions/dependency-review-action`, `amannn/action-semantic-pull-request`, `actions/labeler`, `actions/first-interaction`, `googleapis/release-please-action`, `lycheeverse/lychee-action` (عند إضافة link check) — يُضاف عند الحاجة فقط |
| Workflow permissions | كل ملف workflow يعلن `permissions:` صريحة بأقل قدر |
| Environments | `release` عند الكود مع required reviewers |
| Artifact/log retention | 30–90 يومًا (توفير مساحة؛ الأدلة طويلة الأمد ليست في Actions logs) |
| أول PR من مساهم جديد | يتطلب موافقة مشرف قبل تشغيل CI |
| Secrets | لا أسرار شخصية؛ `GITHUB_TOKEN` يكفي؛ أي GitHub App سر يُخزَّن في Environment/Secrets ويُدوَّر |

### 1.4 الأمان (Security)

| الميزة | التفعيل | التوقيت |
|---|---|---|
| Private vulnerability reporting | ✅ | Day 0 (يربط بـ`SECURITY.md`) |
| Dependabot alerts | ✅ | Day 0 |
| Dependabot security updates | ✅ | Day 0 |
| Dependabot version updates | ✅ عبر `.github/dependabot.yml` (github-actions الآن؛ cargo/npm عند الكود) | Day 0 |
| Dependency graph | ✅ | Day 0 |
| Secret scanning + Push protection | ✅ (عام) | Day 0 |
| Code scanning (CodeQL) | ✅ | عند وجود كود (M0) |
| Dependency review Action | ✅ على PR (فشل high) | عند وجود lockfiles |
| Artifact attestations (SLSA provenance) | ✅ للإصدارات | عند أول Release ثنائي (M0) |
| OpenSSF Scorecard | ✅ أسبوعيًا + على `main` | Day 0 |
| Secret scanning validity checks | ✅ إن توفّر للمستودع العام | Day 0 (اختياري) |

### 1.5 الوصول والفِرَق

- فريق `maintainers` (مالك + مراجعون)؛ لاحقًا `triage` وفرق مجالات (`core`, `bridges`, `security`, `docs`).
- `CODEOWNERS` يشير للفريق — يُستبدل placeholder قبل التفعيل.
- لا صلاحيات كتابة مباشرة لأي مساهم خارجي؛ كل شيء عبر PR.
- مستودع واحد `evifact`؛ إنشاء المستودع يفترض كيانًا/حسابًا `Omix01` (لم يُنشأ بعد).

## 2. البوتات: من الأساسي إلى المؤجل إلى المرفوض

### 2.1 الطبقة صفر — قدرات GitHub الأصلية (لا تثبيت، لا صلاحيات إضافية)

| القدرة | الدور | متى تُفعّل |
|---|---|---|
| Dependabot (alerts/security/version updates) | تحديث التبعيات وActions وإصلاحات الأمان | الآن (actions) / عند الكود (cargo/npm) |
| Secret scanning + push protection | منع دفع أسرار | الآن |
| CodeQL | تحليل ثابت | عند الكود |
| Dependency review Action | منع إدخال تبعية عالية الخطورة | عند وجود lockfiles |
| Native release notes | ملاحظات إصدار من PRs/Contributors | بديل خفيف إن لم يُستخدم release-please |
| Issue forms + PR template | بيانات منظمة | الآن |

### 2.2 الطبقة الأولى — بوتات وأتمتة أساسية (من اليوم صفر)

| الأداة/البوت | الوظيفة | الصلاحيات المطلوبة | الضجيج المتوقع | زر الإيقاف | الحكم |
|---|---|---|---|---|---|
| **`docs-verify`** (سكربتنا) | التحقق من الوثائق/المخططات/الروابط | `contents: read` | صفر (فحص مطلوب) | حذف الـworkflow | **إلزامي** |
| **فحص DCO** (`dco.yml` في الحزمة — bash بلا Action خارجي) | اشتراط `Signed-off-by` على كل commit | `contents: read` | صفر؛ يعيد تشغيل واضحًا | حذف الـworkflow أو جعله غير مطلوب | **إلزامي** |
| **`pr-title`** (`amannn/action-semantic-pull-request`) | عنوان PR بصيغة Conventional Commits (لأن squash title هو رسالة التاريخ) | `pull-requests: read` | تعليق/فحص واحد عند الخطأ | إلغاء الفحص المطلوب | **إلزامي** |
| **`labeler`** (`actions/labeler`) | وسم PR حسب المسار (`docs`, `spec`, `ci`…) | `contents: read`, `pull-requests: write` | صفر تعليقات؛ ملصقات فقط | حذف الـworkflow | **مستحسن** |
| **OpenSSF Scorecard** (`ossf/scorecard-action`) | قياس صحة أمان المستودع أسبوعيًا ورفع SARIF | `security-events: write`, `id-token: write`, `contents: read`, `actions: read` | تقرير أمني فقط | حذف الـworkflow | **مستحسن** |
| **الترحيب** (`actions/first-interaction`) | تعليق واحد لأول Issue/PR بتوجيه لـCONTRIBUTING وCoC | `issues: write`, `pull-requests: write` | تعليق واحد لكل مساهم جديد | حذف الـworkflow | **اختياري لطيف** |
| **Dependabot config** | تجميع تحديثات Actions/التبعيات أسبوعيًا | الأصلية | PRs دورية؛ المجموعات تقللها | تعطيل التحديث في الإعدادات | **إلزامي** |

### 2.3 الطبقة الثانية — عند بدء الكود (M0)

| الأداة | الوظيفة | ملاحظات |
|---|---|---|
| **release-please** | PR إصدار + CHANGELOG + وسم من Conventional Commits | يحتاج صلاحية إنشاء PR من Actions أو GitHub App؛ يُفعّل عند أول إصدار كود |
| **CodeQL** | SAST لـRust/TS عند وجودهما | ضمن GitHub Advanced Security للمستودعات العامة |
| **`cargo-deny` / `cargo-audit`** | تراخيص، مصادر، ثغرات Rust | `deny.toml` داخل المستودع؛ عند الكود |
| **`markdownlint-cli2`** | لنت الوثائق (قواعد مخففة في `markdownlint.jsonc`) | اختياري؛ لا يعطل الجداول العربية الطويلة |
| **`lychee`** | فحص الروابط الخارجية دوريًا (لا على كل PR) | يكمّل فحص الروابط الداخلي في `verify-docs` |
| **`zizmor`** | تحليل ساكن لملفات GitHub Actions | ممتاز لكشف `pull_request_target` الخطأ؛ أضفه مع أول workflows |
| **Dependabot auto-merge** | دمج تلقائي لتحديثات patch/minor **بعد** نجاح الفحوص | عبر `dependabot/fetch-metadata` و`gh pr merge --auto`؛ **لا major**، ولا لـActions major بلا مراجعة |
| **coverage** (Codecov أو تقرير محلي) | تغطية الاختبارات | لا تجعلها بوابة صارمة مبكرًا؛ اعرض الاتجاه |
| **`cargo-semver-checks`** | كشف كسر API العام بعد 1.0 | عند استقرار الـcrates |
| **`cargo-mutants`** (أسبوعيًا) | جودة الاختبارات | وفق `21`/`23`؛ ليس على كل PR لبطئه |
| **Harden-Runner** (StepSecurity) | مراقبة خروج الشبكة في CI | اختياري؛ يُدرس بعد استقرار الـworkflows |

### 2.4 الطبقة الثالثة — لاحقًا عند نمو المجتمع (ببوابة)

- **Renovate** بدل Dependabot (لا الاثنان معًا) إذا صار التجميع/الجدولة المعقدة ضرورة؛
- **Stale** فقط على موسومة `needs-info` (30 يومًا ثم إغلاق بعد 14) — **لا** على PRs أو `security` أو `design-rfc`؛ يُترك مثلًا حتى يتراكم المحتاج للمعلومات؛
- **Allstar** على مستوى المؤسسة لفرض سياسات الفروع تلقائيًا؛
- **backport bot** عند وجود فروع إصدار؛
- **preview deployments** (Cloudflare Pages/Vercel) لاحقًا لـStudio فقط؛
- **Codecov/Mergify/Kodiak** فقط إن لم تكفِ قدرات GitHub الأصلية.

### 2.5 مرفوض (بأسباب)

| مرفوض | السبب |
|---|---|
| بوتات نجوم/متابعة/تعليقات ترويجية | غش يضر السمعة ويخالف `28` §6.4 |
| بوت مراجعة كود بالـLLM افتراضيًا (CodeRabbit/غيره) | يرسل الكود لطرف ثالث بلا موافقة صريحة؛ يُسمح فقط بـopt-in معلن إن رغب فريق |
| بوت يملك PAT/صلاحية كتابة على `main` | مخاطرة سلسلة توريد؛ الفروع محمية أصلًا |
| `pull_request_target` + checkout لكود PR | ثغرة RCE/سرقة توكن معروفة |
| auto-merge لـPRs بشرية أو major deps | يلغي المراجعة البشرية |
| إغلاق تلقائي بالذكاء الاصطناعي للـIssues | يطرد المساهمين؛ الإغلاق قرار بشري |
| تثبيت Dependabot وRenovate معًا | PRs مزدوجة وضجيج |

## 3. القوالب: PR وIssues وLabels وMilestones وProjects

### 3.1 قالب PR (في الحزمة: `PULL_REQUEST_TEMPLATE.md`)

الأقسام: **What & why** (فقرة واحدة + `Closes #`) · **Type** (feat/fix/docs/spec/security/refactor…) · **Scope and design** (التزام الخطة/ADR/لا كود موقعي/الكتابات بموافقة عند الكود) · **Verification** (أوامر نُفِّذت ومخرجاتها؛ لا ادعاء فحص لم يُنفَّذ) · **Risk, compatibility, and rollback** · **Checklist** (DCO sign-off، قراءة CONTRIBUTING/CoC، لا أسرار، تحديث الوثائق، الترخيص).

**مبدأ التصميم:** مراجع يفهم التغيير في <60 ثانية؛ يمنع PR «غامض» ويجعل المراجعة أسرع.

### 3.2 نماذج Issues (Issue Forms — YAML، وليس Markdown)

| النموذج | ملف | حقول مطلوبة جوهرية | Labels الافتراضية |
|---|---|---|---|
| **Bug report** | `bug.yml` | Preflight (بحث/ليس أمنيًا/لا أسرار)، ما حدث، المتوقع، إعادة إنتاج، المجال، الإصدار/commit، البيئة، الأثر | `bug`, `needs-triage` |
| **Feature / capability** | `feature.yml` | Preflight، المشكلة/سير العمل، تكرار شهري R، الكلفة/كلفة الخطأ، الحل المقترح، البدائل، النطاق، الاستعداد للمساعدة، مخاطر أمنية/خصوصية | `feature`, `needs-triage` |
| **Design RFC / ADR** | `design_rfc.yml` | السياق، القرار المقترح، البدائل، العواقب، الأثر الأمني/الخصوصية، الوثائق المتأثرة، لماذا الآن؟، تأكيد عدم مخالفة غير-الادعاءات وC-01…C-08 | `design-rfc`, `needs-triage` |
| **Integration / adapter** | `integration.yml` | النظام، السطح (REST/gRPC/Webhooks/MCP/A2A/CLI/UI…)، الإصدار، مستوى الدعم المطلوب L1–L5، حالة الاستخدام والتكرار، المصادقة (بلا أسرار)، الكتابات وidempotency، روابط التوثيق، قابلية الاختبار بلاcredentials، قواعد التكامل | `integration`, `needs-triage` |
| **Docs / standard-reference** | `docs.yml` | الملف/القسم، الخطأ، الإصلاح، المصدر والتاريخ/الحالة، النطاق | `docs`, `needs-triage` |

**`config.yml`:**
- `blank_issues_enabled: false` (إجبار النماذج)؛
- روابط تواصل: **الإبلاغ الأمني الخاص**، **Discussions**، **فهرس الوثائق**، **CONTRIBUTING**؛
- يمنع تحويل الأسئلة/الثغرات إلى Issues عامة.

**لماذا هذا أفضل من معظم المشاريع؟** نماذج YAML تفرض الحقول المطلوبة وتقيس الأثر (feature form يربط مباشرة ببوابة القيمة `R≥100/شهر` أو كلفة الخطأ في `25`)، وRFC form يربط بالـADRs، والتكامل form يربط بمستويات L0–L5 ويمنع طلبات «محوّل لكل SaaS» الغامضة. كل نموذج ≤7 حقول مطلوبة أساسية تقريبًا حتى لا يهرب المستخدم.

### 3.3 نظام Labels (في الحزمة: `labels.yml` + `labeler.yml`)

- **Type:** `bug`, `feature`, `docs`, `spec`, `security`, `design-rfc`, `integration`, `dependencies`
- **Status/Triage:** `needs-triage`, `needs-info`, `needs-design`, `needs-decision`, `blocked`, `good first issue`, `help wanted`, `stale`
- **Priority:** `p0` (حرج/أمن/يمنع كل شيء)، `p1` (يمنع بوابة معلم)، `p2` (عادي)
- **Area:** `area-core`, `area-security`, `area-bridge`, `area-adapters`, `area-registry`, `area-studio`, `area-docs`, `area-ci`
- **Escalation:** `needs-maintainer`, `duplicate`, `wontfix`

**قواعد:** تسمية صغيرة بأحرف صغيرة/شرطات؛ وسم آلي بالمسار عبر `labeler` + وسم بشري للحالة/الأولوية؛ لا خلط النوع بالمجال؛ لا حذف تلقائي للوسوم عند التعديل (`sync-labels: false`).

### 3.4 Milestones وبوابات الخروج

| المعلم | الهدف المختصر | بوابة الخروج (تظل مرتبطة بـ`10`/`22`/`ADR-0037`) |
|---|---|---|
| **M0** | شريحة عمودية: `init → learn → verify → seal → run` لقراءة HTTP loopback محلية + إيصال | Demo حقيقي، Clean replay 20/20 (وفق `19`/`23`)، اختبارات محلية فقط، `v0.1.0` |
| **M1** | تصلّب: كتابات at-most-once، سياسة/موافقات، عزل `probe-verified`، Browser Fabric (A ثم B) | اجتياز بوابات G-Trust/G-Usability، اختبارات فشل/أمان، لا تجاوز للسياسة |
| **M2** | محوّلات وتكاملات معيارية (OpenAPI، Webhooks، MCP/A2A…) بمستويات L0–L5 | اختبارات مطابقة G1–G13، «لا دعم» بلا L5 |
| **M3** | التوزيع والريجستري والتوقيع والشفافية الاختيارية | تحقق طرف ثالث من الحزم/الإيصالات، لا PII في السجلات العامة |
| **M4** | النظام البيئي والواجهات والمؤسسات (Studio، SDK، SPIRE/RATS اختياريًا) | قياسات قيمة/أداء في `BENCHMARKS.md` وقيود `25` |
| **1.0** | استقرار وتوافق | قيمة/ثقة/استخدام/أداء/قانوني (`G-*`) + `BENCHMARKS.md` |

> التفاصيل الدقيقة لنطاق كل معلم تبقى في `10`/`22`؛ هذه الجداول للوحة المشروع وليست إعادة تعريف.

### 3.5 Project Board (GitHub Projects)

- **الحقول:** Status (`Triage`, `Ready`, `In progress`, `In review`, `Done`, `Parked`), Priority (`p0/p1/p2`), Area, Milestone, Size (اختياري: S/M/L), Type (`bug/feature/docs/security/rfc`).
- **العروض (Views):**
  1. **Roadmap** — حسب Milestone/Status؛
  2. **Triage** — كل جديد بلا قرار؛
  3. **M0 Board** — ما يلزم للشريحة الأولى فقط؛
  4. **Good first issues** — `good first issue` + `help wanted`؛
  5. **Security** — `security` + `area-security` (بلا تفاصيل حساسة؛ الإفصاح الخاص دائمًا).
- **الأتمتة الأصلية:** عند إضافة Issue/PR → `Triage`; عند إغلاق Issue مرتبط بـPR مدموج → `Done`; لا انتقال آلي إلى `Done` بلا دمج/إغلاق.
- **قاعدة:** اللوحة ليست مصدر الحقيقة؛ `docs/` والـIssues هي المصدر، واللوحة لعرض الحالة فقط.

### 3.6 Discussions

- التصنيفات: **Announcements** (إعلانات المشرف)، **Q&A** (أسئلة استخدام)، **Ideas** (أفكار أولية قبل RFC)، **Design RFCs** (نقاشات مفتوحة قبل/بعد Issue)، **Show and tell** (قدرات/تجارب مستخدمين)، **Polls** (اختياري).
- الإفصاح الأمني والثغرات **خارج** Discussions (رابط Advisories في `config.yml`).
- الفئات تُنشأ يدويًا من إعدادات Discussions (لا يوجد ملف إعداد لها) — توثيق في هذا المستند.

### 3.7 اتفاقيات Git وCommits والفروع

- **Conventional Commits** (feat, fix, docs, spec, security, refactor, test, ci, build, chore, perf, revert)؛ النطاق اختياري؛ العنوان الصغير يبدأ بحرف صغير.
- **Squash merge** → عنوان PR يصبح رسالة الـcommit النهائية؛ لذلك `pr-title` مطلوب.
- **DCO:** `git commit -s` على كل commit؛ لا CLA.
- **الفروع:** `feat/<slug>`, `fix/<slug>`, `docs/<slug>`, `rfc/<slug>`, `chore/<slug>`؛ لا فروع شخصية طويلة على المستودع؛ forks مرحب بها.
- **ترويسات SPDX** عند الكود: `// SPDX-License-Identifier: Apache-2.0`؛ للملفات الوثائقية: `<!-- SPDX-License-Identifier: CC-BY-4.0 -->`.
- **العربية/الإنجليزية:** الوثائق الداخلية عربية + مصطلحات إنجليزية؛ README وقوالب GitHub والـIssues إنجليزية أساسًا مع `README.ar.md`.

## 4. الحزمة الجاهزة للنسخ: `templates/github/`

| الملف في الخطة | يُنسخ إلى | الحالة |
|---|---|---|
| `templates/github/README.md` | دليل النسخ (لا يُنسخ) | مرجع |
| `PULL_REQUEST_TEMPLATE.md` | `.github/PULL_REQUEST_TEMPLATE.md` | جاهز |
| `ISSUE_TEMPLATE/{bug,feature,design_rfc,integration,docs}.yml` + `config.yml` | `.github/ISSUE_TEMPLATE/` | جاهزة (استبدل `Omix01/evifact`) |
| `CODEOWNERS` | `.github/CODEOWNERS` | استبدل `@Omix01` |
| `dependabot.yml` | `.github/dependabot.yml` | جاهز (cargo/npm معلّقان كتعليقات) |
| `labeler.yml` | `.github/labeler.yml` | جاهز |
| `labels.yml` | `.github/labels.yml` | جاهز للمزامنة |
| `release-please-config.json` + `.release-please-manifest.json` | جذر المستودع | عند الكود/الإصدار |
| `workflows/docs-verify.yml`, `dco.yml`, `pr-title.yml`, `labeler.yml`, `scorecard.yml` | `.github/workflows/` | جاهزة (ثبّت SHA) |
| `workflows/dependency-review.yml`, `welcome.yml`, `release-please.yml` | `.github/workflows/` | عند الحاجة/الكود (ثبّت SHA) |
| `markdownlint.jsonc`, `editorconfig` | جذر المستودع | جاهزان |

## 5. التفعيل التدريجي والقياس

### 5.1 الموجات
- **الموجة 0 (Design Preview الآن):** General + الحماية (0 موافقات لمشرف واحد، فحوص `docs-verify`/`dco`/`pr-title`) + الأمان (private advisories، secret scanning، Dependabot alerts/updates) + Discussions + Labels + Milestones M0–M4 + 3–5 Issues بذرة + `docs-verify`/`dco`/`pr-title`/`labeler`/`scorecard` + `CODEOWNERS` + قوالب Issues/PR + `config.yml`.
- **الموجة 1 (M0 / عند الكود):** required `ci-gate` (بناء/اختبار/لنت/صيغ) + CodeQL + dependency review + cargo-deny/audit + release-please + welcome + markdownlint + artifact attestations + `release` environment.
- **الموجة 2 (نمو المجتمع):** Stale المحدود `needs-info`، Allstar، Renovate إن لزم، coverage اتجاه، backport، zizmor، lychee دوري.

### 5.2 مؤشرات النجاح (تُقاس ولا تُدَّعى)
| المؤشر | الهدف المبدئي (غير مقاس بعد) |
|---|---|
| زمن أول إجابة بشرية على Issue/PR | < 72 ساعة (best effort، ليس SLA) |
| نسبة تقارير bug التي تحوي إعادة إنتاج + نسخة + بيئة عند أول رد | ≥ 70% |
| تعليقات آلية لكل PR | ≤ 1 (ترحيب/فحص) بلا سبام |
| زمن CI للوثائق | < 2 دقيقة |
| نسبة PRs التي تمر من أول مرة | يرتفع بعد وضوح القوالب |
| إغلاقات Stale خاطئة | 0 (مقابل مراجعة بشرية) |
| مراجعة صلاحيات/بوتات | ربع سنوية |

### 5.3 القاعدة الذهبية
إذا أضاف بوت تعليقات أكثر مما يقلل زمن المراجعة، أو فحصًا متقلبًا، يُطفأ فورًا. الأتمتة تُقاس بأثرها، لا بعددها.

## 6. المخاطر والحدود

1. **سلسلة توريد Actions:** أي Action خارجي قد يُخترق؛ الحل تثبيت SHA، أقل صلاحيات، مراجعة دورية، و`zizmor`. القوالب تستخدم وسوم `@vN` للقراءة فقط — يجب تثبيتها قبل التفعيل.
2. **فرض PR بلا مشرفين:** فرض موافقة واحدة مع مشرف وحيد يعطّل المستودع؛ البوابة تبدأ بـ0 موافقات + فحوص، وتتدرج.
3. **ضجيج Dependabot:** بدون تجميع/حد PRs يغرق المستودع؛ المجموعات الأسبوعية مضبوطة في القالب.
4. **الـauto-merge:** مقصور على تحديثات patch/minor بعد CI أخضر؛ أي خطأ في الإعداد قد يدمج تغييرًا خطيرًا — لا يُفعّل قبل `ci-gate` مستقر.
5. **قوالب طويلة:** قد تردّ المساهمين؛ نُبقي الحقول المطلوبة محدودة ونراجع معدل الإكمال/الانسحاب.
6. **Stale:** قد يغلق تقارير حقيقية؛ لا يُفعّل إلا على `needs-info` وبعد مراجعة بشرية عند الشك.
7. **التحقق من الإعدادات:** معظم الإعدادات (Rulesets، Discussions، Actions permissions، Security) لا تُخزَّن في المستودع؛ يجب تطبيقها يدويًا من هذه القائمة والتحقق منها باختبار عملي (PR تجريبي، محاولة push مباشر، فتح Issue تجريبي).
8. **التراخيص/القانوني:** لا علاقة لهذه الأتمتة بالامتثال القانوني (CRA/AI Act/GDPR)؛ راجع `27`/`28`؛ ليست استشارة قانونية.
9. **الحدود الحالية:** لم يُنشأ مستودع فعلي؛ لا يمكن تأكيد أن أسماء الفرق/الروابط تعمل قبل الاستبدال؛ أسماء إصدارات الـActions تتغير، لذا التثبيت بـSHA إلزامي.

## 7. المصادر

- GitHub Docs — **About rulesets** و**Managing rulesets**: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets`؛ **Rulesets best practices (GitHub Learn, 2 Oct 2026)**: `https://learn.github.com/well-architected/library/governance/recommendations/managing-repositories-at-scale/rulesets-best-practices`.
- GitHub Docs — **Managing GitHub Actions settings for a repository**: `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository`.
- GitHub Docs — **Syntax for issue forms** و**Configuring issue templates**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms`؛ `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository`.
- GitHub Docs — **Repository security / Dependabot / Code scanning / Secret scanning / Dependency review**: `https://docs.github.com/en/code-security`.
- GitHub Docs — **Customizing your repository's social media preview** و**Classifying your repository with topics** (كما في `28`).
- **Dependabot configuration options** (groups, schedules): `https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuration-options-for-the-dependabot.yml-file`.
- **Renovate docs — bot comparison**: `https://docs.renovatebot.com/bot-comparison`.
- **release-please action**: `https://github.com/googleapis/release-please-action`؛ **release-drafter**: `https://github.com/release-drafter/release-drafter`.
- **actions/labeler**: `https://github.com/actions/labeler`؛ **actions/stale**: `https://github.com/actions/stale`؛ **actions/first-interaction**: `https://github.com/actions/first-interaction`؛ **actions/dependency-review-action**: `https://github.com/actions/dependency-review-action`.
- **OpenSSF Scorecard Action**: `https://github.com/ossf/scorecard-action`؛ **Allstar**: `https://github.com/ossf/allstar`.
- **amannn/action-semantic-pull-request**: `https://github.com/amannn/action-semantic-pull-request`؛ **DCO**: `https://developercertificate.org/` و**Probot DCO**: `https://github.com/probot/dco`.
- **zizmor** (تحليل ساكن لـGitHub Actions): `https://github.com/woodruffw/zizmor`؛ **pinact / Dependabot SHA pinning**؛ **lychee action**: `https://github.com/lycheeverse/lychee-action`.
- **Conventional Commits 1.0.0**: `https://www.conventionalcommits.org/en/v1.0.0/`.
- **README Benchmark (2,069 READMEs), All Things Open, 9 Dec 2026**: `https://allthingsopen.org/articles/github-readme-study-open-source` (كما في `28`).
- داخلية: `28` (الهوية/التراخيص/الـREADME/الإطلاق)، `25` (بوابة القيمة/ROI)، `26` (مستويات L0–L5)، `27` (PQC/SCITT/OWASP ASI/Freshness)، `11` (الجودة)، `12` (ADR-0048)، الحزمة `templates/github/`.

> **ملاحظة صياغة:** أسماء الأفعال/الإصدارات في القوالب (`@v4`، `@v5`، `@v2`…) أمثلة قراءة فقط وليست توصية بإصدار محدد؛ ثبّت كل Action على commit SHA من إصداره الحالي عند الإنشاء (Dependabot يحدّث التثبيت). إعدادات GitHub تتغير؛ راجع التوثيق الرسمي وقت الإنشاء.
