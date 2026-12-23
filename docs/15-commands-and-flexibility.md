# 15 — واجهة الأوامر المرنة (Flexible Command Surface)

> هذه الوثيقة تحدد كيف يبدو Evifact للمستخدم والوكيل عبر سطر الأوامر: قواعد موحّدة، أوامر مركّبة، أنابيب، استدعاء مباشر، `do`، أسماء مستعارة، وسكربتات تنفيذية. المبدأ: **سطح واحد صغير، لكنه يعبّر عن كل شيء** لأن كل الأبواب تُصرَّف إلى نفس AST/IR/VM وتخضع لنفس المنظومة الأمنية.

## 1. واجهة واحدة، عدة أبواب

| الباب | المُدخَل | يُصرَّف إلى | الصلاحية |
|---|---|---|---|
| `evifact run x.ev` | برنامج Ev | AST → فحص → بايت‌كود → VM | منح الجلسة/الأوامر فقط |
| `evifact run -e '...'` | برنامج Ev مباشر | نفس المسار (غير مختوم) | نفس المنح + لا كتابة بلا `--allow-writes` |
| `evifact run -` | Ev من `stdin` | نفس المسار | نفس المنح |
| `evifact call <cap>` | قدرة مختومة + JSON/Varargs | IR/بايت‌كود القدرة | منح صريحة + `allowWrites` للكتابة |
| `evifact do "<intent>"` | لغة طبيعية | بحث → خطة Ev → فحص → عرض → تنفيذ | يطلب منحًا عند الحاجة؛ لا يكتب تلقائيًا |
| `evifact mcp` / `evifact_run` | أداة MCP | AST JSON أو نص Ev | منح الخادم/العميل |
| `http /v1/run` | Ev/JSON AST | نفس المحرك | توكن + منح الجلسة |
| SDK | `run(source|ast|program)`, `call(cap)` | نفس المحرك | نفس المنح |

**قاعدة:** لا يوجد باب له منطق خاص. كل باب ينتج `Program` (AST) أو `Call`, ثم يُفحص ويُنفَّذ بذات المحرك. اختلاف الأبواب في طريقة **التغليف والعرض** فقط.

## 2. قواعد الأمر (Command Grammar)

```text
evifact [global-flags] <command> [command-args] [command-flags]

# تشغيل برامج
evifact run <file.ev | - | -e <source>> [-- <args...>] [flags]
evifact call <capability_id>[@<version>] [--input @file.json | --input '<json>' | key=value ...] [flags]
evifact do "<intent>" [--plan-only] [--max-steps N] [--model <id>] [flags]

# دورة اللغة
evifact check <file.ev | -> [--json] [--strict] [--lint]
evifact fmt <file.ev | -> [--write | --check]
evifact test <file.ev | dir> [--filter <name>]
evifact repl [--prelude <file>]
evifact ast <file.ev> [--canonical]
evifact dis <file.ev | capability_id>            # تفكيك بايت‌كود/IR للقراءة
evifact compile <file.ev> --as-cap <name> [--seal] [--version x.y.z]

# المكتبة والأدلة
evifact search "<query>" [--limit N] [--fields ...]
evifact describe <capability_id> [--full]
evifact explain <receipt_id | evidence_id> [--json]
evifact receipts [list|show <id>|verify <id>]
evifact evidence [list|show <id>|verify <id>]

# التحقق والصيانة
evifact verify <capability_id | file.ev> [--trials N] [--clean-replay]
evifact heal <capability_id> --from <evidence...>
evifact watch add <capability_id> [--interval 24h]
evifact status [--json] [--health]

# الجسور والمنح
evifact bridge [list|status|pair|remove <id>]
evifact grant [list|add <cap> ...|revoke <id>|request ...]

# الوكيل/التوثيق
evifact doc [--ai] [--topic <name>] [--lang ar|en]
evifact skill [install|status]
evifact bench [--suite <name>] [--json]
```

### 2.1 صيغة استدعاء القدرة
- `key=value`: قيم بسيطة تُحلَّل حسب مخطط القدرة (أرقام/منطقي/نص)؛ القيم المعقّدة عبر `--input`.
- `--input @file.json` أو `--input '<json>'` أو `--input -` (stdin)؛ لا يُسمح بخلط `key=value` مع `--input`.
- القدرات القابلة لإعادة الاستخدام تُستدعى بالمعرّف (`cap_...`)؛ الأسماء المستعارة المحلية تُحل أولًا ثم تُسجَّل في الإيصال كاسم اختصار فقط.

## 3. الأعلام العامة (Global Flags)

| العلم | المعنى | الافتراضي |
|---|---|---|
| `--json` | مخرجات/أخطاء JSON صارمة على stdout | حسب الأمر: JSON للنتائج |
| `--fields a,b,c` | تصفية حقول النتيجة (تخفيض سياق) | الكل حسب المخطط |
| `--limit N` | حد عناصر العرض/القوائم | 20 |
| `--token-budget N` | حد تقريبي لسياق المخرجات | 800 للنتائج |
| `--cap <tokens>` | سقف توكنات للمخرجات الطويلة | بلا |
| `--quiet` | لا تقدّم على stderr | false |
| `--trace` | أحداث أثر مختصرة على stderr | false |
| `--explain` | يفسّر الأثر/القرار/الأدلة المستخدمة | false |
| `--receipt` | يطبع ملخص الإيصال دائمًا | true للنتائج |
| `--grant <spec>` | منح مؤقت للجلسة فقط (لا يُخزَّن) | بلا |
| `--allow-writes` | السماح بالكتابة (مع المنح والموافقة) | false |
| `--dry-run` | يفحص ويخطط ولا ينفّذ أثرًا خارجيًا | false |
| `--timeout <duration>` | سقف زمني (يصغّر الحد الأقصى للمنح) | حد القدرة |
| `--memory <size>` | سقف ذاكرة | 64MB |
| `--fuel <n>` | سقف خطوات VM | 10,000,000 |
| `--profile <auto|minimal|standard>` | وضع الموارد | auto |
| `--no-color`, `--yes?` | لا ألوان؛ `--yes` لا يتجاوز الموافقات الحسّاسة | — |
| `--config <path>` | ملف إعداد محلي | افتراضي |

**قواعد الأعلام:** لا علم حسّاس (`--allow-writes`) يُفعّل تلقائيًا من ملف إعداد أو اسم مستعار؛ يجب ذكره في أمر التنفيذ نفسه (أو منح صريح من الـdaemon مع جلسة مصرح بها).

## 4. تدفق البيانات والأنابيب (Streams & Pipes)

- **stdout:** نتيجة JSON مغلّفة فقط:
  ```json
  { "ok": true, "data": { ... }, "receipt_id": "rcpt_...", "evidence_refs": ["evd_..."], "next": null }
  ```
  أو عند الخطأ:
  ```json
  { "ok": false, "code": "E4001", "message": "...", "next": "evifact ...", "details": { ... } }
  ```
- **stderr:** تقدّم/سجلات/أثر (`--trace`) فقط؛ لا يُخلط مع النتيجة.
- **stdin:** `run -` أو `call --input -` يقرأ JSON/نص Ev؛ حجم أقصى افتراضي 4MB.
- **الأنابيب:** أي أداة تقرأ JSON من stdout يمكن أن تتسلسل. مثال:
  ```sh
  evifact search "فواتير" --limit 5 | evifact call cap_list_invoices --input -
  evifact run report.ev --json | jq '.data.total_usd'
  ```
  - `call --input -` يقبل نتيجة `search` مباشرةً (قائمة قدرات)، أو كائنًا فيه `id`.
  - `run --stdin-json` يمرّر JSON إلى متغير `input` داخل البرنامج.
- **رموز الخروج:**

| الرمز | المعنى |
|---|---|
| 0 | نجاح |
| 2 | خطأ استخدام/مُدخَل |
| 3 | منع سياسة/صلاحية |
| 4 | فشل تحقق/عقد/توقيع |
| 5 | فشل تشغيل/جسر/هدف |
| 6 | يتطلب تسليمًا بشريًا (`handoff_required`) |
| 7 | نفاد موارد (fuel/memory/timeout) |
| 8 | تعارض/حالة (مثل `schema_mismatch` في التجميع) |

## 5. `evifact do` — من نية اللغة الطبيعية إلى خطة Ev

الغرض: للمستخدم الجديد/الوكيل الذي لا يريد كتابة `.ev` بعد. التدفق:

1. `search`: بحث دلالي/حرفي في القدرات المختومة (بلا LLM).
2. إن وُجدت قدرة تطابق النية ≥ العتبة → `--plan-only` يعرض استدعاءً مباشرًا (`call`)؛ وإلا:
3. إن كان المساعد (assist) مفعّلًا: يولد **مسودة برنامج Ev** باستخدام بطاقة اللغة (`doc --ai`) فقط؛ وإلا يطلب تفعيل Assist أو كتابة برنامج.
4. **التحقق الساكن:** نوع/آثار/كلية/عقود → إن فشل يعيد الخطأ مع `span` ونص `fix` (لا تنفيذ).
5. **عرض الخطة:** البرنامج، الآثار المتوقعة، المنح المطلوبة، أي كتابات/موافقات، الأدلة المستخدمة، التكلفة التقديرية.
6. **التنفيذ:** فقط بعد `--run` (أو علم `--yes` غير الحسّاس)؛ `--plan-only` يتوقف دائمًا.
7. **بلا كتابة تلقائية:** أي أثر `write` يتطلب `--allow-writes` + منح + تأكيد موافقة (`approve`).
8. **إعادة التشغيل:** يُسجَّل البرنامج المولّد (hash) والإيصال؛ يمكن إعادة تشغيله حتميًا لاحقًا `evifact run plan.ev`. النية فقط لا تُعاد.

مثال:
```sh
evifact do "لخّص أرصدة الحسابات الثلاثة" --plan-only
# يعرض برنامج Ev + الآثار: session(example-app), read(dom:...), net(api.example.com GET)
evifact do "لخّص أرصدة الحسابات الثلاثة" --run --json --token-budget 500
```

## 6. الأسماء المستعارة والوصفات (Aliases & Recipes)

- تُخزَّن محليًا في `~/.evifact/aliases.json` (أو إعداد المشروع `.evifact/aliases.json`):
  ```json
  {
    "bal": { "kind": "call", "cap": "read_account_balance@1.2.0" },
    "daily": { "kind": "script", "path": "scripts/daily_balances.ev" },
    "brief": { "kind": "do", "intent": "لخّص حالة الحسابات" }
  }
  ```
- الاستخدام: `evifact bal account_id=A1` (اختصار إلى `call`)؛ `evifact daily`؛ `evifact brief --plan-only`.
- **السلطة:** الاسم المستعار مجرد اختصار؛ لا يضيف منحًا، ولا يتجاوز سياسة/موافقة، ويُسجَّل في الإيصال باسمه ومعرّف قدرته الفعلي.
- **المشاركة:** الأسماء المحلية ليست صيغة نشر موقّعة؛ لمشاركة سلوك مع الآخرين انشر قدرة/برنامجًا `.ev` مع مانيفست، أو أرفقه في حزمة `.evifact`.
- **إدارة:** `evifact alias list|set|remove|run <name>` (أسماء الأوامر المدمجة محمية من الإعادة).

## 7. السكربتات التنفيذية (Shebang) والمُدخلات

```ev
#!/usr/bin/env -S evifact run
// report.ev — يأخذ معاملات: evifact run report.ev -- --account A1
let a = args.flag("account") ?? args.positional(0) ?? "A1"
let r = read_account_balance(account_id=a)
return { account: a, balance: r.balance }
```

- `args`: سجل يحوي `positional: List<Text>`, `flag(name) -> Text?`, `all_flags: Map<List<Text>>`؛ دالة نقية (الأثر ليس ضمن البرنامج).
- على ويندوز: `evifact run report.ev --account A1` مباشرة (لا يعتمد على shebang).
- لا استدعاء shell للتوسيع؛ لا `$VAR` داخل النص؛ كل أثر خارجي عبر قدرات معلنة.
- يمكن تنفيذ الملف بلا Node وبلا تثبيت حزم؛ `evifact.exe` كافٍ.

## 8. تركيب القدرات (Composition)

- **داخل Ev:** القدرة المختومة دالة عادية (`read_account_balance(account_id=...)`)؛ يمكن pipe النتائج ودمجها وتفريعها (`par { ... }`).
- **من قدرة إلى قدرة:** لا يمكن لقدرة إلا استدعاء قدرة أخرى معرّفة كدالة/مرجع موقّع؛ `caps.call(id, input)` ديناميكي يُفحص ساكنًا إن كان id ثابتًا، وإلا يتطلب أن تكون آثار الهدف **ضمن** صف آثار المستدعي (والـruntime يتحقق من المنح الفعلية).
- **طبقات الرفع (lifting):** تحويل بيانات إلى قدرة (URL، أمر، استعلام) لا يحدث ضمنيًا؛ يجب تحويل صريح `url.parse`, `sh.quote`, `text.slug` أو `json.parse(schema=...)`.
- **التركيب عبر CLI/الأنابيب:** كل خطوة تحتفظ بإيصالها؛ `evifact explain <receipt>` يربط السلسلة (`parent_receipt_id`).
- **قوالب القدرات (التجميع):** `evifact compile x.ev --as-cap ...` يحوّل برنامج Ev إلى قدرة ذات IR/مانيفست بعد التحقق؛ يمكنها حينها أن تكون هدفًا لـ`call`/MCP/الريجستري.

## 9. التوسعة

- **الجسور (Bridges)** تسجّل عمليات (`http`, `page`, `secrets`, `human`, `model`, `sh`, `fs`) بأسماء وأثر معلن؛ لا يمكن لجسر إضافة نحو جديد أو منح نفسه أثرًا.
- **المكتبة القياسية** مُرقَّمة ومغلقة (`stdlib_version`)؛ أي إضافة دوال قياسية تمر بآلية إصدار اللغة (`14` §12) واختبارات العقد/الكلية.
- **الإضافات (Plugins) v1:** لا تحميل كود أصلي/ديناميكي داخل العملية؛ الإضافات الثقيلة تُغلَّف كأدوات CLI/HTTP/جسر منفصل أو مكوّن WASI معزول اختياري.
- **LSP/الإكمال:** مولّدان من AST/المخططات: `evifact doc --ai` للموديل، `evifact lsp` للمحرر، إكمال أسماء القدرات المثبتة.

## 10. الأمان في سطح الأوامر

- **لا تجاوز عبر الاختصار:** `-e` و`alias` و`do` كلها تمر بنفس الفاحص والمنح؛ لا توجد `--skip-verify` صامتة. أي `--allow-open` (للسماح ببرنامج غير مختوم) يوسم النتيجة `limited-guarantees` ويمنع الختم/النشر.
- **الأسرار:** تُمرَّر كمراجع (`--secret example-api-key` أو من الإعداد) لا كقيم في `argv`؛ `argv` يظهر في سجلات النظام. أي سرّ في `argv` يُرفض/يُحذَّر.
- **الكتابة:** في الطرفية التفاعلية تُطلب موافقة؛ في غير التفاعلية تُرفض إلا بسياسة مؤسسية/منح مسبق + `--allow-writes` صريح.
- **الإخراج:** الحقول الحسّاسة تُحجب (`redact`) تلقائيًا من stdout/stderr/receipt؛ `--trace` لا يطبع رؤوس أسرار/جلسات.
- **الأنابيب:** `run -` و`call --input -` يتحققان من الحجم والصيغة؛ أخطاء التحليل لا تُترجَم إلى أوامر.
- **بلا shell:** `sh.run(cmd, args=[...])` بلا استدعاء shell؛ `exec` يُطابق قائمة سماح من المنح.

## 11. المرونة دون فوضى

| نريد مرونة في… | آلية مسموحة | ممنوع |
|---|---|---|
| تنسيق خطوات | برامج Ev، `pipe`، `par`، `try` | `eval`/نص يُنفَّذ ككود |
| إدخال بيانات | JSON/Varargs/stdio/قدرات | تفسير نص غير موثوق كأمر |
| اختصارات المستخدم | aliases محلية | alias يغيّر السلطة/المنح |
| ربط أنظمة | جسور تسجل عمليات معلنة | تحميل DLL/plugin في العملية |
| إعادة الاستخدام | قدرات مختومة، حزم `.evifact` | مكتبة عالمية بلا أثر |
| الذكاء | `model.ask` بنتيجة مُخطَّطة (`assist`) | موديل يوقّع/يمنح/ينفّذ كتابة |

## 12. أمثلة سريعة

```sh
# فحص وتنسيق
evifact check script.ev --strict
evifact fmt script.ev --write

# استدعاء قدرة مختومة
evifact call read_account_balance@1.2.0 account_id=A1 --json

# من ملف مدخلات
evifact call issue_refund --input @refund.json --allow-writes --dry-run

# برنامج Ev من نص
evifact run -e 'let r = read_account_balance(account_id="A1"); return r.balance'

# سكربت مع أنابيب
evifact run report.ev -- --accounts A1,A2 --json | jq '.data.total_usd'

# توليد خطة من نية ثم تشغيلها
evifact do "أرسل تقرير الأرصدة اليومي" --plan-only
evifact run plan.ev --dry-run

# أسماء مستعارة
evifact alias set bal 'cap:read_account_balance@1.2.0'
evifact bal account_id=A1 --token-budget 200
```
