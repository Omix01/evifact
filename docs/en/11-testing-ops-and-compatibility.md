# 11 — Testing, Quality, Operations, and Compliance

## 1. Test strategy

### Test pyramid
| Layer | Scope | Tools | Mandatory examples |
|---|---|---|---|
| **Unit** | Pure scope, canonicalization, IDS, schema, policy | `node:test` + `assert` | JCS vectors, EvidenceID mismatch, trace prevention, tag generator |
| **Properties/Fuzz** | hash strings, JSON, delimiter elections, URL parsing | property tests + generators | modifying a record is always detected; Malicious names/paths |
| **Contract** | Adapters, MCP tools, REST, Extension protocol | schemas + mock peers | Each bridge declares capabilities/limits; WS messages rejected when token is in short supply |
| **Integration** | HTTP fixture, SQLite, daemon, CLI | Local fixture server | learn→compile→verify→seal→call via CLI/API/MCP |
| **E2E** | Real browser (Chromium headless/Chrome) + add-on | Playwright/CDP + fixture pages | Read table/model/grid/intercept write/dialogue/upload/download |
| **Security** | Reject unannounced trace, prompt injection, secret, association, replay replay | Hacking scenarios | 0 success on all bypass attempts |
| **Performance** | overhead, memory, boot | microbenchmarks | Matching budgets `03` |
| **Compatibility** | Node/OS versions/browser/MCP clients | Matrix CI | Supported versions only; Top express rejection |

### Rules
- **No external network:** All tests on localhost; The model provider is mocked or disabled; Optional tests only with an environment variable.
- **No constant sleep in tests:** Waiting for a condition; Deadlines are ceilings.
- **Deterministic:** Fixed random seeds where necessary; Simulated time tests where possible.
- **Security tests the behavior of rejection**, not just the behavior of success.
- **Boundary Coverage:** `next` errors are tested; Every `code` in the enumeration has a test.

### CI matrix
- OS: `windows-latest`, `ubuntu-latest`, `macos-latest`.
- Node: 22.x, 24.x (depending on feature support; `node:sqlite` available on 22+).
- Steps: install (lockfile) → lint/typecheck → unit/property → contract/integration → build → windows-path/unicode tests → security checks (`npm audit --omit=dev --audit-level=high`) → SBOM/package.
- **Browser tests:** Linux: Chromium headless installed; macOS/Windows: Chrome if available; Inconclusive for external PRs if the environment does not provide a simulated alternative; nightly for real Chrome/extension tests.
- **Nightly Cycles:** Token/time benchmark, dependency checking, extended E2E testing, database migration testing from previous version.

## 2. Local test environment (Fixtures)

- `fixture/http`: Local API with GET/POST/PUT/DELETE, session authentication, redirects, pageflow, rate, errors.
- `fixture/web`: Pages: table/list, form, iframe, dialogs (`alert/confirm/prompt`), upload/download, late-appearing element, double-delimited DOM (for ambiguity detection), intercepted type page, simple `chrome-extension://` demo page.
- `fixture/cli`: stdout/stderr/exit codes/interactive commands.
- `fixture/mcp`: Demo MCP server to test bridges.
- **No real service calls** in tests; Any optional/marked live test.

## 3. Manage issues and contracts

- Semver per package; changesets/log changes; Tags (`vX.Y.Z`).
- Format versions (`evidence/ir/manifest/receipt/card`) are independent within the package; rejection of the highest; At least support `N-1` or a declared deprecation policy.
- **Backward Compatibility Policy:** No jailbreak in MCP/HTTP/CLI before major + 6 months notice; Adding only optional fields is safe; Security formulas `additionalProperties: false` are changed with a new version.
- **SQLite migrations:** Numbered files + upgrade test + pre-migration backup + `schema_migrations`.
- Channels: `latest`, `next` (beta); Install the enterprise version via lockfile/package manager.

## 4. Quality and safety in the sawing line

- Mandatory audits of paths: canonical/evidence/seal/runtime/daemon-auth/extension messaging/registry audit.
- Automated checking: schema validation, secrets checking in the repository, CodeQL/SAST (if available), `npm audit`, signing/publishing provenance, SBOM.
- **Dependencies policy:** Minimum number, installed with fine/lock versions, monitored for updates, no security exceptions without documentation.
- **Reproducible version** where possible; archiving artifacts; Published checksums.
- **Security portal** before each release (`07` list).

## 5. Operations

### Installation and diagnostics
- install `npm i -g evifact` or binary (later via pkg/SEA); `evifact doctor --verbose` gives a cleaned up shareable report.
- **Extension:** From Chrome Store (stable/targeted) or unpacked developer/enterprise policy download; Settings page explaining permissions.
- **Update:** Checking local version; No silent self-update for daemon (notify + upgrade command); The add-on is updated via the browser.

### Local monitoring and diagnosis
- Cleaned (`logs/`) rotating JSON records (no secrets/objects) with levels; `run_id`/`request_id` for tracking.
- Local metrics: time, success, cache, errors; Displayed in `status`/UI; Do not send externally.
- **Otel optional** For export to an institutional complex with approval.
- Diagnostic commands: `evifact doctor`, `bridge status`, `evidence verify-ledger`, `status --json`.

### Backup and recovery
- Backup: `evifact backup --out file` (db + carefully encrypted optional keys + packs); Verified refund.
- Periodic recovery test; Losing the private key does not prevent verification (the public key), it prevents a new signature.
- Keep/Rotate: Limit settings for disk/days; Large records/evidences can be cleaned while maintaining the chain (checkpoint).

### Internal SLOs (for domestic/institutional product)
| Indicator | Target |
|---|---|
| Daemon availability (during session) | 99.9% (automatic restart on failure) |
| Response time `call` (local overhead p95) | ≤ 50ms |
| cold start time | ≤ 2s (daemon ≤ 500ms) |
| Loss of receipt after completed playback | 0 |
| Record/ability modification detection | 100% |
| upgrading migration success | 100% success on supported versions |

### User support (if available)
- Issue templates with `evifact doctor --json` (refined) and versions; `SECURITY.md` for the security reporting channel; record changes; Discussions/Questions.

## 6. Target compatibility matrix (1.0)

| Item | is supported in 1.0 | Notes |
|---|---|---|
| **Windows** | Windows 10/11 x64 (arm64 experimental) | paths/permissions/pipes; Test paths spaces/Unicode |
| **macOS** | 13+ (Intel/Apple Silicon) | Keychain/Permissions |
| **Linux** | Ubuntu 22.04+/Debian 12+/Fedora Modern | XDG; headless CI |
| **Node.js** | 22 LTS, 24 LTS | ESM only; `engine` frank |
| **Chrome/Chromium** | 144+ (official CDP attach) and modern MV3 | We announce which version is supported |
| **Edge/Brave/Vivaldi/Arc** | Additional testing via extension/CDP | The state of each browser in `doctor`/docs |
| **Firefox** | BiDi (0.9+) | Limited capabilities announced |
| **Safari** | WebDriver (Beta/After 1.0) | Less capabilities; No CDP |
| **Clients (MCP)** | Hermes, OpenCode, Claude Code, Codex, Cursor, any MCP | MCP + REST + SDK Contracts |
| **Python** | 3.10+ (SDK) | Post/Parallel |
| **SQLite** | 3.45+ (via Node) | WAL |
| **Cloud Browsers** | Later via adapter | No architectural change |

## 7. Operating institutions

- **Internal Deployment:** `evifact daemon` on developer machine (virtual) or internal server for sharing; Authentication/token, file permissions, audit log, distributed policy (`policy.yaml` + signature).
- **Approvals:** In non-interactive environments, writing requires pre-authorized grant with limits or default denial; No silent overtaking.
- **Privacy:** The `no_external` setting prevents any external connection (including the model/registry); `air-gapped` mode depends on local imports.
- **Licensing and Compliance:** Apache-2.0; Export SBOM/Notifications; Audit data is exportable in documented format (JSONL/Parquet later).

## 8. Error Code Catalog (Reference)

| Category | Codes |
|---|---|
| Usage | `bad_request`, `invalid_input`, `unsupported_format_version`, `not_found`, `conflict`, `version_mismatch` |
| Bridge/Browser | `bridge_unavailable`, `bridge_disconnected`, `needs_consent`, `permission_denied`, `debugger_busy`, `tab_closed`, `ambiguous_target`, `timeout`, `download_blocked`, `dialog_blocked` |
| Politics | `policy_blocked`, `write_requires_consent`, `effect_not_declared`, `limit_exceeded`, `rate_limited` |
| Verification/Safety | `verification_failed`, `threshold_not_met`, `secret_detected`, `integrity_error`, `signature_invalid`, `evidence_id_mismatch`, `ledger_broken` |
| Operating | `capability_stale`, `precondition_failed`, `postcondition_failed`, `handoff_required`, `user_cancelled`, `resource_exhausted`, `internal_error` |

All error: `{ ok:false, code, message, next, details? }`; `next` A single executable statement.

## 9. Migration and changes guide

- Any change in item format (evidence/ir/manifest/receipt/card/grant) raises version number + migration/converter; Do not change fields silently.
- `evifact upgrade --check` displays the changes; Migrations are run once in a transaction with a backup.
- When a feature is removed: 6 months advance notice + uptime warning + documentation of the replacement.
- **Agent compatibility:** Adding new tools does not break the old; MCP surface is stable; If a tool is added, it is hidden except in a request/profile so that the context card does not become bloated.
