# 29 — Repository Configuration, Bots and Templates: Successful project-level settings and automation

> **Purpose:** Implement what `28` started in Settings and Automation in workable detail: **Step-by-step repository settings**, **Responsible bot package** (what, why, which permissions, which noise, how to turn it off), **PR templates and Issues**, **Labels/Milestones/Projects/Discussions system**, and **Ready-to-copy files** in `templates/github/`.
> **Status:** December 2026; **No actual repository and no code layout and templates** — GitHub settings have not been created yet, the values ​​here are what you must enter when creating.
> **Relationship:** complements `28` (IDENTITY/LICENSES/README/RELEASE) and activates `ADR-0048` in `12`; Respects `ADR-0037` (do not add features before the vertical slide) and `ADR-0047` (Design Preview then M0).

## 0. Principle: Automation to serve trust and reduce friction, not noise

The best projects are not the ones with the most bots, but the ones that make **first contribution and first answer quick and clear**:

1. **A bot without writing permission except what is necessary**; No bot writes to `main`, nor a personal PAT in Secrets.
2. **Every Action is installed with commit SHA** (no animated tags), and Dependabot/Renovate updates the installation; This is a security condition, not a luxury.
3. **No `pull_request_target` with `checkout` for untrusted PR code** (common injection vulnerability); Only used to read title/files or comment.
4. **Every inspection required must be deterministic and prompt**; Slow or skittish screening kills and breaks trust more than its absence.
5. **Short forms**: ≤7 fields required in forms; We prefer a complete bug report to a 20-field form that the user escapes from. The completion rate of reports is measured after activation.
6. **No artificial interaction bots** (automated stars/follows/comments), and no AI review bots that send code to a third party by default — only activated with explicit consent as code privacy is part of the project values.
7. **Every bot has an owner and a stop button**; Reviewed Quarterly: Does it really reduce friction or add noise?

## 1. Repository Settings — complete list

### 1.1 General

| Setting | Proposed value | Why |
|---|---|---|
| Default branch | `main` | One line, one protection |
| Features | Issues ✅ · Discussions ✅ · Wiki ❌ · Projects ✅ · Sponsors Later | `docs/` is the source, no double Wiki |
| Merge options | **Squash merge ✅** only; Merge commit ❌; Rebase ❌ | Linear date + Uniform PR title matches Conventional Commits; DCO on squash |
| Auto-delete head branches | ✅ | Auto-delete head branches |
| Always suggest updating PR branches | ✅ | Reduces merge conflicts |
| Allow update branch | ✅ (Squash) | Speeds up external PRs |
| Confirm merge / squash options | Squash title = **PR title**, squash message = description/commit list | Ensures a clean release message for release-please |
| Archive / rename | Locked to moderators | Identity protection |
| Releases / Tags | Pages later; Releases at M0; Tags `v*` Protected | No false tags before M0 |

### 1.2 Rulesets (instead of classic Branch Protection)

GitHub Rulesets support **Evaluate** mode before execution; It is implemented by:

**Ruleset 1 — `main` (Target: `refs/heads/main`)**

| Base | Setting | Note |
|---|---|---|
| Restrict deletions | ✅ | No deletion of the main branch |
| Block force pushes | ✅ | with non-fast-forward block |
| Require linear history | ✅ | Compatible with Squash only |
| Require pull request before merging | ✅ | even for admin |
| Required approvals | **0 in Design Preview (one moderator)** → **1 when there is a second moderator** | GitHub does not allow approval of private PRs; Force 1 with one supervisor disrupting the project |
| Dismiss stale withdraw request approvals | ✅ (When reviews are activated) | |
| Require review of latest push | ✅ (When reviews are activated) | |
| Require code owner review | ✅ When there is a team/more than one supervisor | `CODEOWNERS` Ready |
| Require conversation resolution | ✅ | It is forbidden to merge an open discussion |
| Require status checks | `docs-verify` now; `dco`, `pr-title` coming soon; `ci-gate` When code | Quick deterministic checks only |
| Require branches up to date | After fast CI stabilization | Prevents semantic conflicts |
| Require signed commits | ❌ Initially (DCO is sufficient); Reviews with code | add friction for new contributors; Alternative artifact attestations for versions |
| Bypass list | **empty** (Temporary modification documented in Issue/ADR in case of emergency) | Transparency |

> The rule is first created in **Evaluate** mode for a few days (or until the first PR) and then activated; There is no imposition at the first moment without supervision.

**Ruleset 2 — Release Tags (Target: `refs/tags/v*`)**
- Restrict creations/updates/deletions: ✅ (Create tags via the moderator team or GitHub App for release, with bypass set to moderators only).
- It is prohibited to rewrite the `v0.1.0` tag after publishing it.

**Where are settings stored?** Rulesets are managed from the interface or REST API; There is no fully documented standard export/import file, so the setup is documented in `docs/` (this document) and reviewed whenever it changes. Protection is tested by opening a trial PR and ensuring that the tests appear.

### 1.3 GitHub Actions (permissions and risk reduction)

| Setting | Value |
|---|---|
| Default `GITHUB_TOKEN` permissions | **Read repository contents** (not Read and Write) |
| Allow GitHub Actions to create/approve PRs | **Off**; Only opens when `release-please` is activated (or better: a dedicated GitHub App with a short-lived token) |
| Fork pull request workflows | **Require approval for all outside collaborators** |
| Allowed actions | GitHub verified + selected: `actions/*`, `github/codeql-action`, `ossf/scorecard-action`, `actions/dependency-review-action`, `amannn/action-semantic-pull-request`, `actions/labeler`, `actions/first-interaction`, `googleapis/release-please-action`, `lycheeverse/lychee-action` (when adding link check) — added only when needed |
| Workflow permissions | Each workflow file declares `permissions:` as explicit as possible |
| Environments | `release` When code with required reviewers |
| Artifact/log retention | 30–90 days (save space; long-term evidence not in Actions logs) |
| First PR from a new contributor | requires moderator approval before running CI |
| Secrets | No personal secrets; `GITHUB_TOKEN` Enough; Any GitHub App secret is stored in Environment/Secrets and rotated |

### 1.4 Security

| Feature | Activation | Timing |
|---|---|---|
| Private vulnerability reporting | ✅ | Day 0 (links to `SECURITY.md`) |
| Dependabot alerts | ✅ | Day 0 |
| Dependabot security updates | ✅ | Day 0 |
| Dependabot version updates | ✅ via `.github/dependabot.yml` (github-actions now; cargo/npm when code) | Day 0 |
| Dependency graph | ✅ | Day 0 |
| Secret scanning + Push protection | ✅ (General) | Day 0 |
| Code scanning (CodeQL) | ✅ | When there is a code (M0) |
| Dependency review Action | ✅ on PR (fail high) | when lockfiles exist |
| Artifact attestations (SLSA provenance) | ✅ For releases | at the first binary release (M0) |
| OpenSSF Scorecard | ✅ Weekly + on `main` | Day 0 |
| Secret scanning validity checks | ✅ If available for public warehouse | Day 0 (optional) |

### 1.5 Access and Teams

- `maintainers` team (owner + reviewers); Later `triage` and different domains (`core`, `bridges`, `security`, `docs`).
- `CODEOWNERS` refers to the team - replaces placeholder before activation.
- No direct writing powers for any external shareholder; Everything via PR.
- One repository `evifact`; Creating the repository assumes entity/account `Omix01` (not yet created).

## 2. Bots: from essential to deferred to rejected

### 2.1 Tier Zero — Native GitHub capabilities (no installation, no additional permissions)

| Ability | Role | When to activate |
|---|---|---|
| Dependabot (alerts/security/version updates) | Updated dependencies, Actions, and security fixes | Now (actions) / When code (cargo/npm) |
| Secret scanning + push protection | Prevent pushing secrets | now |
| CodeQL | Static analysis | on code |
| Dependency review Action | Prevent injection of a high-risk dependency | when lockfiles exist |
| Native release notes | Release notes from PRs/Contributors | Light replacement if not used release-please |
| Issue forms + PR template | Structured data | Now |

### 2.2 Layer 1 — Bots and core automation (from day zero)

| Tool/Bot | Job | Required permissions | Expected noise | Stop button | Referee |
|---|---|---|---|---|---|
| **`docs-verify`** (our script) | Check documentation/diagrams/links | `contents: read` | Zero (check required) | Delete workflow | **Mandatory** |
| **DCO Check** (`dco.yml` in package — bash with no external Action) | Require `Signed-off-by` on every commit | `contents: read` | Zero; Restart clear | Delete the workflow or make it not required | **Mandatory** |
| **`pr-title`** (`amannn/action-semantic-pull-request`) | PR title in Conventional Commits format (because squash title is date message) | `pull-requests: read` | One comment/check on error | Cancel required check | **Mandatory** |
| **`labeler`** (`actions/labeler`) | PR tag by track (`docs`, `spec`, `ci`…) | `contents: read`, `pull-requests: write` | zero comments; Posters only | Delete the workflow | **Recommended** |
| **OpenSSF Scorecard** (`ossf/scorecard-action`) | Measure repository security health weekly and raise SARIF | `security-events: write`, `id-token: write`, `contents: read`, `actions: read` | Security report only | Delete the workflow | **Recommended** |
| **Welcome** (`actions/first-interaction`) | One comment for the first Issue/PR with guidance to CONTRIBUTING and CoC | `issues: write`, `pull-requests: write` | One comment for each new contributor | Delete the workflow | **Nice optional** |
| **Dependabot config** | Collect Actions/Dependencies updates weekly | Original | PRs are periodic; Groups reduce it | Disable update in settings | **Mandatory** |

### 2.3 Layer 2 — at code start (M0)

| Tool | Function | Notes |
|---|---|---|
| **release-please** | PR release + CHANGELOG + tag from Conventional Commits | Needs permission to create PR from Actions or GitHub App; It is activated when the first code | is issued.
| **CodeQL** | SAST for Rust/TS when present | within GitHub Advanced Security for public repositories |
| **`cargo-deny` / `cargo-audit`** | Licenses, Sources, Vulnerabilities Rust | `deny.toml` Within the repository; At the code |
| **`markdownlint-cli2`** | lint documentation (relaxed rules in `markdownlint.jsonc`) | Optional; It does not disrupt long Arabic tables |
| **`lychee`** | Checking external links periodically (not on every PR) | Completes checking internal links in `verify-docs` |
| **`zizmor`** | Static analysis of GitHub Actions files | Excellent for `pull_request_target` error detection; Add it with your first workflows |
| **Dependabot auto-merge** | Auto-merge patch/minor updates **after** successful checks | via `dependabot/fetch-metadata` and `gh pr merge --auto`; **No major**, nor for Actions major without review |
| **coverage** (Codecov or local report) | Test coverage | Don't make it a hard gate early; Show direction |
| **`cargo-semver-checks`** | Detect public API breakage after 1.0 | when the crates stabilize |
| **`cargo-mutants`** (weekly) | Quality of tests | according to `21`/`23`; Not every PR has to be slow |
| **Harden-Runner** (StepSecurity) | Network egress monitoring in CI | Optional; To be studied after workflows stabilize |

### 2.4 Third layer — later as the community grows (with a portal)

- **Renovate** Replace Dependabot (not both) if complex assembly/scheduling becomes necessary;
- **Stale** only on tagged `needs-info` (30 days then close after 14) — **No** on PRs, `security` or `design-rfc`; For example, it is left until the need for information accumulates;
- **Allstar** at enterprise level to automatically enforce branch policies;
- **backport bot** when there are release branches;
- **preview deployments** (Cloudflare Pages/Vercel) later for Studio only;
- **Codecov/Mergify/Kodiak** Only if native GitHub capabilities aren't enough.

### 2.5 Rejected (with reasons)

| Rejected | Reason |
|---|---|
| Star bots/follows/promotional comments | Cheating harms reputation and violates `28` §6.4 |
| Code review bot in LLM by default (CodeRabbit/others) | sends code to a third party without explicit consent; Only declared opt-in is allowed if the | team desires.
| Bot has PAT/write authority on `main` | Supply chain risk; The branches are already protected |
| `pull_request_target` + checkout for PR code | Known RCE vulnerability/token theft |
| auto-merge for human PRs or major deps | cancels human review |
| Automatic AI closing of Issues | expels contributors; Closing is a human decision |
| Dependabot and Renovate installed together | Double PRs and hype |

## 3. Templates: PR, Issues, Labels, Milestones, and Projects

### 3.1 PR template (in package: `PULL_REQUEST_TEMPLATE.md`)

Sections: **What & why** (1 paragraph + `Closes #`) · **Type** (feat/fix/docs/spec/security/refactor…) · **Scope and design** (Plan Commitment/ADR/No Site Code/On-Code Agreed Writes) · **Verification** (Commands executed and their output; no check claim not executed) · **Risk, compatibility, and rollback** · **Checklist** (DCO sign-off, read CONTRIBUTING/CoC, no secrets, update documentation, license).

**Design Principle:** Reviewer understands change in <60 seconds; Prevents “fuzzy” PR and makes review faster.

### 3.2 Issues forms (Issue Forms — YAML, not Markdown)

| Form | File | Substantial Required Fields | Default Labels |
|---|---|---|---|
| **Bug report** | `bug.yml` | Preflight (research/non-security/no secrets), what happened, expected, reproduce, domain, version/commit, environment, impact | `bug`, `needs-triage` |
| **Feature / capability** | `feature.yml` | Preflight, Issue/Workflow, R Monthly Frequency, Cost/Cost of Error, Proposed Solution, Alternatives, Scope, Willingness to Help, Security/Privacy Risk | `feature`, `needs-triage` |
| **Design RFC / ADR** | `design_rfc.yml` | Context, Proposed Resolution, Alternatives, Consequences, Security/Privacy Impact, Affected Documents, Why Now?, Non-Infringement Assertion and C-01…C-08 | `design-rfc`, `needs-triage` |
| **Integration / adapter** | `integration.yml` | System, skin (REST/gRPC/Webhooks/MCP/A2A/CLI/UI…), version, required support level L1–L5, use case and redundancy, authentication (no secrets), types and idempotency, documentation links, no-credentials testability, integration rules | `integration`, `needs-triage` |
| **Docs / standard-reference** | `docs.yml` | File/section, error, fix, source and date/status, scope | `docs`, `needs-triage` |

**`config.yml`:**

- Contact links: **Special Security Report**, **Discussions**, **Document Index**, **CONTRIBUTING**;
- It is prohibited to convert questions/gaps into general issues.

**Why is this better than most projects?** YAML forms enforce required fields and measure impact (feature form links directly to value gate `R≥100/month` or cost of error in `25`), RFC form links to ADRs, integration form links to L0–L5 levels and prevents ambiguous “switch per SaaS” requests. Each form has ≤7 required fields that are almost essential so that the user does not escape.



### 3.3 Labels system (in package: `labels.yml` + `labeler.yml`)

- **Type:** `bug`, `feature`, `docs`, `spec`, `security`, `design-rfc`, `integration`, `dependencies`
- **Status/Triage:** `needs-triage`, `needs-info`, `needs-design`, `needs-decision`, `blocked`, `good first issue`, `help wanted`, `stale`
- **Priority:** `p0` (Critical/Security/Blocks Everything), `p1` (Blocks Landmark Gate), `p2` (Normal)
- **Area:** `area-core`, `area-security`, `area-bridge`, `area-adapters`, `area-registry`, `area-studio`, `area-docs`, `area-ci`
- **Escalation:** `needs-maintainer`, `duplicate`, `wontfix`

**Grammar:** Lowercase label with lower case letters/dashes; Automated path marking via `labeler` + human status/priority marking; Do not mix genre with field; No automatic deletion of tags when modified (`sync-labels: false`).

### 3.4 Milestones and exit gates

| Teacher | Shortcut goal | Exit portal (remains linked to `10`/`22`/`ADR-0037`) |
|---|---|---|
| **M0** | Vertical slice: `init → learn → verify → seal → run` to read local HTTP loopback + receipt | Real Demo, Clean replay 20/20 (based on `19`/`23`), local tests only, `v0.1.0` |
| **M1** | Hardening: at-most-once writes, policy/approvals, isolation `probe-verified`, Browser Fabric (A then B) | G-Trust/G-Usability gate pass, failover/security checks, no policy bypass |
| **M2** | Modular adapters and integrations (OpenAPI, Webhooks, MCP/A2A…) at levels L0–L5 | Conformance tests G1–G13, “No support” None L5 |
| **M3** | Distribution, registry, signature, and optional transparency | Third party verification of packages/receipts, no PII in public records |
| **M4** | Ecosystem, interfaces and organizations (Studio, SDK, SPIRE/RATS optional) | Value/performance measurements in `BENCHMARKS.md` and `25` | constraints
| **1.0** | Stability and Compatibility | Value/Trust/Usage/Performance/Legal (`G-*`) + `BENCHMARKS.md` |

> The exact details of the scope of each feature remain at `10`/`22`; These tables are for the project board and are not redefined.

### 3.5 Project Board (GitHub Projects)

- **Fields:** Status (`Triage`, `Ready`, `In progress`, `In review`, `Done`, `Parked`), Priority (`p0/p1/p2`), Area, Milestone, Size (optional: S/M/L), Type (`bug/feature/docs/security/rfc`).
- **Views:**
  1. **Roadmap** — by Milestone/Status;
  2. **Triage** — everything new without resolution;
  3. **M0 Board** — needed for the first slide only;
  4. **Good first issues** — `good first issue` + `help wanted`;
  5. **Security** — `security` + `area-security` (no sensitive details; always private disclosure).
- **Native Automation:** When adding Issue/PR → `Triage`; When closing an Issue linked to a combined PR → `Done`; No automatic transition to `Done` no merge/close.
- **Rule:** The painting is not the source of truth; `docs/` The Issues are the source, and the panel displays the status only.

### 3.6 Discussions

Categories: **Announcements** (Admin Announcements), **Q&A** (Usage Questions), **Ideas** (Pre-RFC Ideas), **Design RFCs** (Pre/Post Issue Open Discussions), **Show and tell** (Capabilities/User Experiences), **Polls** (Optional).
- Security Disclosure and Vulnerabilities **Outside** Discussions (Advisories link at `config.yml`).
- Categories are created manually from Discussions settings (there is no configuration file for them) — documented in this document.

### 3.7 Git, Commits, and Branches conventions

- **Conventional Commits** (feat, fix, docs, spec, security, refactor, test, ci, build, chore, perf, revert); Range is optional; A small title begins with a lowercase letter.
- **Squash merge** → the PR address becomes the final commit message; Therefore `pr-title` is required.
- **DCO:** `git commit -s` on every commit; No CLA.
- **Branches:** `feat/<slug>`, `fix/<slug>`, `docs/<slug>`, `rfc/<slug>`, `chore/<slug>`; No long personal branches on the warehouse; forks are welcome.
- **SPDX headers** at code: `// SPDX-License-Identifier: Apache-2.0`; For documentary files: `<!-- SPDX-License-Identifier: CC-BY-4.0 -->`.
- **Arabic/English:** Internal documents are Arabic + English terms; The README, GitHub templates, and Issues are primarily in English with `README.ar.md`.

## 4. Copy-ready package: `templates/github/`

| The file in the plan | is copied to | state |
|---|---|---|
| `templates/github/README.md` | Copy guide (not to be copied) | Reference |
| `PULL_REQUEST_TEMPLATE.md` | `.github/PULL_REQUEST_TEMPLATE.md` | Ready |
| `ISSUE_TEMPLATE/{bug,feature,design_rfc,integration,docs}.yml` + `config.yml` | `.github/ISSUE_TEMPLATE/` | Ready (replace `Omix01/evifact`) |
| `CODEOWNERS` | `.github/CODEOWNERS` | Replace `@Omix01` |
| `dependabot.yml` | `.github/dependabot.yml` | Ready (cargo/npm commented as comments) |
| `labeler.yml` | `.github/labeler.yml` | Ready |
| `labels.yml` | `.github/labels.yml` | Ready to sync |
| `release-please-config.json` + `.release-please-manifest.json` | repository root | at code/version |
| `workflows/docs-verify.yml`, `dco.yml`, `pr-title.yml`, `labeler.yml`, `scorecard.yml` | `.github/workflows/` | Ready (install SHA) |
| `workflows/dependency-review.yml`, `welcome.yml`, `release-please.yml` | `.github/workflows/` | if needed/code (install SHA) |
| `markdownlint.jsonc`, `editorconfig` | Repository root | is ready |

## 5. Gradual activation and measurement

### 5.1 Waves
- **Wave 0 (Design Preview now):** General + Security (0 1 admin approvals, scans `docs-verify`/`dco`/`pr-title`) + Security (private advisories, secret scanning, Dependabot alerts/updates) + Discussions + Labels + Milestones M0–M4 + 3–5 Issues Seed + `docs-verify`/`dco`/`pr-title`/`labeler`/`scorecard` + `CODEOWNERS` + Issues/PR templates + `config.yml`.
- **Wave 1 (M0 / On Code):** required `ci-gate` (build/test/lint/formulas) + CodeQL + dependency review + cargo-deny/audit + release-please + welcome + markdownlint + artifact attestations + `release` environment.
- **Wave 2 (Community Growth):** Limited Stale `needs-info`, Allstar, Renovate if necessary, coverage direction, backport, zizmor, lychee periodic.

### 5.2 Indicators of success (measured, not claimed)
| Indicator | Initial target (not yet measured) |
|---|---|
| Time to first human answer to Issue/PR | < 72 hours (best effort, not SLA) |
| Percentage of bug reports that contain build + version + environment at the first response | ≥ 70% |
| Automated comments per PR | ≤ 1 (welcome/check) No spam |
| Document CI time | < 2 minutes |
| The percentage of PRs that pass the first time | increases after the templates are cleared |
| Stale closures are false | 0 (vs. human review) |
| Review of powers/bots | quarterly |

### 5.3 The Golden Rule
If a bot adds more comments that reduce review time, or a volatile check, it is immediately extinguished. Automation is measured by its impact, not its quantity.

## 6. Risks and limits

1. **Actions Supply Chain:** Any external Action may be compromised; The solution is to install SHA, minimal permissions, periodic review, and `zizmor`. Templates use `@vN` tags to be read-only — they must be installed before activation.
2. **Forcing PR without moderators:** Forcing one approval with a single moderator disables the repository; The portal starts with 0 approvals + checks, and progresses.
3. **Dependabot noise:** Without collecting/limiting PRs floods the repository; Weekly collections are set in template.
4. **auto-merge:** is limited to patch/minor updates after a green CI; Any setup error may incorporate a dangerous change — do not take effect before `ci-gate` is stable.
5. **Long templates:** Contributors may be rejected; We keep required fields limited and review the completion/dropout rate.
6. **Stale:** May close real reports; Only activated on `needs-info` and after human review when in doubt.
7. **Verify settings:** Most of the settings (Rulesets, Discussions, Actions permissions, Security) are not stored in the repository; They must be applied manually from this list and verified with practical testing (PR demo, push push attempt, open demo issue).
8. **Licensing/Legal:** This automation has nothing to do with legal compliance (CRA/AI Act/GDPR); See `27`/`28`; It is not legal advice.
9. **Current limitations:** No physical warehouse has been created; It cannot be confirmed that team names/leagues are working prior to the substitution; Version names of Actions change, so installing with SHA is mandatory.

## 7. Sources

- GitHub Docs — **About rulesets** and **Managing rulesets**: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets`; **Rulesets best practices (GitHub Learn, 2 Oct 2026)**: `https://learn.github.com/well-architected/library/governance/recommendations/managing-repositories-at-scale/rulesets-best-practices`.
- GitHub Docs — **Managing GitHub Actions settings for a repository**: `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository`.
- GitHub Docs — **Syntax for issue forms** and **Configuring issue templates**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms`; `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository`.
- GitHub Docs — **Repository security / Dependabot / Code scanning / Secret scanning / Dependency review**: `https://docs.github.com/en/code-security`.
- GitHub Docs — **Customizing your repository's social media preview** and **Classifying your repository with topics** (as in `28`).
- **Dependabot configuration options** (groups, schedules): `https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuration-options-for-the-dependabot.yml-file`.
- **Renovate docs — bot comparison**: `https://docs.renovatebot.com/bot-comparison`.
- **release-please action**: `https://github.com/googleapis/release-please-action`; **release-drafter**: `https://github.com/release-drafter/release-drafter`.
- **actions/labeler**: `https://github.com/actions/labeler`; **actions/stale**: `https://github.com/actions/stale`; **actions/first-interaction**: `https://github.com/actions/first-interaction`; **actions/dependency-review-action**: `https://github.com/actions/dependency-review-action`.
- **OpenSSF Scorecard Action**: `https://github.com/ossf/scorecard-action`; **Allstar**: `https://github.com/ossf/allstar`.
- **amannn/action-semantic-pull-request**: `https://github.com/amannn/action-semantic-pull-request`; **DCO**: `https://developercertificate.org/` and **Probot DCO**: `https://github.com/probot/dco`.
- **zizmor** (static parsing for GitHub Actions): `https://github.com/woodruffw/zizmor`; **pinact/Dependabot SHA pinning**; **lychee action**: `https://github.com/lycheeverse/lychee-action`.
- **Conventional Commits 1.0.0**: `https://www.conventionalcommits.org/en/v1.0.0/`.
- **README Benchmark (2,069 READMEs), All Things Open, 9 Dec 2026**: `https://allthingsopen.org/articles/github-readme-study-open-source` (as in `28`).
- Internal: `28` (Identity/Licensing/README/Launch), `25` (Value Gateway/ROI), `26` (L0–L5 levels), `27` (PQC/SCITT/OWASP ASI/Freshness), `11` (Quality), `12` (ADR-0048), `templates/github/` package.

> **Syntax note:** Verb/version names in templates (`@v4`, `@v5`, `@v2`…) are reading-only examples and not a specific version recommendation; Install each Action to commit SHA from its current version upon creation (Dependabot updates the installation). GitHub settings change; See the official documentation at build time.
