# 28 — GitHub Repository and Release Diagram: Name, Description, Structure, Licenses, and Hook

> **Purpose:** Convert the layout (`00`–`27`) into a **GitHub repository ready for viewing and adoption**: name, description and identity, licenses, mandatory files, tree structure, README with criteria for successful projects (with ready English text), release sequence, repository/protection/security settings, and an honest traction plan.
> **Status:** December 2026; **No Code Plan** — No operable code yet; Everything that looks like a “command” or “output” is **targeted UX (M0)** and is explicitly labeled as such.
> **Relationship:** Builds on `25` (value/stop), `26` (support/non-claim levels), `27` (ignored dimensions), and `ADR-0037` (vertical slice first), and activates `ADR-0047` in `12`.

## 0. Executive decisions first

| Item | Proposed resolution |
|---|---|
| **Name** | **Evifact** (Evidence + Artifact) — universal, short, pronounced, describing essence |
| **Repository Name** | `evifact` Under an organization/account such as `Omix01` (or temporarily your personal account if you did not create the organization) |
| **Name alert** | General GitHub scan showed `valymirauta/Evifact` (owner association billing, Romania) and `wangchunliu/EviFactGraph`; There is no domain conflict, but the organization/domain/brand must be checked before launch (not verified) |
| **Description (About)** | `Local-first capability compiler + evidence ledger: turn real interactions into sealed, verifiable, reusable tools.` (≈109 characters; GitHub theoretically accepts 350 but the search/cards width cuts it shorter, 40–120 is better) |
| **Arabic description** | “A local capability compiler + evidence registry: turns real interactions into sealed, verifiable and reusable artifacts.” |
| **Tagline** | `Observe once. Verify. Seal. Reuse without the LLM.` |
| **License** | Code, automated specifications, and templates: **Apache-2.0**; Narrative documentation: **CC-BY-4.0**; Tag: `TRADEMARK.md` separate; Contributions with **DCO** No CLA |
| **README** | **Basic English** (`README.md`) for global deployment + **Arabic** (`README.ar.md`); Switch language in the first 3 lines |
| **Release status** | Public repository **Design Preview** (`v0.0.1-design-preview`) with documentation and schematics; Then **`v0.1.0` at M0** with the first real Demo (no “works” ad before it) |
| **Hook** | One sentence + architectural drawing + demo 20–60 seconds in M0 + explicit “Non-claims”; Attract with honesty, not with exaggeration |

> **Timing Decision:** The repository can now be made public as Design Preview to attract review, but **the real launch push is with M0** because the stronger hook is a real demo; An empty warehouse/documentary alone has limited appeal. (It can be kept private until M0 if preferred; the decision at `ADR-0047` is reviewable at the first Demo.)

## 1. Identity, name and description

### 1.1 What appears in “About”, “Topics” and “Social Preview”

- **Description:** The English sentence above (starts with the keywords: Local-first capability compiler / evidence ledger).
- **Website:** `https://evifact.dev` **Only after** domain ownership verification; Otherwise leave the field blank or put a Docs link.
- **Topics (GitHub limit: 20 topics, lowercase letters/numbers/dashes, ≤50 characters):** Choose 12–14 minutes:
  `local-first`, `capability-compiler`, `evidence-ledger`, `rust`, `ai-agents`, `mcp`, `agent-tools`, `capability-based-security`, `audit-log`, `tamper-evident`, `browser-automation`, `llm-native`, `sandboxing`, `policy-engine`
- **Social preview:** PNG/JPG/GIF **<1MB** with dimensions **1280×640** (minimum 640×320) as documented by GitHub; Design: Dark background, `EVIFACT` word, logo, `Observe → Verify → Seal → Reuse` small outline, and `Local-first · Verifiable receipts · No LLM in runtime` badge.
- **Logo/Assets (created later):** `assets/logo.svg` (seal icon + trace block), `assets/banner.svg`, `assets/architecture.svg`, `assets/social-preview.png`, and 512x512 square icon for platforms.

### 1.2 Voice and message (Positioning)

- Evifact **is not** “another agent” nor a “per-SaaS switch”; It is a **true interaction transformation layer → sealed capacity → local reuse with no LLM at runtime** with evidence/receipt history.
- The sentence that a visitor should understand in 5 seconds: “Replace repetitive and expensive LLM calls with sealed, documented capabilities that work locally.”
- What is not written in any public place: “zero errors”, “formally verified”, “exactly-once”, “supports all systems”, “enterprise-ready” before the directory.

## 2. Licenses and rights (files and roles)

| File/Domain | License | Why |
|---|---|---|
| `LICENSE` (root) — Code, `scripts/`, `specs/**` (JSON Schema/EBNF), `templates/**` | **Apache-2.0** | Explicit patenting, corporate-friendly, popular in Rust, allows adoption and copying with notice |
| `LICENSE-DOCS` — `docs/**` (text/charts) and `README*.md` | **CC-BY-4.0** | Share/quote documents with clear attribution; Separates the documentation from the code license |
| `TRADEMARK.md` | Mark statement (not a code license) | Apache-2.0 does not grant rights to the Evifact name/logo; It clarifies that copying is permitted, but without implying endorsement |
| `NOTICE` | Added only when there is content/dependencies that require it | Do not create an empty `NOTICE`; Generated with `cargo-about`/`cargo-deny` at code |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1 (CC-BY-4.0) | A known community standard with a percentage of |
| `CONTRIBUTING.md` | DCO (`Signed-off-by`) | No CLA; inward=outward Apache-2.0 for code and CC-BY-4.0 for documentation; Prevents ownership complexity |
| `SECURITY.md` | Disclosure Policy (not a license) | Private reporting via GitHub Security Advisories, suggested 90-day window, supported releases |
| `GOVERNANCE.md` | Governance document | Leadership by the founding supervisor initially and then expanded with stated standards; ADR for architectural decisions; Lazy consensus |
| `LICENSES/` or `REUSE.toml` | optional later | only if we adopt REUSE; Not necessary for launch |
| SPDX headers | `// SPDX-License-Identifier: Apache-2.0` in the code; `<!-- SPDX-License-Identifier: CC-BY-4.0 -->` in documentation | Automated compliance checking |

**Unbreakable rules:** No secrets in `examples/` or `specs/`; No dependency with incompatible license (CI `cargo-deny`/`dependency-review-action` at code); `Copyright 2026 Evifact Contributors` Temporarily up to a legal entity; **Consult an attorney and check your trademark/domain before public launch** (this is not legal advice).

## 3. Repository tree (day 0 then at code)

### 3.1 Design Preview (now — documentation only)

```text
evifact/
├─ README.md # English (display interface)
├─ README.ar.md #Arabic
├─ LICENSE                    # Apache-2.0
├─ LICENSE-DOCS               # CC-BY-4.0
├─ TRADEMARK.md
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ SECURITY.md
├─ SUPPORT.md
├─ GOVERNANCE.md
├─ CHANGELOG.md               # Keep a Changelog
├─ ROADMAP.md # M0–M4 summary + links docs/10, 22, 26, 27
├─ AGENTS.md # Code Agents Rules: Build/Test/Licenses/No Secrets/No Code Sites
├─ .editorconfig
├─ .gitattributes #LF, linguist classification
├─ .gitignore
├─ .github/
│  ├─ CODEOWNERS
│  ├─ PULL_REQUEST_TEMPLATE.md
│  ├─ ISSUE_TEMPLATE/
│  │  ├─ bug.yml
│  │  ├─ feature.yml
│  │  ├─ design_rfc.yml

│  ├─ dependabot.yml
│  ├─ workflows/
│ │ ├─ docs-verify.yml # Run scripts/verify-docs.mjs
│  │  ├─ license-check.yml
│ │ └─ scorecard.yml # OpenSSF Scorecard (limited permissions + pinning)
│  └─ assets/
│     ├─ logo.svg
│     ├─ banner.svg
│     ├─ architecture.svg
│     └─ social-preview.png   # 1280×640 <1MB
├─ docs/ #00…28 + PROJECT_STRUCTURE.md (sole source)
├─ specs/                     # schemas + evifact-lang.ebnf
├─ templates/                 # capability/program/pilot-scorecard
└─ scripts/
   └─ verify-docs.mjs # Moves the temp verification script to the repository
```

**Notes:** `CITATION.cff` Added at first quotable version; `FUNDING.yml` later when needed; Neither `src/` is fake nor is it a “placeholder code”.

### 3.2 When the code starts (M0, identical to `PROJECT_STRUCTURE`)

```text
crates/ # ev-core, ev-vm, ev-cli ... (Rust, single binary)
packages/# sdk-ts, studio, registry (TS/Worker) later
examples/ # Example M0 loopback HTTP read-only
test/ # fixtures Local only (no external network)
bench/ # measurements with methodology (only published if measured)
site/ # Fixed page/documentation later (GitHub Pages)
```

**Rule:** No code folder is published before `evifact run` runs in M0; `specs/` diagrams remain the source for verification.

## 4. Community and governance files (what each file does)

| File | Mandatory content | Quality of success |
|---|---|---|
| `README.md` | What/For whom + Why + Case + Diagram + Highlight + Example (at M0) + Links + License + Contribution | Visitor gets the idea and finds where to start in <60 seconds |
| `README.ar.md` | Faithful translation with no additional promises; Switch language at the top of the page | No numbers/claims conflict with English |
| `CONTRIBUTING.md` | Dev setup at code, code style/documentation, ADR, DCO, PR review, “No secrets/no site adapter” | New contributor opens first PR without question |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1 + Private means of communication | Handling complaints confidentially |
| `SECURITY.md` | Domain, Releases, GitHub Security Advisories Channel, 90 days, no rewards initially | Private reporting works |
| `GOVERNANCE.md` | Owner/temporary supervisor, promotion criteria, ADR, dispute resolution, issue | No ambiguity in the decision |
| `SUPPORT.md` | Where to ask (Discussions) and where not (Security is private) | Reduce missed issues |
| `CHANGELOG.md` | Keep a Changelog + SemVer before 1.0 | Visible changes for each tag |
| `ROADMAP.md` | M0–M4 with gates, not time promises | Updated at each landmark |
| `AGENTS.md` | Build/test commands, licensing rules, prohibitions (eval/LLM in runtime/network in tests) | Code agents don't break the rules |
| `CODEOWNERS` | `* @maintainer` initially then folders | Auto Review |
| `ISSUE_TEMPLATE/*` | bug (version/environment/steps), feature (value/alternative), design_rfc (issue/decision/alternatives/risks) | Each Issue is executable |
| `PULL_REQUEST_TEMPLATE.md` | What/why/how was it tested/license list/ADR if necessary | Clean quick review |

## 5. BEST POSSIBLE README (DESIGN AND TEXT)

### 5.1 Principles extracted from successful projects
- **First two sentences:** What it is and for whom — before any badge/slogan. (Study of 2,069 README: 77% of >5,000 star projects link documentation, 73% give confirmation, 70% mention license, 61% have image/diagram; and strongest start: sentence + real example + result.)
- **Few badges:** License + Status + CI (on code) only; No wall decals.
- **Short real example** with director; **No fake commands/outputs are displayed before M0** — replace `Target UX (planned for M0)` inside `<details>` with an explicit tag.
- **Links to a few documents** (5–7 entries, no 29), **Image/diagram** One from which the mental model can be understood.
- **Honesty** in the “Status & non-claims” box at the top of the page after the idea; This builds higher confidence than exaggeration.
- **Contribution path** Clear: “How to help now” + Issues tagged `good first issue`.
- **License is mentioned** in the README with the link.

### 5.2 Recommended structure (page order)

1. **Logo + Name + Tagline** (one line).
2. **Short badges:** `License: Apache-2.0` · `Docs: CC-BY-4.0` · `Status: Design Preview (v0.0.1)` · `Roadmap: M0` (and with the code: CI/Scorecard).
3. **Description (2–3 lines):** Problem + audience + solution + “local-first”.
4. **Status callout** (Quote): «🚧 Design phase — the architecture, language spec, and schemas are written. There is no executable release yet; M0 (runnable vertical slice) is in progress.”
5. **Why Evifact?** 4 points: (1) LLM rediscovers the same process every time (cost/delay/non-determinism); (2) Evifact triggers a locally sealed capacity with no LLM; (3) auditable receipts and evidence; (4) Writing at-most-once + policy/isolation instead of “blind trust.”
6. **How ​​it works** — Mermaid chart:
```mermaid
flowchart LR
  A[Observe<br/>browser/API/CLI] --> B[Compile<br/>Ev + IR]
  B --> C[Verify<br/>contracts · conformance]
  C --> D[Seal<br/>manifest + signature]
  D --> E[Reuse<br/>no LLM in runtime]
  E --> F[Watch<br/>drift · receipts]
  F -->|drift| B
```
7. **What's different** — Short table vs: "LLM agents / scripts / RPA / API SDKs": where evidence ledger, seal, capability policy, zero-LLM runtime exists (no claim of unmeasured superiority).
8. **Target UX (M0, not yet shipped)** — `<details>` The expected CLI example contains (not “real output”): `evifact init` → `learn` → `verify` → `seal` → `run`; Only after M0 is it replaced by a real GIF/Output.
9. **Design principles / Non-claims** — Explicit list: no formal verification claim, no exactly-once, no prebuilt connectors for every SaaS, no LLM in deterministic runtime, writes require consent/at-most-once.
10. **Docs** — 6 links: `00` What is, `03` Architecture, `14` Ev Language, `16` Operation/Verification, `23` Reliability/Integration or `26` Integration Mechanisms, `12` Decisions; Then “Full index: docs/PROJECT_STRUCTURE.md”.
11. **Roadmap** — M0–M4 with a line for each stage + link `10`/`22`.
12. **Contributing** — DCO, ADR, `good first issue`, “Review a document/test an assumption/add an example.”
13. **License** — Apache-2.0 for code/schemas, CC-BY-4.0 for documentation, `TRADEMARK.md` for name/logo.
14. **Acknowledgments / References** Later (standards sources, projects that inspired the approach).

### 5.3 Ready text for the first screen in `README.md` (English)

```markdown
# Evifact

**Observe once. Verify. Seal. Reuse without the LLM.**

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Docs: CC-BY-4.0](https://img.shields.io/badge/docs-CC--BY--4.0-lightgrey.svg)](LICENSE-DOCS)
[![Status: Design Preview](https://img.shields.io/badge/status-design%20preview-orange.svg)](CHANGELOG.md)

**Evifact is a local-first capability compiler and evidence ledger.** It turns real
interactions (browser, API, CLI) into verified, sealed, reusable capabilities — then
runs them deterministically **without an LLM in the runtime**, with signed receipts
you can audit.

Read in Arabic: [README.ar.md](README.ar.md)

> 🚧 **Design phase.** The architecture, Ev language, schemas, and threat model are
> written. There is no executable release yet; **M0** (runnable vertical slice) is in
> progress. See [ROADMAP.md](ROADMAP.md) and [non-claims](24-llm-native-universal-layer.md).

## Why Evifact?

- **Stop paying an LLM to rediscover the same workflow.** Learn a capability once, seal it, reuse it.
- **Evidence, not vibes.** Every run can produce a signed receipt and linked evidence.
- **Local-first and small.** One Rust binary, no Node at runtime, no telemetry by default.
- **Safe by construction at the boundary.** Effects are declared; writes need consent and at-most-once handling.
```

> Note: Replace the non-claims link with a stable document at launch; Do not provide numbers/measurements that have not been measured; Put `Target UX (planned for M0)` no fabricated exit.

### 5.4 `README.ar.md`
Same order and single language (Saudi/Simplified Standard Technical), keeping the English terms (`capability`, `evidence ledger`, `receipt`, `M0`) in parentheses; No translation of different numbers/promises; Toggle link at the top; Arabic/English links test in CI.

## 6. The Hook: How to attract people quickly and honestly

### 6.1 The Hook Ladder (5 seconds → 5 minutes pyramid)
| Level | Origin | Message |
|---|---|---|
| **5 seconds** | Social preview 1280×640 + README title | Name + “Reuse without the LLM” + Seal/Evidence format |
| **15 seconds** | First 3 lines + status box | Problem: LLM consumes tokens and rediscovers; Evifact operates locally sealed capacity |
| **60 seconds** | Short GIF/asciinema (after M0) + diagram | `learn → verify → seal → run` with visible receipt/evidence |
| **5 minutes** | Why/What's different/Principles + links `03`/`14`/`16` | Mental model, boundaries, and evidence |
| **30 minutes** | Documentation `23`/`26`/`27` + ADRs | Geometric depth and veracity |

### 6.2 Ready-made Hook examples (headings/sentences)
- **Basic hook:** «Your agent learns a workflow once. Evifact seals it so it can run again without the LLM.”
- **Show HN:** `Show HN: Evifact – local-first capability compiler with signed evidence receipts (design preview)`
- **Technical post:** “Why we put an evidence ledger under every agent capability (and what we refuse to claim)”
- **Arabic:** “Don't make LLM rediscover the same process every time: Evifact turns interaction into a sealed capability with an auditable receipt — on-premises and without an LLM in operation.”

### 6.3 Proof assets before launch (don't be fabricated)
- Logo/Banner/Architecture SVG + social preview.
- After M0: 20–30 second GIF (or asciinema + image) showing `init→learn→verify→seal→run` on a local fixture, with a stamped receipt; **Does** show real data/sessions.
- Prominent “Non-claims” page; One honest measurement is better than ten slogans.
- At the first measurement: before/after table (tokens/time/success with Wilson LB95 and methodology) without amplification.

### 6.4 Launch sequence
1. **Now:** Create design preview (public or private), Prepare files, Protect `main`, 3–5 Issues stubs (`good first issue` + 1 RFC + Invitation to review threat model), Discussions.
2. **M0:** Tag `v0.1.0` + Release Notes + GIF + Update README (removing the “No Code” box and adding the real installation) then Announcement.
3. **Channels:** Show HN (honestly and transparently about the situation), r/rust, MCP/Agents communities, Arab technical communities, X/LinkedIn; One message addressed to each channel, no blind copying.
4. **Post-launch:** Pilots with `pilot-scorecard`, case studies, then the registry; No «enterprise-ready» before data.

**Forbidden:** Buying stars/reaction, fake accounts, claiming “zero bugs” or “supports all SaaS”, hiding that the code is not ready.

## 7. Lessons from successful projects (what to copy and what not to copy)

| The successful pattern | Models | How do we apply it |
|---|---|---|
| One sentence + specific audience | ripgrep, uv, tailscale | `Local-first capability compiler + evidence ledger…` in first line |
| First success in less than a minute | uv, Playwright | at M0: one command/tone share + example running on a local fixture |
| Mental Model Image | Temporal, Kubernetes | Diagram Observe→Compile→Verify→Seal→Reuse |
| Product Documentation | Stripe, Rust Book | `docs/` Single Source + `verify-docs` in CI + Short README |
| Honesty and Boundaries | Sigstore/TUF (Threat Model) | Non-claims Box + `SECURITY.md` + ADRs |
| Licensing and Community Health | Apache-2.0/Rust Projects | Apache-2.0 + DCO + CoC + templates + Scorecard |
| A clear release cadence | by projects | SemVer + CHANGELOG + Releases + Roadmap updated |
| Frictionless Community | GitHub Discussions | Templates Issues + `good first issue` + Replies best-effort |
| Visual quality | Linear/Supabase | Social preview/LOGO/README Clean — no “demo project” look |
| **What is not copied** | Noisy features/unmeasured numbers/strict promises timeline | We reject it: documented measurements and limited promises |

## 8. GitHub settings on build (execution menu)

### 8.1 General


- [ ] Public, Default branch `main`, Description/Topics/Website/Social preview (1280×640, <1MB).
- [ ] Discussions enabled (Q&A, Ideas/RFC, Show and tell); Wiki **Closed** (Source `docs/`).
- [ ] Issues is enabled + templates with four templates + `config.yml` directs security to Security Advisories.
- [ ] Releases/Tags + Milestones (M0–M4) + Labels (`good first issue`, `docs`, `security`, `adr`, `m0`, `needs-triage`).
- [ ]`CODEOWNERS`; `AGENTS.md`; `.editorconfig`; `.gitattributes` (LF, linguist).

### 8.2 Branch Protection/Rulesets
- [ ] `main`: Mandatory PR + 1 review + Status checks (`docs-verify`) + Linear history + Prevent force-push + Prevent deletion + Resolve conversations; Merge: Squash (or Rebase with DCO).
- [ ] Tags `v*` protected; `release` Environment with mandatory references in code.
- [ ] DCO check workflow (drops none `Signed-off-by` commits).
- [ ] Auto-delete head branches after merging.

### 8.3 Safety and Quality
- [ ] Private vulnerability reporting is enabled; Dependabot alerts + updates; Secret scanning + Push protection.
- [ ] `docs-verify` workflow (runs `scripts/verify-docs.mjs`) on each PR; Check Markdown links; UTF-8 checking.
- [ ] `license-check` (SPDX headers/`cargo-deny` at code) + `dependency-review-action`.
- [ ] OpenSSF Scorecard workflow (`security-events: write` privileges only, Actions installed with SHA).
- [ ] On code: CodeQL/Rust lint + local tests only + artifact attestations (SLSA provenance) in release.
- [ ] The least valid principle in each Workflow (`permissions: contents: read` by default).

### 8.4 versions
- [ ] `CHANGELOG.md` + GitHub Releases; Tags: `v0.0.1-design-preview` now (optional), `v0.1.0` at M0; No false tags.
- [ ] Release notes: What has changed/how to try/limits/fingerprint/verification.
- [ ] GitHub Pages later for a static page/documentation; Not a requirement for the first launch.

## 9. First Issues/Milestones to launch (3–5 seeds)

| Title | Genre | Why does it attract |
|---|---|---|
| `M0: local loopback HTTP read fixture (learn → verify → seal → run)` | Milestone/Issue | First tryable goal |
| `RFC: receipt & evidence chain format (JCS + Ed25519 + Merkle)` | design_rfc | invites technical reviewers |
| `Threat model review: map OWASP ASI01–ASI10 to Evifact controls` | docs/security | A security expert contributes quickly |
| `Add examples for Evifact language (Ev) programs` | good first issue | An obvious small contribution |
| `Translate core README/docs to English (or review Arabic translation)` | good first issue | Community participation without code |

> Before M0, make “How to Help” = Design Review/ADR/Threat Model/Translation/Schema tests — PRs are not required for unspecified code.

## 10. Definition of Readiness standards

- [ ] `README.md` + `README.ar.md` + `LICENSE` + `LICENSE-DOCS` + `TRADEMARK.md` + `CONTRIBUTING` + `CoC` + `SECURITY` + `GOVERNANCE` + `SUPPORT` + `CHANGELOG` + `ROADMAP` + `AGENTS.md`.
- [ ] `scripts/verify-docs.mjs` is inside the repository and running in CI (no script in temp).
- [ ] social preview 1280×640 + Logo/Outline + Topics ≤20 + Description ≤120 characters for intro.
- [ ] Protection `main` + DCO + Security advisories + Issue templates + 3–5 Issues stubs + Discussions.
- [ ] No promises/numbers/unmeasured outputs; “Target UX (planned for M0)” is tagged; Non-claims phenomenon.
- [ ] Check name/domain/tag (repository `evifact` is under your domain); No confusing conflict with `valymirauta/Evifact`.
- [ ] At M0: True Demo/Release `v0.1.0`/Quickstart Tested on a clean device.

## 11. Risks and limits

- **Name already taken in another domain** (`valymirauta/Evifact`): does not prohibit use but requires tag/domain recognition and inspection; Do not claim ownership of the name globally.
- **No-code documentary repository may not attract stars quickly:** Normal; The real attraction is at M0 with Demo; Don't make noise.
- **Delaying launch until “perfection”:** A trap; Initial launch honestly + updated with better M0.
- **Documentation/Code License Conflicts:** The scope must be made clear in the README, CONTRIBUTING, and SPDX headers and avoid mixed files.
- **Arabic translation lags:** Make `README.ar.md` short and updated with every Hook change; Arabic documents currently remain the planning source.
- **Burn-in/Moderation:** Start with 1 moderator + automation (CI/templates); No SLA promises; `GOVERNANCE.md` shows expansion.
- **Legal/Mark:** Check with an attorney prior to public release and any CRA/AI Act/GDPR claim; No marketing certificates.

## 12. Sources

- GitHub Docs — **Classifying your repository with topics** (≤20 topics, lowercase letters/numbers/dashes, ≤50 characters): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics`.
- GitHub Docs — **Customizing your repository's social media preview** (PNG/JPG/GIF < 1MB; 640×320 minimum, 1280×640 best): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview`.
- GitHub Docs — **Repository description** (Field limit 350 characters theoretically; 40–120 is best for display — based on 2026 analytics): `https://docs.github.com/`; Analytical reference: `https://orviqa.dev/blog/github-repository-description` (December 2026).
- **README Benchmark / 2,069 READMEs** — All Things Open (December 9, 2026): `https://allthingsopen.org/articles/github-readme-study-open-source`.
- **Open Source Documentation Checklist (Top 200 Repositories)** — Zeroserver (December 11, 2026): `https://zeroserver.tools/blog/open-source-documentation-guide`.
- **Google Open Source — Preparing For Release** (README + Apache-2.0 + CONTRIBUTING): `https://opensource.google/documentation/reference/releasing/preparing`.
- **Apache License 2.0**: `https://www.apache.org/licenses/LICENSE-2.0`; **CC-BY-4.0**: `https://creativecommons.org/licenses/by/4.0/`; **Contributor Covenant 2.1**: `https://www.contributor-covenant.org/version/2/1/code_of_conduct/`; **DCO**: `https://developercertificate.org/`.
- **OpenSSF Scorecard**: `https://github.com/ossf/scorecard`; **SLSA 1.1** (Release version): `https://slsa.dev/spec/v1.1/`.
- **GitHub namecheck (public read, December 2026):** `https://api.github.com/search/repositories?q=evifact+in:name` Show `valymirauta/Evifact` and `wangchunliu/EviFactGraph`.
- Internal: `25` §1/§4 (ROI and stop rules), `26` §4 (non-claims), `27` §1–§3 (GAP and appropriate/rejected), `ADR-0037` (vertical slide), `docs/PROJECT_STRUCTURE.md`.
