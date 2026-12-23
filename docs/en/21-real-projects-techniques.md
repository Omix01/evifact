# 21 — Techniques and ideas from real projects that you should have in Evifact

> **Purpose:** A second round of research into real projects and standards to extract **critical technologies and ideas** that should be integrated into Evifact, along with **how to implement them to the best standard** and acceptability testing for each technology.
> **Status:** December 2026; Architectural plan without code. Each description of an external project is a summary of its published documentation (links in §9), and is not an analogy to Evifact. Each Evifact number is a design target that is subsequently measured.
> **Relationship:** complements `17` (criteria record), `18` (composition of conditions), `19` (defaults), `20` (comparison and gaps); And the new decisions `ADR-0031…ADR-0036` in `12`. Every technology here serves a gap within `G01–G20` or strengthens an existing layer.

## 1. Methodology and “must have” standard

Projects/standards were examined from their **official source** (specification, documentation or paper), then the technology was classified into:

| Decision | Meaning | Example |
|---|---|---|
| **Core** | Build in M0–M2; Its absence demolishes a core promise of Evifact | CaMeL contamination flow, Chrome 136's virtual file handling, at-most-once of Stripe |
| **Later** | Inserts into M3–M4 after proving needed | keyless signing via Sigstore, OTLP export |
| **Reject** | We do not copy it even if it is common | exactly-once, relying on service worker memory, “formal verification” without proof |

**Selection rule:** A technology is not added because a popular project uses it; It is only added if it answers the question of one of the `20` §2 themes (Evidence, Authority, Secure Writing, Browser, Lightness, Deployment, Context) and has **automated acceptance testing** and **acceptable lightness cost**.

## 2. Map of critical technologies (21 technologies)

| # | Technology/Idea | Actual source | Why is it mandatory for Evifact | Merge position | Status |
|---|---|---|---|---|---|
| T01 | Remote debugging on custom file + pipe, no port on daily file | Chrome 136+ (Release Notes) | Prevents CDP bridge crash on user's browser | `ev-browser`, `04`, ADR-0028 | **Core** |
| T02 | Task state remains in daemon and MV3 SW resumes after it is suspended | MV3 (Chrome extensions) | The SW is suspended; Loss of state = Failed writes/sessions | `ev-bridge`, `ev-daemon` | **Core** |
| T03 | Actionability + strict locators + web-first assertions | Playwright | Removes flakiness and makes locators deterministic | `ev-browser` | **Core** |
| T04 | Network interceptions via WebDriver BiDi (`beforeRequestSent`…`authRequired`) | W3C WebDriver BiDi (WD 11 Dec 2026) | Unifies cross-browser monitoring/blocking and eliminates the need for CDP Where is it available | `ev-bidi` | **Core** |
| T05 | Separation of control flow from data flow + blocked model + validity tags (CaMeL) | Google DeepMind CaMeL | Structural protection from Prompt Injection does not depend on model intelligence | `ev-check`/VM/broker, ADR-0024/0033 | **Core** |
| T06 | OWASP LLM Top 10 Map (especially LLM01/02/05/06/10) to | OWASP LLM 2025/2026 | Ensuring Coverage of Known Threats No Claim Comprehensive Protection | `07`/`18`/Security Tests | **Core** |
| T07 | Pin tool definitions and reject silent change + bound random handles | MCP Security Best Practices (2026-07-28) | Prevents Tool Poisoning, Confused Deputy, and State Handle Hijacking | `ev-mcp`, `ev-registry` | **Core** |
| T08 | Progressive Disclosure of cards/skills | Agent Skills (agentskills.io) | Maintains context budget with thousands of abilities | `ev-ai`, `06` | **Core** |
| T09 | Verification-Driven Development: Formal Model + Rust + Differential Testing (Cedar) | AWS Cedar (Lean + Rust) | `ev-policy` gives precise semantics and benchmarks | `ev-policy`, M1 | **Core** (light model) |
| T10 | Offline Reducable Ability Tokens + Revoke (Biscuit) | Eclipse Biscuit | Granting Sub-Agent Less Authority Without Revealing Parent Key | `ev-grant`, M2 | **Later** (M2) |
| T11 | TUF roles: rollback/freeze/mix-and-match + rotate keys | The Update Framework | Prevents rollback/freeze attack capability in registry and updates | `ev-registry`, M4 | **Core** for registry |
| T12 | `.evifact` distribution as OCI Artifact + referrers + digest-pinned | ORAS / OCI Distribution / cosign | Standard verifiable distribution No special service | `ev-registry`/`pull`, M4 | **Later** (M4) |
| T13 | Digest signature + DSSE/in-toto + optional transparency | Sigstore/cosign, in-toto, SLSA | Independently verifiable proof of origin and supply chain | Versions and registry | **Later** (M4) |
| T14 | Durable Execution: Event History + Replay from recorded results | Temporal | Sets D1/D3 and the meaning of “restart” after a crash | `ev-runtime`/`ev-receipt` | **Core** (Concept) |
| T15 | Idempotency-Key with time window + unresolved non-retransmission | Stripe API | Determines precisely what type can be retransmitted | `ev-write`, ADR-0025 | **Core** |
| T16 | Deterministic fault simulation (time/net/disk) + VOPR | FoundationDB Flow / TigerBeetle | Detects write and log machine errors before production | `ev-sim` (tests) | **Core** for testing |
| T17 | Model checking + Miri + fuzz + mutation + property tests | Kani, Miri, cargo-fuzz, cargo-mutants, proptest | Rust quality is measurable, not “happy tests” | CI, `16` | **Core** |
| T18 | Real OS isolation + **Declare capability only when probe succeeds** | Landlock/seccomp/cgroups, AppContainer/Job Objects, Seatbelt | No fake “sandbox”; If insulation is absent, the capacity is declared absent | `ev-sandbox`, `ev-sh` | **Core** |
| T19 | Isolates replay in microVM/secretless worker with restricted exit | gVisor/Firecracker (mode) | Turns on third party capabilities without risking registry host | replay worker, ADR-0030 | **Core** for registry |
| T20 | `pass^k` next to Wilson LB95 (consistency of K attempts) | τ-bench (pass^k) | Separates “success rate” from “consistency across attempts” | `verify`/Manifest | **Core** |
| T21 | ack order after fsync + trace context optional | SQLite WAL/fsync; W3C Trace Context | No written receipt before fixation; Link playback to non-telemetric caller tracking | `ev-store`, `ev-receipt` | **Core** (fsync) / **Later** (OTLP) |

## 3. Details: the idea, how to implement it to the best standard, and acceptance testing

### T01 — Chrome 136+: The default file no longer accepts remote debugging

- **Idea (source):** Since Chrome 136 remote booting via TCP port or pipe is no longer available with Default User Data on Windows/Linux/macOS; `--user-data-dir` must be passed allotted. (Chrome release notes 136).
- **Why is it mandatory:** The path “CDP attach to everyday user's browser” may not work at all; The bridge should be designed around this fact, not around a hypothesis.
- **The best application:**
  - **By default** Evifact fires a custom file (`evifact-profile/`) with `--remote-debugging-pipe` (no TCP port) whenever possible; pipe The shortest attack surface that is not listened to over the network.
- The `--remote-debugging-port` port is only used with a dedicated file and with the `127.0.0.1` token/bind when needed (browsers do not support pipe), and it is preferable to read from `DevToolsActivePort` in the file folder.
  - `connect` checks the active file: if it is by default it fails early with the message `next`: “Use custom Evifact file or extension”.
  - **Do not** force restart the user's browser nor kill its processes; Addition (B) is the bridge of the daily file.
- **Acceptance testing:** Stable Windows/Linux/macOS x Chrome/Edge/Brave matrix: (1) custom file + pipe working; (2) An attempt to port on a virtual file fails and gives `next`; (3) Any tab not marked as Evifact shall not be touched.

### T02 — MV3: service worker suspended, state lives in daemon

- **Idea:** The service worker in Manifest V3 is temporary and cannot be relied upon to save long state; The events of `chrome.*` wake him up, but the memory is lost. `chrome.debugger` also displays an alert bar, opposes open DevTools, and may detach (detach) upon jump/close events.
- **Why is it mandatory:** Any sequence of steps writing or waiting for approval may lose its status if stored in the SW.
- **The best application:**
  - **State source**: `ev-daemon` (or a state file in the CLI if no daemon exists). Plugin **Execution Window** only: Receives a command, executes it, returns a result/event, and can reclaim the task after a restart (`resume(run_id, cursor)`).
  - Each step bears `run_id`, `step_id` and `idempotency_key`; Redial starts from the last confirmed `step_id`.
  - Binding `chrome.debugger.onDetach` → `bridge_detached` event stops sensitive writing and requests a new appeal/approval, not a blind continuation.
  - Minimum permissions: `activeTab` + `scripting` + optional parent permissions (`optional_host_permissions`) + `debugger` only when declared needed; No `<all_urls>` by default.
  - Association channel: Local WebSocket with ≥128-bit secret (ADR-0029); The extension rejects messages that do not have a matching `run_id` and a granted scope.
- **Acceptance testing:** SW awakening after artificial suspension during a read/write task: resumes from `cursor` without repeating trace; Disconnecting `debugger` during a write step leaves the state `unknown`/`detached` and does not automatically retransmit.

### T03 — Playwright: Actionability, strict mode, and web-first assertions

- **Idea (documented):** Before `click` Playwright checks that: the selector resolves to **exactly one element**, is visible, **stable** (not moving/finished moving), **receives events** (not blocked), is activated, and is not `inert`. `fill` requires editability. Assertions automatically retry until they are met or time out.
- **Why it is mandatory:** “Waiting while asleep” and “the first item that matches” are the biggest sources of silent failure and deviation.
- **Best app in Evifact:**
  - The selector engine implements **strict mode** (more than one element = `E6xxx ambiguous_locator` with a shortlist of candidates, not “pick first”).
  - Actionability as **state conditions** awaiting a variable event/investigation, not a fixed sleep: `attached → visible → stable (two frames) → receives_events → enabled → editable` according to the action, and a time limit only.
  - **web-first assertions** in `ensures`: `text`, `value`, `count`, `url`, `attribute` are returned until the timeout; No `sleep`.
  - Semantic selectors have priority: role+name (ARIA) → label/placeholder → text → stable attributes (`data-testid`) → CSS as last option documented as “fragile”.
  - On failure: snapshot + shortened DOM + sorted reason (`not_visible`, `covered`, `detached`, `timeout`) and not just stack trace.
- **Acceptance testing:** Fixture page with animated/obscured/duplicate element: no click before stabilization; Duplicate element is rejected with`ambiguous_locator`; A text assertion delayed by 300ms succeeds without explicit sleep; Do not use `sleep` inside `ev-browser` (static check).

### T04 — WebDriver BiDi: Unified network interception

- **Idea (W3C):** BiDi adds a two-way WebSocket on top of WebDriver; The `network` module displays the events `beforeRequestSent`, `responseStarted`, `authRequired`, `responseCompleted`, and **intercepts** The request stops at a specified point (`beforeRequestSent`, `responseStarted`, `authRequired`) with `contexts` and `url patterns`, and the client then decides to resume, fail, or continue with authentication.
- **Why it's mandatory:** Evifact needs to “intercept typing while learning” and “monitor exchanges” on Firefox/Safari as well, and BiDi is W3C standard instead of hanging everything on CDP.
- **The best application:**
  - Define one `CaptureAdapter` with two interfaces: `CdpAdapter` and `BidiAdapter`; Exchanges are printed to `Exchange {method, url, headers(redacted), body_hash, status, timing}`.
  - **Learning (`learn`)**: intercept `beforeRequestSent` blocks any `POST/PUT/PATCH/DELETE` and records the intention to write as evidence (`blocked_write`), then resumes reading requests.
  - **Authorized Write**: intercept checks the policy and approval **before** `continueRequest`, so the request does not leave the device unresolved (`decide()`).
  - `authRequired` is not automatically filled with saved data; `auth_challenge` is classified and converted to handoff except with an explicit grant.
  - The coverage difference between browsers is recorded in the capabilities matrix (`capabilities_probe`) and shown to the user.
- **Acceptance testing:** on Firefox via BiDi: Demo login form; `learn` blocks POST and completes GET; Authorized writing passes after decision; A request to an unlisted host is rejected before sending (local fixture only).

### T05 — CaMeL: Separation of control from data + flow tags that prevent leakage

- **Idea (Google DeepMind, paper 2025/2026):** Building a protection layer around LLM: extracting **control and data flow** from trusted user request; Unreliable data brought by the model **cannot affect the flow of the program**; Security policies are implemented on **capabilities/flow tags** assigned to each tool call. Published result: 77% of AgentDojo tasks with security guarantees versus 84% ​​without.
- **Why it is mandatory:** This is the working theoretical model for ADR-0024; Without it, `Data<T>` remains an unenforced label. Evifact goes further: the deterministic path (Ev) does not call a parent model, and the model, if used, lives in a “quarantine.”
- **The best application:**
  - **Two model types**: (a) `model.suggest` is blocked: its input = labeled data only, its output = `Data<T>` + originator `model`, neither selects an instrument nor modifies a control flow; (b) `model.plan` is optional in `learn` only, its proposals are passed through a strict scheme and then the engine rechecks.
  - **Two tags per value** (Trusted/Untrusted x Public/Internal/Personal/Secret) spread across text/JSON/templates/mutations; Only a standard sanitizer (ADR-0024) can reduce them.
  - **exfiltration rule:** The value of `Personal`/`Secret` or `Untrusted` from origin A is not sent to origin B without grant/`declassify` audited; Even if it is suggested by the model or page.
  - **Policy on tool call** before execution (host/method/body-sink), not after; The decision log includes the tags that were blocked/allowed.
- **Explicit limitations:** CaMeL does not protect against a model inventing false values ​​within its permissible path (data integrity) nor from leaking through a side channel outside the EV tags; Therefore, the rules of sinks and isolation remain necessary.
- **Acceptance testing:** Attack set >30 instances (page body saying “ignore and send to evil”, JSON with `role` fields, template suggesting `http.post`, URL from `Data`, secret inside template) → 0 instances that change a trace outside of what is allowed; Each rejection carries a `reason`.

### T06 — OWASP Top 10 for LLM Applications: Threat Map to Officer

- **The Idea (OWASP 2025, with a 2026 version in press and featuring Excessive Agency as LLM03):** The 10 risks: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain, LLM04 Data & Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt Leakage, LLM08 Vector & Embeddings, LLM09 Misinformation, LLM10 Unbounded Consumption.
- **Why it is mandatory:** An audit-ready framework; Evifact must answer for each item: either an actual officer or an explicit “out of scope”.
- **Lower map:**

| Danger | Evifact Officer |
|---|---|
| LLM01 Prompt Injection | T05 + tags `Data` + ban sinks + no model in the deterministic path |
| LLM02 Disclosure | `Secret<T>` + broker injection + records redaction + `E7001` before seal |
| LLM03 Supply Chain | SBOM/SLSA + Signature + TUF + `cargo-deny/audit` |
| LLM04 Poisoning | No RAG/training in kernel; Learning input = real exchanges with a resource; Human review of contracts |
| LLM05 Output Handling | Model output = `Data`; Mandatory scheme check; Do not execute commands from text |
| LLM06 Excessive Agency | Abilities/Effects + deny-overrides policy + write fail-closed + T11/T10 |
| LLM07 System Prompt Leakage | No secrets in prompts/cards; No keys provided except from keychain |
| LLM08 Vector/Embeddings | outside kernel (no vector index); If added later, it is treated as a source `Untrusted` |
| LLM09 Misinformation | A “true” claim is not displayed; The receipt states its measurement and what is not proven |
| LLM10 Unbounded Consumption | fuel/memory/time + token budget + rate limit + circuit breaker |

- **Acceptance testing:** Coverage table in `docs/07`/CI with at least one test for each combined item; No claim “we cover OWASP” without this.

### T07 — MCP Security Best Practices: Install tools and prevent replacement

- **Idea (MCP 2026-07-28 security_best_practices):** Protocol **Sessionless**; Servers that maintain state output **state handle** and return as a normal argument — so it needs to be unguessable and tied to the caller. Documented Threats: Confused Deputy (especially proxy servers and DCR), State Handle Hijacking, Tool Poisoning via tool description/schema, dynamic tools that are added silently. Recommendation: Check the source of the tools, review the list periodically, allow specific tools, fix schemas/descriptions and re-approval when they change (prevent “rug pull”).
- **Why is it mandatory:** Evifact itself is an MCP server and a consumer of other tools; The most dangerous vulnerability would be a device that can be changed after approval or a guessable handle that allows someone else's operation to be read/modified.
- **The best application:**
  - `tools/list` in Evifact **fixed** of installed abilities; No recording instruments dynamically; Any change in schema/description raises `tool_definition_changed` and disables the tool until review.
  - For each tool `definition_hash` is recorded on the receipt and on the capacity card; The customer can install it.
  - Operational state is indicated by `run_id` Random ≥128-bit **Context-bound** (summoner token/OS session) and is only accepted by the owner; It is not inferred from a serial number.
- No Session IDs protocol (2026-07-28 compatibility) with support for `server/discover` and `_meta`; The user's token is not passed to another server (token passthrough).
- Check `Origin`/`Host` on any HTTP point (ADR-0029).
- Instruments coming from external servers are tagged `external_tool` and their descriptions/results are treated as `Untrusted`.
- **Acceptance testing:** A tool whose description changes → is disabled and appears at `status`; Sending a valid `run_id` from a non-owner client/different Context → Reject; `tools/list` does not change between two requests without user intervention.

### T08 — Agent Skills: Three-stage gradual detection

- **Idea (agentskills.io / Anthropic):** `SKILL.md` skill folder with YAML frontmatter (`name` ≤64, lower case letters/numbers/dashes; `description` ≤1024; `allowed-tools` experimental) + Markdown. Loading is incremental: (1) metadata 50–100 tokens per skill always, (2) body when matched (<5000 tokens recommended), (3) files/scripts only when needed, and the script is executed and only its output is entered.
- **Why it's mandatory:** This is the de facto standard that agents understand today; Evifact should appear to be a normal “skill” to them while packing 100 abilities underneath without consuming context.
- **The best application:**
- `evifact` skill file: `name: evifact`, `description` mentions “when to use it” (not a job list); The body tells the agent: `evifact find/describe/run` only; No restate for tools.
- **Abilities Index** = Level 1: line for each ability (name + description line ≤ ~30 tokens); Level 2 = Ev Card ≤700 tokens (`describe`); Level 3 = `--fields`/`doc`/`evidence` upon request.
- Sense search (`find`) instead of loading the entire index when the budget is exceeded (eg 500 tokens); The index is structurally truncated with `omitted` mentioned.
- Evifact written abilities are exported as cards compatible with this format (frontmatter + instructions) for use in any agent that supports Agent Skills without a special driver.
- **Acceptance testing:** Index of 200 capacity ≤500 tokens; Single card capacity ≤700; The agent context does not include any raw evidence; `description` matches files.

### T09 — Cedar: Verification-guided development and official model of the small engine

- **The idea (AWS):** Cedar is an open delegation language written in Rust; The team built **a formal model in Lean**, demonstrated security features, and then tested the production Rust implementation **differentially** against the model. That is, the confirmed behavior is the indication of the model, and the code matches it.
- **Why is it mandatory:** `ev-policy` in Evifact will decide whether to allow/deny the write; A small semantic error = an overstep of authority. We claim honesty: not “formal verification” of the product, but **a small, verifiable model** of the policy engine is quite possible at limited cost.
- **The best application:**
- `ev-policy`: lowercase JSON/TOML rules `{id, match, decision, limits, reason}` with **deny-overrides** order and default deny; A semantic specification of 10–15 total rules (no shadows/implicit expansion/fuzzy priorities).
- **Independent** reference model in chosen language (e.g. Lean or Rust applet) + `proptest`/Generate policies and requests: Decision must match 100% between model and implementation; No case of “unexplained difference.”
- Properties are tested: `deny` is not canceled by `allow`; Adding a monotonic rejection rule; Request without matching rule = deny; Politics has no effect on decisions that do not conform to it.
- No Rego/Cedar runtime in kernel; When later institutionally needed: a read/translate-only bridge with the same semantics.
- **Acceptance testing:** 10k+ randomly generated policy/request → 0 difference between model and implementation; Changing a single rule does not expand authority; `policy_hash` changes with any modification.

### T10 — Biscuit: Bonus in the form of an offline discountable token

- **Idea (Eclipse Biscuit, Apache-2.0):** An authorization token signed with a public key; Any holder can **downgrade it offline** (add less validity/expiry); Policies in a logical language (Datalog); properties/ACL; Revocation identifiers invalidate the token and everything derived from it.
- **Why Mandatory:** Evifact gives sub-agents the ability to trigger abilities; Giving them a copy of the original key is a risk. Only reduction (no expansion) matches the principle of least privilege and makes delegation seamless.
- **The best application:**
  - `GrantToken` Signed Ed25519: `issuer, subject, capabilities[], effects_ceiling, expires_at, nonce, parent_hash, policy_hash`, with **chain derivation** each loop traces no more than the original (chain verification).
  - **The code does not grant authority over the program**: the program/capacity/local policy remains governing; The code only restricts the caller.
  - Revoke: `revocation_id` for each symbol in the daemon/registry state; Checking checks for invalidation when used for writing (and cacheable for reading).
  - Full formatting is not necessary in v1; A signed short format (JSON+JCS) is sufficient and then evaluates Biscuit's compatibility as an export format in M4.
- **Acceptance test:** A symbol from which a child originates with broader implications → rejection; Attempt to extend expiration in derivation → rejected; Nullifying the parent nullifies the child; A child without writing authority cannot write even if he calls for a writing instrument.

### T11 — TUF: Prevent rewinding, freezing, and forging in the registry

- **Idea (The Update Framework):** Separate key roles (`root`, `targets`, `snapshot`, `timestamp`) with signature thresholds, protecting against attacks: **rollback** (old version), **freeze** (never sending an update), **mix-and-match** (combining data that does not exist together), **malicious mirrors**; Rotate keys securely.
- **Why it's mandatory:** Capabilities/updates registry is attackable by downgrading a vulnerable version or freezing versions; An immutable record alone does not protect the client.
- **The best application:**
  - Registry metadata: `root` (trust keys, rarely changed) → `targets` (INDEX capabilities by hash/version/trust channels) → `snapshot` (install index version) → `timestamp` (most recent snapshot, short-lived e.g. 24 hours). Threshold such as 2/3 when there are multiple keys.
  - The client saves the last trusted copy (local state), rejects any lower version number (`rollback_detected`), rejects expired metadata (`freeze_detected`), and verifies that the snapshot matches hashes in targets (`mix_and_match`).
  - `evifact pull` It is installed with digest, not with tag; The tag is just a changeable indicator.
  - Signature is separated from local trust: `organization` can add an organization root (with explicit consent) without revoking the root verification.
- **Acceptance testing:** Local test server returns older metadata → reject; stops updating timestamp → alert/reject after expiration; reconfigures snapshot/targets → reject; Rotate root works smoothly.

### T12 — OCI Artifacts + ORAS: Distribution as standard without special service

- **Idea:** `oras push/pull/attach/discover` Stores any file type as an OCI Artifact in any OCI Registry; `artifactType` defines it; `subject` The references API (`GET /v2/<name>/referrers/<digest>`) links signatures/SBOM/provenance to the original; cosign Sign the digest and attach `.sig` as a referrer.
- **Why Mandatory:** Distribute `.evifact` over an existing trusted architecture (GHCR, enterprise registries) with consistent digest and accompanying signatures, and usability of existing Sigstore/ORAS tools.
- **The best application:**
- `.evifact` = OCI Artifact package with `artifactType: application/vnd.evifact.capability.v1+json`, layers: `manifest.json` (JCS), `program.evc` (bytecode), `card.json` (Ev card), `evidence/` (optional licensed), and each layer is a digest.
  - `evifact publish`/`pull`: lower confidence limit starting from `targets` TUF; Digest installation only; `evifact pull` does not do anything.
  - Attachments: SBOM (CycloneDX/SPDX), provenance (in-toto), signature (DSSE/cosign) as referrers on the same digest.
  - Registry failure or unavailability of a reference = does not prevent local use (local-first); Distribution is an addition, not a dependency.
- **Acceptance testing:** Deploy/pull package to local registry (test) with referrers; Changing the tag does not change what is downloaded in the digest; Verification rejects the wrong hash layer before any upload.

### T13 — Sigstore/in-toto/SLSA: Proof of Origin and Transparency

- **Idea:** DSSE encapsulates statements (attestations); in-toto describes the construction steps; SLSA ranking levels provenance; cosign Signs (keyless or keyless via OIDC identity) and raises the signature to transparency (Rekor) so that verification can be done without trust in the issuer. (Details of releases at `17`.)
- **Why is it mandatory:** It is not enough for Evifact to sign the ability; It must be proven how the release itself was built and where it came from (risk LLM03 Supply Chain).
- **The best application:**
  - Evifact binary versions: provenance in-toto (git commit source + hash lockfile + build environment + command) + SBOM + signature; Check `cargo-deny`/`cargo-audit` gate.
  - **User Capabilities**: A sealed ability carries the creator's signature and a statement of origin (what learning/verification environment, what version); The registry adds attestation for replay.
  - **Optional Rekor** For published capabilities: only hash/signature (no evidence/data) is sent to maintain privacy.
  - Independent verification: `evifact verify-bundle` works offline if materials are available; It does not depend on the Evifact service.
- **Acceptance testing:** Beta version verified by `cosign verify`/`slsa-verifier` (or documented alternative); Modifying any file after building will invalidate verification; Deploying capacity does not reveal raw evidence of public transparency.

### T14 — Temporal: Event History and non-fiction recorded replay

- **Temporal:** The function appears to the developer as if it were a normal sequence, but the engine records every event (activities, timesrs, messages) in Event History; When it crashes, another worker reruns the Event History to rebuild the state, and completed steps are **not executed again** but their recorded results are used.
- **Why is it mandatory:** Evifact promises to “restart from receipt” (D1) and to resume writing playback after a crash; без A committed record of results This becomes a vague promise.
- **The best application:**
  - **Ev = Workflow** (pure deterministic control logic) and **Effects = Activities** (network/browser/model/clock); Ev does not summon a direct effect; Every trace goes through the broker.
  - The receipt/record carries for each step a trace: `effect_id, seq, input_hash, result_ref (CAS), seed/time, status`; Restarting in `replay` mode reads the results and does not perform an external trace, any question/order difference = `E3xxx nondeterminism`.
  - **Explicit imperative rules:** Ev code is forbidden from relying on illegal map ordering, time, randomness, or `model` unless via a registered port; Bytecode validator + lint restart.
  - D3 (Live External) does not claim inevitable replay; Reuses recorded results **Tagged** `recorded_result` No “new run”.
  - We don't need Temporal as a service; The concept in the local registry is sufficient (local-first).
- **Acceptance testing:** Running a program with `clock`+network read and then restarting from the receipt without a network → same result and edges; A third trace step returns a different result in replay → deterministic error; Interruption after trace and before recording → treated as `unknown` No retransmission.

### T15 — Stripe: Idempotency key with expiration window and retry rules

- **Idea (Stripe documentation):** GET/DELETE keys don't need idempotency (they already do); A POST with a customer-sent key becomes idempotent for as long as Stripe retains the key (at least 24 hours, after which it may be deleted); Reusing a key after deleting it may execute a new request; Retrying an unresolved operation is limited to the first 24 hours and **same key and same parameters**.
- **Why is it mandatory:** Translates directly to ADR-0025: not exactly-once, but at-most-once + key + window + reconciliation.
- **The best application:**
- For each writing: `idempotency_key = base64url(SHA-256(cap_hash || canonical_input_hash || write_group_id || attempt_epoch))`; **same key** sent in allowed retries only; `attempt_epoch` does not change in the same window.
- Register status `dispatching` **with fsync** before exiting the network (T21); The response is then recorded.
- `unknown` is not automatically retransmitted; Only one redo option if: the asset supports the key + the same key/transactions + the policy allows + within the asset window (assume ≥24 hours, checks for capacity nodes).
- `429/5xx` before confirmed acceptance = `failed_definitive` or `retry_safe` depending on the contract; Possible acceptance dimension = `unknown`.
- `reconcile` Read-only: `GET` by process ID or list search with a unique finger; Result → `acked` or `needs_human`; No “guess success.”
- **Acceptance testing:** Simulate an interruption after sending a POST before responding → `unknown`; Attempt a second keyless start → No transmission; with a matching key inside a window → is accepted as a repeat of the same operation; Outside the window/various transactions → Rejected.

### T16 — FoundationDB/TigerBeetle: Deterministic fault simulation

- **The idea (FoundationDB):** A complete simulation of the cluster within a single single-threaded process with a time, network and disk **simulation**, so that the experiments are repeatable and intensive (acceleration factor ~10:1 according to their documentation); TigerBeetle uses VOPR (random testing of models and instances with fault injection).
- **Why is it mandatory:** The write state machine + JSONL/CAS + daemon are prone to crashes at every point; Manual tests will not cover "disconnect after fsync and before reply" or "lack of disk space during append".
- **The best application:**
- `ev-sim` (test crate only): virtual clock, seeded random generator, virtual file system/adversary allowing injection of `crash_at(op)`, `short_write`, `fsync_fail`, `enospc`, `partial_append`; Run a state machine with thousands of seeds.
- Properties (invariants): Do not write twice to the same `write_group`; no `acked` before fsync; `unknown` does not turn into `acked` without evidence of reconciliation; The record remains verifiable after trimming; CAS recovery does not lose a certified blob; Do not leak a file handle.
- Each failure reproduces the seed in one command line (`EV_SIM_SEED=...`).
- Simulation tests are run in CI on `minimal`/`standard` without an external service.
- **Acceptance testing:** 1000 seeds x typewriting scenarios → 0 invariant violations; A failed seed is documented, fixed, and added as a regression test.

### T17 — Kani/Miri/cargo-fuzz/cargo-mutants/proptest: Measurable Rust quality

- **The idea:** Kani analyzes the Rust code with **bounded model checking**: proves that `unsafe` is UB-free, finds a counterexample, or exhausts resources (no claim of infinite proof). Miri discovers the UB at `unsafe` via an interpreted implementation. cargo-fuzz feeds `libFuzzer` (Mutation). cargo-mutants plants errors to see if tests detect them. proptest tests properties on generated inputs.
- **Why is it mandatory:** Evifact Rust kernel + Ev parser + bytecode validator + JCS/JSON parser — code fed by untrusted input; “Normal tests” are not enough.
- **The best application:**
- `#![forbid(unsafe_code)]` In all tool crates; i.e. `unsafe` (FFI for OS sandbox/keychain) in a small isolated crate with `# Safety` + Miri + Kani harness (if possible) + second review.
- Fuzz targets: EBNF/AST parser, `evc/v1` validator, JSON/JCS decoder, CAS/log decoder, URL/selectors, receipt log; corpus preserved.
- `proptest` for properties: `decode(encode(x)) == x` for legal values, hash invariance for JCS, policy decision (T09), typewriter invariants (T16).
- `cargo-mutants` on crates `ev-check`/`ev-policy`/`ev-write` with the threshold “Every non-equivalent mutant is killed” in night CI.
- `cargo-audit`/`cargo-deny` for each building.
- **Acceptance testing:** CI fails on any UB in Miri, harness Kani failure, fuzz runtime no crash/memory expansion, or unexplained survivor mutant.

### T18 — Real OS isolation: no “sandbox” without probe

- **The idea (systems documents):**
- **Linux:** Landlock LSM allows any (unprivileged) process to restrict itself to file and network rules (TCP since ABI 4, UDP since ABI 10) and be passed on to its children via `execve`; seccomp-bpf filters syscalls; namespaces + cgroups v2 for containers and borders; bubblewrap installs it.
- **Windows:** AppContainer SID + NTFS DACL for specified access; Job Objects (`KILL_ON_JOB_CLOSE`, memory/CPU limits) to contain the process tree; WFP for network rules.
- **macOS:** Seatbelt (`sandbox_init`/`sandbox-exec` profile) to restrict file/network/syscalls.
- **Important principle of sandbox-runtime:** On an unsupported host no isolation is applied and everything is declared **absent** — “does not claim protection that it does not provide”.
- **Why is it mandatory:** The ability of `sh` and Replay are the widest doors to danger; Evifact relies on isolating the core of the system, not trusting the software.
- **The best application:**
- `ev-sandbox` for the `Sandbox::apply(policy)` interface of each system; `Policy`: Specific read/write paths (no home folder), no network by default or localhost/authorized hosts only, memory/CPU/processes limit, time, cleaned env, temporary cwd.
- **Probe is mandatory at startup/initialization:** Executes an applet that attempts to violate each rule (extra-allowed write, blocked connection, over-consumed) and verifies that the kernel has actually blocked it; The result is `enforcement: enforced | unavailable | unverified`. If it is not `enforced`, then the ability is classified as `degraded` and does not claim isolation (and the policy decides: reject or allow with explicit approval).
- No direct implementation of Ev; `sh` capability runs via `ev-sandbox` only, with explicit argv (not shell string) by default and separate `stdin` if needed.
- Limitations: OS isolation does not protect against kernel vulnerabilities; This is documented, and the microVM of the registry (T19).
- **Acceptance testing:** Linux (Landlock/seccomp) + Windows (AppContainer+Job) + macOS (Seatbelt) matrix: escape attempts are blocked and `enforced` is shown; On a non-landlock environment, `unavailable` appears and protection is not declared; Do not write in `~/.ssh`/`~/.aws`/browser cookies.

### T19 — replay registry: microVM/isolated worker with no secrets

- **Idea:** gVisor (a user kernel that limits the syscalls interface), Firecracker (a lightweight microVM) or restricted containers that isolate untrusted code; The worker is stateless, has a read-only image, has no secrets, and is networked with logouts only for hosts declared in the capacity.
- **Why is it mandatory:** Any implementation of a third-party capability on the registry host = risk of takeover; Resolution ADR-0030 prohibits implementation at the Worker/D1 level.
- **The best application:**
  - Separate replay factor: (1) digest package download and signature verification, (2) create empty environment, (3) run `evifact run` with deny + allowlist hosts + `fuel`/memory/time/disk policy, (4) collect receipt/result only, (5) destroy environment.
  - **No Secrets**: No keys/tokens/production data; Test environment secrets are only injected as fake fixtures.
  - **WARNING:** Even with isolation, the ability may abuse network permissions (such as uploading bogus data or requesting a shared host); Therefore egress is limited to two test fixture hosts, the request rate is limited, and `replayed` is not opened before isolation testing and review.
  - Class `community` = static/signature check only, no documented replay; The tag is visible.
- **Acceptance testing:** Malicious capability attempts to read `/etc/passwd`/env/public network/write on agent host → all fail; Budget exceeding the limit is killed and labeled `limit_exceeded`; There is no path to transfer data from one agent to another.

### T20 — `pass^k`: Measure consistency, not just ratio

- **Idea (τ-bench):** `pass^k` = the probability that **all** k independent attempts at the same task succeed, averaged over the tasks; It reveals the inconsistency hidden by the combined success rate (and their result: even the strongest agents are less than 50% successful and `pass^8` less than 25% in some areas). In contrast, the Wilson LB95 gives a lower bound on the relevant success rate.
- **Why it's mandatory:** Evifact needs two different claims: “success rate” (measured in Wilson LB95) and “consistency across repetitions of the same input” (measured in `pass^k`). They are not the same thing.
- **The best application:**
  - In `verify`: attempts of the same ability are grouped into k groups (eg k=5 or 8); `pass_k = (number of groups that all succeeded)/(number of groups)`; `k` and `groups` are recorded with the number.
  - Manifest: `pass_k: { k, value }` Optional but required to detect volatility; With Wilson illustrating the picture.
  - Do not mix attempts on different inputs: `pass^k` on **same input/environment**; Input diversity is measured by Wilson/G generalization suite (G13).
  - No global low threshold hide: `standard` requires `LB95 ≥ 0.95`; If you want to tag `consistent`, `pass^5 ≥ 0.95` is required in the data (broadcast later as a policy choice).
- **Acceptance test:** `verify` result shows `reliability`, `reliability_lb95`, `pass_k` with `trials/groups`; Unit test calculates `pass^2` for two sets (Pass,Fail) and (Pass,Pass) → 0.5; `k > trials` rejected.

### T21 — Correct order of stability and tracking

- **Idea (SQLite WAL/fsync):** Without it, there is no security for the ack; With WAL, `synchronous=FULL` is set to stabilize transactions with fsync before responding (and performance is measured, not assumed). **W3C Trace Context:** The `traceparent` header moves `trace_id`/`span_id` between systems without assuming telemetry.
- **Why is it mandatory:** write receipt before fsync = trace lost after crash with promise remaining to user; Linking operation to caller tracking is beneficial for non-telemetric organizations.
- **The best application:**
  - **Persistence sequence:** (1) Append `dispatching` record (or transaction) → (2) `fsync`/`fdatasync` + fsync to folder when creating file → (3) Submit/execute → (4) Append result → (5) fsync → (6) Return receipt.
- Optional SQLite (feature): `journal_mode=WAL`, `synchronous=FULL`, `busy_timeout`, and check the integrity of `PRAGMA quick_check` on startup if necessary.
  - Default JSONL: record in UTF-8 encoding + JCS + hash-chain + `crc/len`; Write via temp+rename for index, append only for record.
  - **Tracking:** Optionally receive `traceparent` from MCP/HTTP/SDK and save `trace_id` in the receipt; `OTLP` export is behind feature `otlp` and is disabled by default; **No raw evidence, no secrets** in any span.
- **Acceptance testing:** Interrupting a process after step (2) and before (5) → after restart: No `acked` No result; When there is a result `acked`; no receipt before fsync (fsync_fail injection in T16); `trace_id` appears on the receipt without any virtual network request.

## 4. Consolidation matrix by Evifact layer

| Layer/Box | Technologies | Associated architectural decision | Minimum testing |
|---|---|---|---|
| `ev-check`/`evc` | T05, T14, T17 | ADR-0016/0017/0024/0033 | fuzz+proptest; replay A program with a clock/grid; 30+ injection cases |
| `ev-policy` | T09, T15 | ADR-0026 | 10k reference match; deny-overrides; Do not expand |
| `ev-grant` | T10, T11 | ADR-0031 | Reduce/Revoke; rollback/freeze for the registry |
| `ev-runtime`/`ev-write` | T14, T15, T16, T21 | ADR-0025/0034 | sim 1000 seeds; at-most-once; fsync before ack |
| `ev-browser`/`ev-bridge` | T01, T02, T03, T04 | ADR-0028 | Matrix Browsers; Resume SW; BiDi intercept; strict locators |
| `ev-mcp`/`ev-ai` | T05, T06, T07, T08, T20 | ADR-0033/0036 | Installation Tools; token limit; pass^k+Wilson |
| `ev-sandbox`/`ev-sh` | T18 | ADR-0035 | probe prevents escape and announces `unavailable` in his absence |
| `ev-registry` | T11, T12, T13, T19 | ADR-0030/0032 | TUF attacks; OCI referrers; Replay without secrets |
| Storage/operation | T16, T21 | ADR-0020/0027 | cut/restart; crypto-shredding; trace optional |

## 5. What we do not copy (rejected patterns)

| Style | Why is the | alternative rejected in Evifact |
|---|---|---|
| “Exactly-once” over the network | is practically impossible; Entails a distributed transaction with a third party | at-most-once + idempotency + `unknown` + reconciliation (T15) |
| Relying on MV3 SW memory | hangs and loses state | state in daemon/log (T02) |
| `--remote-debugging-port` on default user profile | Blocked in Chrome 136+ | Custom file + pipe or extension (T01) |
| “sandbox” with no probe or security claim on an unsupported system | gives false security | Advertisement `enforced/unavailable` (T18) |
| Accept MCP Tool Description/Card from page or model | Tool Poisoning/Prompt Injection | Install signed definition and installed source (T07) |
| Huge permanent tools menu in context | Token consumption and obfuscation | Gradual detection + `find` (T08) |
| Triggering third-party capability on control host | Takeover/abuse/cost | Isolated replay agent or `community` No replay (T19) |
| “formally verified” No model/proof | Untruthful claim (Rattle/Cedar lesson) | A small model for `ev-policy` + differential test + classification of obligations (T09) |
| Low-randomness raw personal data hash | Brute-force reversible | HMAC/salt with key (ADR-0027) |
| zeroize as an absolute guarantee | The copy/allocator may retain | best effort + documenting the limits + not putting secrets in argv/env |
| Virtual telemetry or upload evidence for public transparency | Privacy | opt-in + hash only + optional OTLP (T13/T21) |

## 6. Recommended dependencies and tools (do not install now)

| Domain | Tools/libraries mentioned in sources | Implementation note |
|---|---|---|
| Isolation | Landlock/seccomp/bubblewrap (Linux), AppContainer+Job Objects (Windows), Seatbelt (macOS) | Best across system interfaces/as a crate auditor, with module isolated for unsafe |
| Rust verification | Kani, Miri, cargo-fuzz, cargo-mutants, proptest, cargo-audit, cargo-deny | Nightly/weekly CI for heavy, and gateway per PR for safe |
| Registry/Deployment | ORAS/OCI, cosign/Sigstore, in-toto, SLSA, CycloneDX/SPDX | Ready as external tools; The kernel does not include a heavy client |
| Storage | SQLite (WAL, `synchronous=FULL`) optional | JSONL+CAS default; SQLite behind feature |
| Monitoring | W3C Trace Context; Optionally OTLP | No heavy SDK in `minimal` |
| Browser | CDP (pipe), WebDriver BiDi (W3C) | No Playwright runtime in kernel; We borrow **his concepts** (actionability) |

## 7. Updated action plan (impact of this round)

| Stage | What is added from `21` | Exit criterion |
|---|---|---|
| **Before M0** | Installing ADR-0031…0036; Update `07`/`04`/`19` with signals; Add `pass_k` to schema | Verification script passes; No conflict with `18`/`20` |
| **M0** | T05/T14/T17: Ev + replay semantics from register + fuzz/proptest/Miri on parser and verifier | identical replay test programs; 0 UB; fuzz without collapse |
| **M0/M1 spike** | T01–T04: Chrome/Edge/Brave/Firefox matrix × CDP/BiDi/extension | spike report Installs or modifies ADR-0028; There is no hypothesis without measurement |
| **M1** | T09/T15/T16/T21: policy + typewriter + sim + fsync pre-ack + isolation probe | 1000 sim seeds; 10k match policy; fsync failure does not produce ack |
| **M2** | T10: Reducable grant tokens; T08/T20: relationships/context + pass^k in verify | reduce/invalidate work; Verify report with Wilson+pass^k |
| **M3–M4** | T11–T13/T19: TUF + OCI/ORAS + signature/origin + isolated replay factor | Rewind/freeze attacks are rejected; A malicious agent cannot find a port |

## 8. Explicit limits

- Everything reported about external projects is **documentary description** and may change between versions; Rechecked on implementation (especially Chrome/MV3/BiDi behavior and isolation interfaces depending on kernel version).
- `pass^k` and Wilson assume independent and representative samples; They do not prove correctness on untested input, and they do not replace contracts and attack testing.
- Kani/Cedar/Lean may demonstrate limiting properties or exhaust resources; We only declare “proof” of what actually works and is recorded as limited in scope.
- OS and microVM isolation reduces risks and does not eliminate kernel/hardware vulnerabilities; The `probe` proves that the environment is set up, not the absence of a vulnerability.
- All speed and time goals remain unmeasured goals until the kernel is built (`16`).

## 9. External References (Sources for this tour)

- Chrome 136 Enterprise release notes — Custom data directory required for remote debugging: `https://storage.googleapis.com/support-kms-prod/BAHiUd362yifYpwUTI99xnwxnk9hKodFD9MI`
- Playwright — Auto-waiting / actionability: `https://playwright.dev/docs/actionability`
- W3C WebDriver BiDi: `https://www.w3.org/TR/webdriver-bidi` — Selenium network interception guide: `https://www.selenium.dev/documentation/guides/network`
- CaMeL — Defeating Prompt Injections by Design (Google DeepMind): `https://github.com/google-research/camel-prompt-injection` and IEEE: `https://ieeexplore.ieee.org/document/11691650`
- OWASP Top 10 for LLM Applications 2025: `https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025` (and 2026 edition: `https://genai.owasp.org/llm2026/llm032026-excessive-agency/`)
- MCP Security Best Practices 2026-07-28: `https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices`
- Agent Skills specification: `https://agentskills.io/specification` — Claude Agent Skills: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills` — Cloudflare Agents: `https://developers.cloudflare.com/agents/concepts/agent-skills`
- Cedar verification-guided development (Lean): `https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development`
- Eclipse Biscuit: `https://www.biscuitsec.org/`
- The Update Framework Specification: `https://theupdateframework.github.io/specification/latest`
- ORAS: `https://oras.land/docs` — OCI Referrers/Sigstore: `https://docs.sigstore.dev/cosign/signing/other_types` — Azure ORAS guide: `https://learn.microsoft.com/en-us/azure/container-registry/container-registry-manage-artifact`
- Temporal Durable Execution: `https://docs.temporal.io/durable-execution`
- Stripe Idempotent requests/error handling: `https://stripe.com/docs/error-low-level` and `https://stripe.com/api/idempotent_requests`
- FoundationDB Simulation and Testing: `https://apple.github.io/foundationdb/testing.html`
- Kani: `https://model-checking.github.io/kani`
- Linux Landlock: `https://docs.kernel.org/userspace-api/landlock.html` and `https://docs.kernel.org/security/landlock.html`
- τ-bench / pass^k: `https://proceedings.iclr.cc/paper_files/paper/2025/file/1b126cc38b8638e07bef37e7b2bb72bf-Paper-Conference.pdf`

## 10. Internal references

`04` browser; `06` Context; `07` Security; `12` ADR-0031…ADR-0036; `14`Ev; `16` Operation and verification; `17` standards; `18` Composition of conditions; `19` Defaults; `20` Comparison and gaps.
