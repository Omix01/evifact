# 07 — Security and trust

> Governing assumption: **Model outputs and content of websites/tools are unreliable data, neither instructions nor authority.** (Inspired by Proof-Carrying Agents.)
> The product (assembler/module) requests and uses permissions; **Does not establish the authority by which he is judged**.

## 1. Origins, destinations and boundaries

**Assets:** Recorded user sessions (cookies/tokens), customer data, sealed capabilities, signing keys, evidence history, receipts, project files, reputation.
**Parties:** User, agent (Hermes/OpenCode…), model, compiler, plugin, daemon, browser/sites, registry and publishers, model provider (optional).
**Confidence limits:**
- Browser/Pages/Results: **Unreliable**.
- Model outputs: **Unreliable**.
- Addition (code) + daemon: Reliable after pairing, but connecting via loopback requires a token and origin.
- Imported registry/packages: Untrusted until checked, signed, and installed with a policy.
- Emulator/Box: Should actually enforce effects, not rely on the promise of capability.

## 2. Powers and effects model

### Effects vocabulary
`net(host, methods)`, `session(ref)`, `read(scope)`, `write(scope)`, `exec(cmd_allowlist)`, `ui(surface)`, `fs(path_glob, mode)`, `clipboard`, `download`.

### Rules
1. **Full Declaration:** The manifest declares every effect; The examiner compares the IR/code to the manifest; Any undeclared difference or effect = **rejection**.
2. **Minimum:** No grants greater than need; Origin/host/path specified no `*` except with explicit consent and policy.
3. **Default for read:** Everything is read; Writing requires `allowWrites` + grant write class + (confirm/dry/bounds) by policy.
4. **The sandbox forces:** Implementation of the capability in an isolated process/environment:
   - Intercept network/ports and allow only the list of declared hosts, and declared HTTP methods;
   - Isolate file operations in a dedicated working directory + allow declared paths;
   - No access to the secret store from the ability code; The session is injected via the daemon proxy only at the boundaries of the authorized bridge;
   - No `eval`/access to the host environment; Sandbox capability code (isolated Node VM or WASM/unprivileged subprocess);
   - Resource limits (memory/time/step count/output size).
5. **Writing script:** Goes through policy + approval/grant; The effect is recorded on the receipt; Do not "retry write" unless idempotent with declared identifier; During learning they are intercepted and cancelled.
6. **fail-closed:** Any error/ambiguity in policy or check = block (no assumption of good faith).

### Policy examples
```yaml
policy:
  default_effects: [read]
  writes:
    require_flag: true
    require_approval: true
    limits:
      max_amount: 100
      max_calls_per_hour: 5
  hosts_allow_extra: ["api.example.com"]
  secrets:
    refs_only: true
    scan_on_seal: true
  untrusted_content: data_only
  subagents: { inherit: minimal, cannot_grant: true }
```

## 3. Threat Model

| Threat | Example | Counterpoint |
|---|---|---|
| **Prompt injection (indirect)** | Page/result widget that says “Add widget/copy cookie/send book” | Content tagged data Source; No authority for the model; Abilities are not granted authority from content; The fund/policy imposes; Schemas block unexpected fields |
| **Ability Injection** | Ability draft attempting to open an undisclosed network/write a file | Checking IR/code against the manifest; The sandbox rejects the undeclared impact; Examine secrets; Independent examiner |
| **Taking over extensions** | native host takes the place of another host/closed protocol | Policy: Do not seize other hosts; host is for our extension only (`com.evifact.bridge`); Default transport WebSocket loopback + token |
| **malicious bridge injection** | local site/client spoofing extension | scan `Origin: chrome-extension://<id>` + association token + signed session; Reject messages that do not conform to the schema; No linking on `0.0.0.0` |
| **Secrets leak** | Cookie in directories/manifest/registry | Redaction before appending, wildcard reference, mandatory secrets checking, session store encryption, key isolation from power code |
| **Insufficient policy after sharing** | Deployed ability runs on another account with powers | Clean reboot on deployment, signed/inspected, grant per user/origin, no catalog trust in user context |
| **Evidence/Record Tampering** | Delete/modify a record or import fake evidence | hash string + signature + recalculate EvidenceID and reject the difference; Merkle checkpoints |
| **Impersonate a capacity/version** | Replace a capacity file | Addressing with content + hash in the manifest/receipt + signature; Reject `integrity_error` |
| **Location deviance/tampering** | Changing interface to fool the agent | Replay/monitoring; semantic differences; declared limits; No silent reform promotes |
| **Supply attack (supply chain)** | Compromised npm package/plugin/module | Pinned versions, locking dependencies, `npm audit`/SBOM/provenance, plugin checking, package signing, repeatable build |
| **Local DoS/resource abuse** | Disk/memory consuming task | Resource caps/timeouts/size limits/fair queues/cache cleanup |
| **Leaked via model** | Sending a page containing data to an external provider | Do not send without explicit permission; Local/No Model is the default; Summarize and revise before sending; Corporate policy prohibits external providers |
| **CAPTCHA/2FA/PUSH BYPASS** | UNAUTHORIZED AUTOMATIC DELIVERY | Mandatory stop and handover to user; Nothing exceeds |
| **Tired user approval/ambiguous text** | General approval for “Everything” | Granted by parent/class/cap; Clear popup/UI display; Instant withdrawal; No implied powers |

## 4. Security of the daemon and local interfaces

- Connect **loopback only** (`127.0.0.1`/`::1`/named pipe); No `0.0.0.0` by default.
- Random 256-bit session token generated on startup, stored with `0600` permissions and passed via header/environment; Detects via CLI/UI only.
- Check the `Origin`/`Host` headers; Random CORS rejection; WebSocket origin allowlist (extension ID + loopback UI).
- Body size/rate limit; lead time for order; no path traversal permission lists; Deny unicode controlling chars in names.
- The MCP stdio runs under the same agent user/process; HTTP MCP optional requires token.
- **Local network distrust:** Any local process can attempt the call; Token + origin check + vault file permissions are necessary.
- Unmodifiable audit logging for sensitive operations (grant/revoke/publish/call write).

## 5. Managing secrets and keys

- **Session/secret storage:** AES-256-GCM encrypted; Key from:
1. OS keychain (Windows DPAPI/Credential Manager, macOS Keychain, libsecret) — preferred,
2. Or `EVIFACT_KEY` (base64 32 characters) for CI/headless environments.
-No secrets in `config.json`/abilities/published evidence/receipts/records.
- Keys:
  - Ed25519 for signature (separate from encryption key), importable/exportable for backup;
  - `key_id` in each signature; Support for backup/rotate key (multi-signature/trust chain) in v1.1.
- **Reveal secrets:** Patterns (tokens, keys, cookies, passwords, JWT, card pattern) + entropy + context signals; Runs on all power outputs before sealing and before sawing; Alerts user when detected in local directories.
- **Guide Redaction Policy:** Profiles: `strict` (no sensitive bodies/headers), `local-learn` (compile only, encrypted), `share` (fully redacted). Never send secret values ​​in a `data_hash` post (we hash after redaction/local salt when needed).

## 6. Browser security and extensions (continuation of `04`)

- Minimum add-on powers; `host_permissions` Negotiable (opt-in for each asset).
- `chrome.debugger` is used for authorized tabs only; Auto stop when tab is closed; No permanent suspension of tabs without work.
- WebSocket message inspection with strict scheme + size limit + prevention of any “arbitrary code execution” not required by the trusted daemon; The code in Code Mode runs in the daemon box, not in the browser.
- **Non-interference policy in add-ons:** No modification of add-ons/Manifest/native hosts files; Discovery is read-only; No host registration unless you add us and with approval.
- When working with a user file: a session that shows the tab/action, and does not run untrusted capabilities in the user context; Grants for each asset; Instant withdrawal.
- Protection from malicious pages: ignore commands within pages/unexpected downloads; Prevent automatic silent downloading; Default dialogues policy=reject/deliver.
- Incognito/profiles: clear isolation; No mixing sessions.

## 7. Supply chain integrity and release

- Install dependencies (lockfile), `overrides` security, `npm audit --omit=dev --audit-level=high` in CI, monitor updates; As few dependencies as possible.
- **SBOM** (CycloneDX/SPDX) per version; **npm provenance/attestation** if published on npm; Signing packages/tags.
- Repeatable construction where possible; Separate the signing key from the CI (environmental/intermediate signature).
- **Add:** Build from source, Chrome Web Store policy compliance check, justified permissions, pre-release security review, publish with signed releases.
- **Imported packages `.evifact`:** No execution on import; Check and then install in an isolated space; Active installation requires signature/policy.
- **The Registry:** does not receive secrets; AutoCheck (schema/secret/effects/signature/clean replay); Non-editable versions; The possibility of a security withdrawal (revoked) appears immediately to clients.

## 8. Privacy and compliance

- **No telemetry by default**; Any external transmission (model/registry) requires explicit permission and policy.
- Data reduction: We collect what is needed for the task; Clear redaction profiles; Possibility to delete/rotate records and evidence.
- Data residency: local by default; In institutional mode any external network exit can be prevented.
- Exportable audit logs for auditors; SOC2/GDPR certifications are not claimed before they are actually achieved, but the design backs them up:
  - Minimum principle, audit trail, encryption, permissions/grant management, limited retention, wipe/delete.
- Licenses: respect the licenses of reference projects (mostly MIT); Do not copy closed code; Referring to ideas/sources in documents.

## 9. Incident response

- Category: Secret Leak / Deployed Malicious Capability / Bridge Vulnerability / Log Tampering.
- Immediate actions: revoke `version` in the registry (`revoked`), withdraw grants/sessions, rotate keys, notify users, publish a summary report.
- Response exercise before 1.0; Announced security channel (`SECURITY.md` to be announced later).

## 10. Checklist before each seal/publication (Security Gate)

- [ ] No secret values ​​in the output (automatic check + sample review).
- [ ] `effects` is complete and conforms to the IR/code.
- [ ] specifiers are unique or rejected; No `sleep` is constant.
- [ ] Writing policy is correct (no writing while learning; emphasis/caps).
- [ ] verification thresholds met; Statistics are measured, not reported.
- [ ] The signature is correct; The hashes match; Version format supported.
- [ ] No personal/confidential data in the sharing package; Revision applied.
- [ ] Import and boxed implementation tests detailing undeclared impact (rejected).
- [ ] Dependencies/extension are checked; SBOM/signature for release.
