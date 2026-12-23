# 05 — Evidence and Capacity Specification (Evidence + Capability IR + Manifest + Receipt)

> These formulas are the **general contract** for Evifact. Official JSON schemas in `specs/`. The values ​​below are illustrative and complement the charts; In conflict the chart is the reference.

## 1. Legal encoding and hashing

- We use **JSON Canonicalization Scheme (RFC 8785 / JCS)** for everything that is hashed or signed.
- Hash: **SHA-256**.
- Text identifiers: type prefix + base32 (Crockford, no ambiguous characters) or subscript hex; We use hex in the examples for clarity.
- Signature: **Ed25519**. The signature is calculated on the JCS bytes of the `{ "body": <record without sig>, "sig_alg": "ed25519", "key_id": "..." }` object or as the schema specifies. Verification does not depend on the order of the keys.
- Signing keys in `identity/` with restricted privileges + copy/import via OS keychain if possible.
- **Independent examiner rule:** Any external auditor can verify the signature/string/identifiers without trusting the Evifact code or its local state (general specification + pack files).

## 2. Evidence Record

`evidence_format`: `"evifact.evidence/v1"` (any different or missing version is rejected by the reader).

### fields
```json
{
  "evidence_format": "evifact.evidence/v1",
  "id": "evd_<sha256-hex>",
  "subject": {
    "identity": {
      "kind": "web-origin|http-origin|grpc-origin|event-source|mcp-endpoint|a2a-endpoint|cli|app|file|binary|custom",
      "canonical": "https://app.example.com",
      "attributes": { "profile": "chrome-default", "bridge": "evifact-extension/1.0.0" }
    },
    "display": { "name": "Example App", "local_path": null }
  },
  "producer": {
    "kind": "adapter|human|agent|compiler|verifier|import",
    "name": "browser-extension",
    "version": "1.0.0",
    "model": null
  },
  "observation": {
    "type": "http-exchange|dom-diff|a11y-snapshot|cli-io|file-diff|screen-state|custom",
    "summary": "GET /api/account returned JSON {balance, currency}",
    "data": { "...": "organized/compressed by type" },
    "data_hash": "<sha256 of JCS(observation.data)>"
  },
  "limits": ["cookies_redacted", "response_body_truncated_1MB"],
  "captured_at": "2026-12-23T10:00:00.000Z",
  "session_ref": "session:<opaque-ref>",
  "prev_hash": "<record_hash of previous ledger record or 32-zero bytes>",
  "seq": 42,
  "sig": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

### ID rules (`id`)
- `id = "evd_" + hex(sha256(JCS({ v: 1, subject_identity: <subject.identity canonical>, producer_kind, observation_hash })))`, where:
  - `observation_hash = sha256(JCS({ type, data_hash }))`.
- `subject_identity` is limited to semantic fields (kind, canonical, attributes) **not** `display` nor caller paths.
- On import/revalidation: `id` is recalculated; Any difference = rejection (`evidence_id_mismatch`). (REA principle that rejects mismatch.)
- Changing any field in `observation.data` changes `data_hash` and `id`; Changing `limits` or `display` does not change `id` (but it appears in `record_hash`).
- Note: `captured_at`, `seq`, `prev_hash` are not part of the semantic note identity; Covered by the log/signature string.

### Ledger string
- Each record is appended in increasing `seq` order:
  - genesis: `prev_hash = "0".repeat(64)`.
- `record_hash = sha256(JCS(record_without_sig_and_record_hash))` which includes `prev_hash`, `seq`, `id` and all fields.
- `sig` signs `record_hash` (or legal object).
- Revalidation goes through the chain from the beginning (or from a signed checkpoint) and verifies:
1. The validity of `id` for each record,
2. `prev_hash[i] == record_hash[i-1]`,
3. The signature for each record (if one exists for the known key) or at least the checkpoint seal,
4. There are no vulnerabilities in `seq`.
- **Merkle checkpoint** Optional Periodic (e.g. every 1000 records or at seal) Merkle root is signed to enable a brief checkpoint (inspiration ISNAD/Proofwright).
- Storage: SQLite WAL for indexing + large objects in encrypted content-addressed files when needed.
- **Redaction:** Redaction occurs **before** appending via policy (`strict`, `local-learn`, …); A record is not modified after appending. The revised evidence bears `limits: ["redacted:..."]`.
- **Secrets:** Secret values ​​are not stored in `observation.data` instead `"redacted": true` or `secret:<handle>` reference; Values ​​live only in the encrypted session store.

## 3. Trajectory

```json
{
  "trajectory_format": "evifact.trajectory/v1",
  "id": "trj_...",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "goal": "Read account balance",
  "bridge": { "kind": "cdp-attach|evifact-extension|bidi|tool-bridge|http|cli|...", "version": "..." },
  "steps": [
    {
      "index": 0,
      "intent": "navigate",
      "action": { "type": "navigate", "url": "https://app.example.com/account" },
      "observations": ["evd_..."],
      "diff": { "type": "dom-diff", "added": ["..."], "removed": [], "changed": [] },
      "classification": "read|write|auth|navigation|noise",
      "write_guard": null
    }
  ],
  "inputs": [{ "name": "account_id", "source": "user|secret|derived", "schema": { "type": "string" } }],
  "outputs": [{ "name": "balance", "schema": { "type": "number" }, "observed_from": "evd_..." }],
  "limits": ["..."]
}
```

- Each step refers to the `evidence_ids` that produced it.
- Semantic differences, types: `dom-diff`, `a11y-diff`, `json-diff`, `stdout-diff`, `file-diff`, `screen-state` (compressed abbreviation, no raw image except upon request).
- Noise steps (`noise`: download, ads, tracking) are classified and do not enter into the capacity unless they affect the conditions.

## 4. Capability IR

`ir_version`: `"evifact.ir/v1"`.

### The idea
IR task directed graph (DAG) with states/conditions; The node is either **deterministic** (code/template/determinant/process) or **uncertain** (classifier decision/possible branch/required inference). Aggregation attempts to make nodes as deterministic as possible.

```json
{
  "ir_version": "evifact.ir/v1",
  "capability_id": "cap_...",
  "version": "0.1.0",
  "name": "read_account_balance",
  "when_to_use": "Read user account balance from Example app after login",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "inputs_schema": {
    "type": "object",
    "properties": { "account_id": { "type": "string" } },
    "required": ["account_id"],
    "additionalProperties": false
  },
  "outputs_schema": {
    "type": "object",
    "properties": { "balance": { "type": "number" }, "currency": { "type": "string" } },
    "required": ["balance", "currency"]
  },
  "effects": [
    { "kind": "net", "target": "api.example.com", "methods": ["GET"] },
    { "kind": "session", "ref": "session:example-app" },
    { "kind": "read", "target": "dom:app.example.com" }
  ],
  "nodes": [
    { "id": "n0", "kind": "http", "deterministic": true,
      "spec": { "method": "GET", "url": "https://api.example.com/v1/accounts/${account_id}/balance", "extract": { "jsonpath": "$" } },
      "requires": [], "evidence_ids": ["evd_..."] },
    { "id": "n1", "kind": "transform", "deterministic": true,
      "spec": { "map": { "balance": "balance", "currency": "currency" } } }
  ],
  "edges": [ { "from": "n0", "to": "n1" } ],
  "preconditions": [
    { "id": "pre_auth", "kind": "session", "check": "session_valid", "evidence_ids": ["evd_..."] }
  ],
  "postconditions": [
    { "id": "post_shape", "kind": "schema", "check": "outputs_match_schema" },
    { "id": "post_balance", "kind": "range", "check": "balance >= 0", "evidence_ids": ["evd_..."] }
  ],
  "uncertainty": { "fraction": 0.0, "classes": [] },
  "limits": ["Requires a logged session if the public path is blocked"],
  "unsupported": ["If you change the /account path manually you may need to recompile"],
  "evidence_ids": ["evd_..."]
}
```

### Supported node types (v1)
`http`, `browser.navigate`, `browser.locate` (semantic locator: role+name/testid/nearby text), `browser.click|type|press|select|upload|scroll`, `browser.extract`, `browser.wait_until` (conditional condition), `cli.exec` (allowed), `fs.read|write` (restricted), `transform`, `assert`, `branch` (deterministic condition on data), `model_classify` (uncertain explicit with bounded bounds and outputs, avoided in deterministic path). **Integration Add-ons (`23`):** `grpc` (mandatory appointments), `mcp.call` (installer `definition_hash`), `a2a.call` (A2A 1.0.x task), `event.emit`/`event.consume` (CloudEvents + AsyncAPI), `webhook.receive` (signature verification before storing).

**Rules of semantic determiners:**
- Preferably `role` + `name`/label, then `testid`/`data-testid`, then close text/sequence; No `nth-child` fragile except as the last option and marked.
- Selector that matches more than one element = **ambiguity error** (`ambiguous_selector`) and is not randomly selected (OpenCode Browse lesson).
- For each determinant `evidence_ids` you prove that it was unique in the observation.

### Determinism ratio (`witnessed-deterministic fraction`)
-Calculated from path steps/decisions: the proportion reproduced with an identical semantic difference across replays, relative to the number of total nodes/decisions.
- It is stored in the manifest with details (`deterministic_nodes/total_nodes`, `trials`).

## 5. Manifest - signed statement of guarantees

`manifest_format`: `"evifact.manifest/v1"`.

```json
{
  "manifest_format": "evifact.manifest/v1",
  "capability_id": "cap_...",
  "version": "1.0.0",
  "name": "read_account_balance",
  "ir_version": "evifact.ir/v1",
  "status": "sealed",
  "target": { "kind": "web-origin", "canonical": "https://app.example.com" },
  "contract": {
    "inputs_schema_hash": "<sha256>",
    "outputs_schema_hash": "<sha256>",
    "ir_hash": "<sha256>",
    "code_hash": "<sha256 or null>",
    "verifiers_hash": "<sha256>"
  },
  "effects": [
    { "kind": "net", "target": "api.example.com", "methods": ["GET"] },
    { "kind": "session", "ref": "session:example-app" }
  ],
  "guarantees": {
    "acceptance_threshold": 0.95,
    "trials": 20,
    "successes": 20,
    "reliability": 1.0,
    "reliability_lb95": 0.8389,
    "ci_method": "wilson95",
    "claim_level": "smoke",
    "determinism_class": "D1",
    "clean_replay": { "trials": 20, "successes": 18, "session_required": true, "lb95": 0.699 },
    "determinism": { "witnessed_fraction": 0.97, "deterministic_nodes": 64, "total_nodes": 66 },
    "latency_ms": { "p50": 420, "p95": 900 },
    "environment": { "os": "win32", "node": "22.x", "browser": "chrome/159", "measured_at": "2026-12-23T10:00:00Z" }
  },
  "verifiers": ["schema", "post_range", "differential_replay"],
  "evidence_ids": ["evd_..."],
  "evidence_root": "<merkle root optional>",
  "limits": ["session_required_for_private_api"],
  "unsupported": ["...", "..."],
  "secret_refs": ["session:example-app"],
  "created_by": { "name": "evifact", "version": "0.1.0" },
  "signature": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

**Mandatory rules**
- `guarantees` Only carry numbers actually measured at the time of verification (no expected/declared values ​​from a model).
- `effects` Must be **completed** (any undeclared effect = rejection in the sandbox). The comparison between the IR and the manifest is made by the examiner.
- `evidence_ids` links knots and claims; Only references can be included for publication (full directories remain local/encrypted).
- `secret_refs` only — any secret value prevents sealing.
- The signature is counted on the manifest without `signature`; Any change after that invalidates the signature.
- `version`: semver. Change IR/checkers/effects = major/minor appropriate; No modification to sealed version.
- **Independent checker** (`evifact inspect-pack` or verification library) rechecks: hash files, signature, matching of the manifest with the IR, completeness of effects, presence of any secret, authenticity of the indicated evidence.

## 6. Receipt

`receipt_format`: `"evifact.receipt/v1"`.

```json
{
  "receipt_format": "evifact.receipt/v1",
  "id": "rcpt_...",
  "run_id": "run_...",
  "capability_id": "cap_...",
  "version": "1.0.0",
  "manifest_hash": "<sha256>",
  "inputs_digest": "<sha256 of JCS(redacted inputs)>",
  "outputs_digest": "<sha256>",
  "started_at": "2026-12-23T10:01:00.000Z",
  "finished_at": "2026-12-23T10:01:01.200Z",
  "outcome": "succeeded|failed|blocked|handed_off|cancelled|timed_out",
  "verdict": { "ok": true, "postconditions_passed": ["post_shape", "post_balance"] },
  "effects_observed": [
    { "kind": "net", "target": "api.example.com", "method": "GET", "allowed": true },
    { "kind": "write", "target": "https://api.example.com/v1/orders", "allowed": false, "blocked": true }
  ],
  "evidence_events": ["evd_..."],
  "reused_evidence_ids": ["evd_..."],
  "limits": [],
  "signature": { "alg": "ed25519", "key_id": "k_...", "value": "base64..." }
}
```

- The receipt is attached to the operation log (and a separate attachment evidence log/index) and signed; It is not rewritten.
- `inputs_digest` on cleaned entries (no raw card numbers/passwords on receipt).
- Every undeclared effect is recorded `allowed:false, blocked:true` and given `outcome: "blocked"` (or `failed` as the case may be) and is not implemented.

## 7. Context Card

`card_format`: `"evifact.card/v1"` — ≤ 60 target tokens (preferably ≤ 40).

```json
{
  "card_format": "evifact.card/v1",
  "id": "cap_...",
  "v": "1.0.0",
  "name": "read_account_balance",
  "when": "Example account balances",
  "in": ["account_id:string"],
  "effect": "read",
  "ok": 1.0,
  "p95_ms": 900,
  "href": "evifact://cap/cap_..."
}
```

- No secrets, no implementation details; Details via `describe`.
- `effect` Category Summary: `read | read-session | write | write-approval | exec`.

## 8. Ability Pack (`.evifact` Pack)

Compressed/content-addressable tar archive:
```text
pack/
  manifest.json # Signed
  ir.json
  code/ # Optional (JS/TS compiler, no undeclared access)
  verifiers/verifiers.json
  evidence/redacted/*.json # shared/redacted evidence (optional)
  README.md # Human: what to do, limits, requirements
  signatures/ # additional signatures (publisher/registry)
  checksums.json
```
- Installation checks for: checksums, signature, schema, absence of secrets, manifest/IR matching, and clean reboot if required by the registry.
- The package is scannable with tools without Evifact (general specification + independent verification library).

## 9. Format versions and compatibility

| Formula | v1 | Change rules |
|---|---|---|
| Evidence | `evifact.evidence/v1` | semantic change = v2; Optional fields are accepted when expansion safe |
| Trajectory | `evifact.trajectory/v1` | — |
| IR | `evifact.ir/v1` | New intentions/nodes announced at `capabilities` |
| Manifest | `evifact.manifest/v1` | — |
| Receipt | `evifact.receipt/v1` | — |
| Card | `evifact.card/v1` | — |

- Evifact reader rejects unknown higher versions (`unsupported_format_version`) with `next: upgrade`; Don't guess.
- `x-*` field is not allowed in signature/security objects (strict schema).

## 10. Serial number flow (stamping steps)

1. Checking the IR diagram + checking secrets + checking the parameters.
2. Generate/update validators of variances (Schema/Range/Postcondition/Counterfactual).
3. Run verification: N differential replays + holdout + clean replay (depending on policy).
4. Calculate statistics and choose `acceptance_threshold` (policy or default 0.99 for ≥20 attempts; smaller thresholds require approval).
5. Constructing the manifest from actual measurements; Account for completed `contract` hashes and `effects`.
6. Signing the manifesto; Create `.evifact` if requested; Save it as content-addressed.
7. Register state `sealed`; No modification after that.
