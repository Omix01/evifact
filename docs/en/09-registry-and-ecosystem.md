# 09 — Registry and Ecosystem

> The registry **optional** and does not break the local character. Goal: Share trusted capabilities between teams/world without leaking secrets or granting powers.

## 1. Objectives and principles

- **No automatic catalog trust:** Trusted capability requires signature + checks + (where required) clean reboot + local grant from user.
- **There are no secrets in the registry:** The published evidence is completely redacted; Living values ​​stay local.
- **Version immutability:** A published version is not editable; Patch new version; Revocation is a non-delete state.
- **Transparency:** What the test does, what it does not prove, and the level of confidence are made public for each version.
- **Work offline:** The registry is optional; `pull` is stored locally and runs offline; Registry failure does not disable the call.

## 2. Types of publishing

| Type | Hosting | Usage |
|---|---|---|
| **Local/Individual** | Folder `packs/` | Export/Import `.evifact` |
| **Team/Organization** | On-network (Node/Postgres/S3 or Worker+D1) | Policies, approval, internal catalog |
| **General** | Evifact Service (optional) | Community, Popular Abilities, Publisher Reputation |

## 3. Publishing life cycle

```text
pack is signed locally
  → publish --dry-run: preview what will be sent + check secrets + report signature/size/evidence
  → upload (multipart/resumable) with signature request (publisher)
  → Automatic check:
      1) schema/versions/signatures/checksums
      2) secret scan (value/pattern/entropy) on all parts
      3) static policy scan for IR/code (undeclared network/files/processes)
      4) Complete effects vs. IR/code
      5) Check chain/evidence IDs
      6) (Optional/Required) clean replay in an isolated environment for global fixtures/targets
  → Review (automated or human for suspicious cases)
  → Fixed version + examination certificate + trust level
  → Appear in search
```

- **Reject** returns a practical reason (category + `next` + resubmission).
- **Withdrawal/Revision:** `pending_review`, `rejected`, `revoked` (security), `deprecated` (replacement); Revocation occurs via a periodic update/query without silent acceptance.

## 4. Trust Tiers

| Level | Meaning | What it takes |
|---|---|---|
| `local` | User created ability | Local signature as is |
| `community` | Minimum public posting | Signature, secrets/policy check, none clean replay verified |
| `verified` | Scan + clean reboot in registry environment on fixture/generic origin | All of the above + attestation + measured results |
| `verified-session` | An ability that requires a special session/origin; There is no clean alternative | `verified` with announced session limits and local scaling from the publisher |
| `enterprise` | Within an organization | Institution signature + internal policy + audit trail |

`pull --trust` rejects below the required standard; User/policy settings control.

## 5. Registry service (technical reference)

### 5.1 Default option (light): Cloudflare Worker + D1 + R2 (or equivalent)
- `POST /v1/packs` (init/upload/chunks/complete) with request authorization/signing.
- `GET /v1/search?q=&trust=&effect=&target=` — search by name/description/tags/target; Ranking by trust/recency/reputation.
- `GET /v1/packs/{id}/{version}` — manifest + signed chunks link.
- `GET /v1/packs/{id}/{version}/attestation` — Check/Restart Certificate.
- `POST /v1/packs/{id}/{version}/revoke` (owner/admin); `GET /v1/revocations?since=`.
- `GET /v1/stats`, `GET /v1/health`.
- Registry signature for each response/certificate (Ed25519); No keeping users' secrets.

### 5.2 Enterprise Alternative (Node/Postgres/MinIO)
- Same contracts as self-hostable Docker service; SSO/RBAC (admin, reviewer, publisher, reader); network policies; retention; audit; Backup.

### 5.3 Storage and Data
- `packs(id, version, manifest_hash, signer_key, trust_tier, status, created_at, revoked_at, trust_reason)`
- `attestations(pack_id, version, verdict, checks_json, replay_json, sig)`
- `revocations(pack_id, version, reason, severity, announced_at, sig)`
- `publishers(key_id, display_name, keys[], org, created_at)`
- `search_index` (FTS/vector optional).
- No secrets/unredacted evidence objects enter storage; Rejection upon examination.

## 6. Security against abuse

- **Catalog Protection:** Reject packets attempting to hijack a publisher's name/key; Verify ownership via a signed challenge; Reputation/rate limits.
- **Sequential scanning:** Secrets scanning on the entire load (compressed and unzipped), code/IR scanning, file size/number limits, blocking zip slip paths, blocking automatic links/downloads.
- **Clean reboot:** In a container/VM with no network except for fixtures/declared domains, no secrets, with timers and caps; The result is a signed certificate whose numbers are not copied without context.
- **Prompt injection into published content:** README/capability descriptions are displayed to the model as data; No instructions are executed within it; The examiner and the fund are independent.
- **Disputes/Abuse:** Reports, Hide Pending, Security Revocation, Verifiable Account Owner/Publisher, Transparent Change History.
- **Do not link reputation only to downloads:** Popularity can be faked; Trust comes from checking + signing + restarting, not just from the counter.

## 7. Research and discovery (why it matters)

- According to Postman 2026: 37.7% have not enabled any agent discovery and 12.2% see agent recommendations as a major selection factor; Discovery is a market problem.
-Evifact provides:
- a local index of installed capabilities (search/order) within the daemon,
- `evifact_search` with short cards that fit the context,
- Export index of agents (MCP resources/cards),
- The possibility of merging the organization’s internal index with the general index with a clear separation.
- Order of results: target/word matching + trust + recent verification + latency/cost + moderate popularity; Hide `revoked` immediately.

## 8. Packaging and Licenses

- `.evifact` format is open specification (docs/05 + `specs/`); Any tool that can verify/inspection.
- Each package carries its license and author information; The registry prohibits publishing content without a license or that violates the rights of others.
- Evifact same as Apache-2.0 (initial); Community adapters/skills can be MIT/Apache as needed with naming consistency.
- No re-licensing of reference projects; The quote/influence is documented.

## 9. Ecosystem (partners and community map)

- **Community adapters:** adapters for websites/tools/protocols, with node tests; There is no location-specific code in the kernel.
- **Documented capabilities:** `verified` for common SaaS (respecting terms of service); Library examples: reading invoices, exporting reports, form procedures, CLI tools.
- **Ready skills:** Skills for OpenCode/Claude Code/Codex/Hermes; Packages prompts/Code Mode snippets.
- **Integrations:** MCP clients, browsers, automation platforms (n8n/Make/Zapier via REST/MCP), monitoring/CI tools.
- **Blog/Research:** Publishing measurement methodology, benchmark results, open specifications; Attracting institutional adoption starts with transparency.
- **Partner Program:** Self-hosted, institutional support, auditing, industry templates (finance/health/commerce) with privacy commitments.

## 10. Registry success indicators (optional)

- Percentage of packages that pass inspection the first time, review time, `verified` ratio, abuse/revocation reports, percentage of installations that remain active after 30 days, number of capabilities actually called (locally not sent to the registry by default; we measure via optional feedback or user reports).

## 11. What we don't do

- We do not require a mandatory account/connection.
-We do not retain user evidence/sessions.
- We do not allow uploading abilities that contain undeclared writing or secrets.
-We do not rely on closed add-ons/stolen content protocols.
-We do not sell individual usage statistics.
