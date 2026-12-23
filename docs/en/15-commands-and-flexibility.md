# 15 — Flexible Command Surface

> This document defines what Evifact looks like to the user and agent via the command line: uniform rules, compound commands, pipes, direct calls, `do`, aliases, and execution scripts. Principle: **One small surface, but it says it all** Because all doors are routed to the same AST/IR/VM and are subject to the same security system.

## 1. One interface, many doors

| Section | The input | is passed to | Validity |
|---|---|---|---|
| `evifact run x.ev` | Ev program | AST → Scan → Bytecode → VM | Grant session/commands only |
| `evifact run -e '...'` | Live Ev program | Same path (unsealed) | Same grants + no writing None `--allow-writes` |
| `evifact run -` | Ev from `stdin` | Same path | Same grants |
| `evifact call <cap>` | Sealed Capability + JSON/Varargs | IR/Bytecode Capability | Explicit Grant + `allowWrites` Writeable |
| `evifact do "<intent>"` | Natural Language | Research → Plan Ev → Examine → View → Execute | Requests grants when needed; Doesn't automatically write |
| `evifact mcp` / `evifact_run` | MCP Tool | AST JSON or Ev Text | Grant Server/Client |
| `http /v1/run` | Ev/JSON AST | Same engine | Token + session grant |
| SDK | `run(source|ast|program)`, `call(cap)` | Same engine | Same grants |

**Rule:** There is no door that has a special logic. Each door produces `Program` (AST) or `Call`, then is checked and executed by the same engine. The doors differ only in the way they are **packaged and presented**.

## 2. Command Grammar

```text
evifact [global-flags] <command> [command-args] [command-flags]

# Run programs
evifact run <file.ev | - | -e <source>> [-- <args...>] [flags]
evifact call <capability_id>[@<version>] [--input @file.json | --input '<json>' | key=value ...] [flags]
evifact do "<intent>" [--plan-only] [--max-steps N] [--model <id>] [flags]

# Language lifecycle
evifact check <file.ev | -> [--json] [--strict] [--lint]
evifact fmt <file.ev | -> [--write | --check]
evifact test <file.ev | dir> [--filter <name>]
evifact repl [--prelude <file>]
evifact ast <file.ev> [--canonical]
evifact dis <file.ev | capability_id> # Decode bytecode/IR for reading
evifact compile <file.ev> --as-cap <name> [--seal] [--version x.y.z]

# Library and evidence
evifact search "<query>" [--limit N] [--fields ...]
evifact describe <capability_id> [--full]
evifact explain <receipt_id | evidence_id> [--json]
evifact receipts [list|show <id>|verify <id>]
evifact evidence [list|show <id>|verify <id>]

# Verification and maintenance
evifact verify <capability_id | file.ev> [--trials N] [--clean-replay]
evifact heal <capability_id> --from <evidence...>
evifact watch add <capability_id> [--interval 24h]
evifact status [--json] [--health]

# Bridges and grants
evifact bridge [list|status|pair|remove <id>]
evifact grant [list|add <cap> ...|revoke <id>|request ...]

# Agent and documentation
evifact doc [--ai] [--topic <name>] [--lang ar|en]
evifact skill [install|status]
evifact bench [--suite <name>] [--json]
```

### 2.1 Capability invocation syntax
- `key=value`: simple values ​​parsed according to the power diagram (numbers/logical/text); Complex values ​​via `--input`.
- `--input @file.json` or `--input '<json>'` or `--input -` (stdin); It is not allowed to mix `key=value` with `--input`.
- Reusable capabilities are called by ID (`cap_...`); Local aliases are resolved first and then recorded on the receipt as a short name only.

## 3. Global Flags

| Flag | Meaning | Default |
|---|---|---|
| `--json` | Strict JSON output/errors on stdout | By command: JSON for results |
| `--fields a,b,c` | Filter result fields (context reduction) | All by scheme |
| `--limit N` | Limit of display/menu items | 20 |
| `--token-budget N` | Approximate limit for the output context | 800 for the results |
| `--cap <tokens>` | Token cap for long outputs | None |
| `--quiet` | Do not apply to stderr | false |
| `--trace` | Brief trace events on stderr | false |
| `--explain` | Explains the impact/decision/evidence used | false |
| `--receipt` | Always prints the receipt summary | true for results |
| `--grant <spec>` | Grant Temporary for session only (not stored) | None |
| `--allow-writes` | Allow writing (with grants and approval) | false |
| `--dry-run` | Examines, plans, but does not implement an external impact | false |
| `--timeout <duration>` | Time cap (reduces maximum grant) | Capacity limit |
| `--memory <size>` | Memory cap | 64MB |
| `--fuel <n>` | VM steps ceiling | 10,000,000 |
| `--profile <auto|minimal|standard>` | resource mode | auto |
| `--no-color`, `--yes?` | No colors; `--yes` Does not exceed sensitive approvals | — |
| `--config <path>` | Local setup file | Default |

**Flags rules:** No sensitive flag (`--allow-writes`) is activated automatically from a configuration file or alias; It must be stated in the execution command itself (or explicitly granted by the daemon with an authorized session).

## 4. Streams & Pipes

- **stdout:** Encapsulated JSON result only:
  ```json
  { "ok": true, "data": { ... }, "receipt_id": "rcpt_...", "evidence_refs": ["evd_..."], "next": null }
  ```
Or when wrong:
  ```json
  { "ok": false, "code": "E4001", "message": "...", "next": "evifact ...", "details": { ... } }
  ```
- **stderr:** progress/records/trace (`--trace`) only; Not to be confused with the result.
- **stdin:** `run -` or `call --input -` reads JSON/Ev text; Default maximum size is 4MB.
- **Pipes:** Any tool that reads JSON from stdout can be serialized. example:
  ```sh
  evifact search "invoices" --limit 5 | evifact call cap_list_invoices --input --
  evifact run report.ev --json | jq '.data.total_usd'
  ```
- `call --input -` accepts the result of `search` directly (a list of abilities), or an object in `id`.
  - `run --stdin-json` passes the JSON to the `input` variable inside the program.
- **Exit codes:**

| Symbol | Meaning |
|---|---|
| 0 | Success |
| 2 | Error use/entry |
| 3 | Block policy/authority |
| 4 | Verification/Contract/Sign Failed |
| 5 | Start/Bridge/Target failure |
| 6 | Requires human delivery (`handoff_required`) |
| 7 | Running out of fuel/memory/timeout |
| 8 | Conflict/condition (like `schema_mismatch` in assembly) |

## 5. `evifact do` — From natural language intention to plan Ev

Purpose: For a new user/agent who doesn't want to type `.ev` yet. Flow:

1. `search`: Semantic/literal investigation of sealed abilities (no LLM).
2. If there is an intent matching ability ≥ threshold → `--plan-only` displays direct recall (`call`); Otherwise:
3. If assist is enabled: Generates **draft Ev program** using the language card (`doc --ai`) only; Otherwise, it requires activating Assist or writing a program.
4. **Static validation:** type/effects/total/contracts → If it fails returns an error with `span` and the text `fix` (no execution).
5. **Plan presentation:** Programme, expected impacts, grants required, any writings/approvals, evidence used, estimated cost.
6. **Execution:** Only after `--run` (or non-sensitive `--yes` flag); `--plan-only` always stops.
7. **No automatic writing:** Any effect `write` requires `--allow-writes` + grant + confirmation of approval (`approve`).
8. **Restart:** The generated program (hash) and receipt are logged; It can inevitably be restarted later `evifact run plan.ev`. The intention is just not returned.

example:
```sh
evifact do "Summarize the balances of the three accounts" --plan-only
# Ev + program displays traces: session(example-app), read(dom:...), net(api.example.com GET)
evifact do "Summarize the balances of the three accounts" --run --json --token-budget 500
```

## 6. Aliases & Recipes

- Stored locally in `~/.evifact/aliases.json` (or project setup `.evifact/aliases.json`):
  ```json
  {
    "bal": { "kind": "call", "cap": "read_account_balance@1.2.0" },
    "daily": { "kind": "script", "path": "scripts/daily_balances.ev" },
    "brief": { "kind": "do", "intent": "Summary the status of the accounts" }
  }
  ```
- Usage: `evifact bal account_id=A1` (shortened to `call`); `evifact daily`; `evifact brief --plan-only`.
- **Power:** Alias ​​is just an abbreviation; Does not add grants, does not override policy/approval, and is recorded on the receipt with his name and actual ability ID.
- **Post:** Local names are not a signed post format; To share a behavior with others, publish a capability/software `.ev` with Manifest, or attach it to a `.evifact` package.
- **Management:** `evifact alias list|set|remove|run <name>` (built-in command names are replay-protected).

## 7. Executing scripts (shebang) and inputs

```ev
#!/usr/bin/env -S evifact run
// report.ev — takes parameters: evifact run report.ev -- --account A1
let a = args.flag("account") ?? args.positional(0) ?? "A1"
let r = read_account_balance(account_id=a)
return { account: a, balance: r.balance }
```

- `args`: A record containing `positional: List<Text>`, `flag(name) -> Text?`, `all_flags: Map<List<Text>>`; Pure function (the effect is not within the program).
- On Windows: `evifact run report.ev --account A1` directly (doesn't depend on the shebang).
- No shell call to expand; No `$VAR` within the text; Every external effect is through declared capabilities.
- The file can be executed without Node and without installing packages; `evifact.exe` Enough.

## 8. Composition of capabilities

- **Inside Ev:** The sealed power is a normal function (`read_account_balance(account_id=...)`); The results can be piped, merged and branched (`par { ... }`).
- **From ability to ability:** An ability can only call another ability defined as a signed function/reference; `caps.call(id, input)` Dynamic Checks statically if id is constant, otherwise requires target traces to be **within** the summoner trace row (and runtime checks for actual grants).
- **Lifting layers:** Converting data into a capability (URL, command, query) does not happen implicitly; You must explicitly convert `url.parse`, `sh.quote`, `text.slug`, or `json.parse(schema=...)`.
- **Installation via CLI/Pipe:** Each step retains its receipt; `evifact explain <receipt>` connects the string (`parent_receipt_id`).
- **Capability templates (assembly):** `evifact compile x.ev --as-cap ...` Converts the Ev program into a capability with IR/manifest after verification; It can then be a target for `call`/MCP/Registry.

## 9. Expansion

- **Bridges** register operations (`http`, `page`, `secrets`, `human`, `model`, `sh`, `fs`) with declared names and effect; A bridge cannot add new grammar or give itself a trace.
- **Standard Library** is numbered and closed (`stdlib_version`); Any addition of standard functions passes the language versioning mechanism (`14` §12) and contract/total tests.
- **Plugins v1:** No native/dynamic code loading inside the process; Heavy plugins are packaged as separate CLI/HTTP/bridge tools or optional isolated WASI component.
- **LSP/Completion:** Two AST/Schemata generators: `evifact doc --ai` for Model, `evifact lsp` for Editor, complete the names of installed capabilities.

## 10. Security in the command surface

- **No bypass via abbreviation:** `-e`, `alias` and `do` all pass the same examiner and grant; There are no silent `--skip-verify`s. Any `--allow-open` (to allow unsealed program) marks the result `limited-guarantees` and prevents sealing/publishing.
- **Secrets:** are passed as references (`--secret example-api-key` or from setup) not as values ​​in `argv`; `argv` appears in the system logs. Any secret in `argv` is rejected/warned.
- **Writing:** In the interactive terminal, approval is requested; Non-interactive are rejected except by explicit institutional policy/prior grant + `--allow-writes`.
- **Output:** Sensitive fields are automatically blocked (`redact`) from stdout/stderr/receipt; `--trace` does not print secrets/session headers.
- **Pipes:** `run -` and `call --input -` check size and formula; Parsing errors are not translated into orders.
- **No shell:** `sh.run(cmd, args=[...])` No shell call; `exec` matches a grace list of grants.

## 11. Flexibility without the clutter

| We want flexibility in… | Mechanism allowed | Forbidden |
|---|---|---|
| Format steps for | Ev programs, `pipe`, `par`, `try` | `eval`/text executed as code |
| Data Entry | JSON/Varargs/stdio/Capabilities | Interpreting untrusted text as a command |
| User shortcuts | Local aliases | aliases Change authority/grants |
| Connecting systems | Bridges that record announced processes | Loading a DLL/plugin into the process |
| Reusability | Sealed abilities, packs `.evifact` | Traceless Universal Library |
| Intelligence | `model.ask` With a planned result (`assist`) | Model signs/gives/executes writing |

## 12. Quick examples

```sh
# Check and format
evifact check script.ev --strict
evifact fmt script.ev --write

# Invoke sealed capability
evifact call read_account_balance@1.2.0 account_id=A1 --json

# From input file
evifact call issue_refund --input @refund.json --allow-writes --dry-run

# Ev program from text
evifact run -e 'let r = read_account_balance(account_id="A1"); return r.balance'

# Script with pipes
evifact run report.ev -- --accounts A1,A2 --json | jq '.data.total_usd'

# Generate a plan from an intent and then run it
evifact do "Send daily balances report" --plan-only
evifact run plan.ev --dry-run

# Aliases
evifact alias set bal 'cap:read_account_balance@1.2.0'
evifact bal account_id=A1 --token-budget 200
```
