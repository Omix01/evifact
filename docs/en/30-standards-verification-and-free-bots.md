# 30 — Standardization and verification for PRs, Issues, and Repository: Check Matrix, Free Bots, and Gap Registry

> **Purpose:** Answer three questions before creating the repository: (1) **Which standards** do we adhere to for each contribution type and how do we **automatically verify** them; (2) any **free bots/services** worth adding to the public repository at no cost, privacy risk, or noise; (3) **What are the gaps and errors** in the current package `templates/github/`, what is being fixed now, and what is being postponed.
> **Status:** December 2026; **Plan + Templates + Local Validator only** — No GitHub repository created yet, no CI checks actually run on GitHub. Everything described as “free” is a condition documented by the provider with a verification date, not an eternal promise.
> **Relationship:** complements `28` (identity and launch) and `29` (settings/bots/templates), and activates `ADR-0049`; Links templates to `17`/`19`/`23`/`25`/`26` criteria.

## 0. Honest rule: There is no “free forever no problem”

1. **“Free forever” is not a standard contractual term**: GitHub offers some features for free for public repositories, providers like `pre-commit.ci` write “always free for open source repositories” on their page, and others offer a community layer. Terms or limits may change; So we adhere to the rule: **We do not depend on an external service in the critical integration gateway**, and any external service added is optional and has a stop button.
2. **“Without any problem” is impossible**; Alternative: Reduce risks to an acceptable extent by:
   - Prefer **native GitHub** then **stateless Actions** (no external account, no additional token, no code upload).
   - Minimize permissions (`contents: read` by default), block `pull_request` with PR code checkout, pin all action to **commit SHA**.
   - No bots sending code to third parties by default (LLM review/cloud analysis optional with explicit consent).
   - Each bot has an owner, a stop button, and a trace meter**; If the noise increases, it turns off.
3. **Public repository** is a requirement for most freeware; If converted to private, different billing/limits may apply (especially GitHub Actions and security features).
4. **Actual installation of Actions**: Templates use read-only `@vN` tags; The verifier warns about it until it is replaced by a full SHA from the current version at the time of creation.

## 1. Criteria and validation: a matrix for each contribution type

**Implementation levels in this table:**
- **Ready in package** = The file is located at `templates/github/` and passes the local validator.
- **Required upon build** = Manual GitHub setup from `29` §1 Not stored in the repository.
- **At code (M0)** = Activated with the first Rust/TS code.
- **Targeted** = Specification planned at `17`/`23` and not yet implemented.

| Domain | Standard/Rule | Automated screening | Human portal | Level |
|---|---|---|---|---|
| **PR title** | Conventional Commits 1.0.0 (`type(scope): subject`, subject starts with a lowercase letter) | `workflows/pr-title.yml` (`amannn/action-semantic-pull-request`) + `pr-title` status check | Admin review; Because the Squash title becomes the commit message | **Ready in the package** (Requires SHA) |
| **DCO signature** | Developer Certificate of Origin 1.1: Each commit holds `Signed-off-by: Name <email>` (`git commit -s`) | `workflows/dco.yml` (bash inside repository, no external action) | when squash final commit | **Ready in package** |
| **PR Description and Verification Evidence** | PR Template: What/Why, Type, Scope, Verification (no unexecuted scan claim), Risk/Rollback, Checklist | No full automated scan; The existence of | sections can later be checked by supervisor review; The template reduces questions | **Ready in the package** |
| **Issues Forms** | GitHub Issue Forms YAML: allowed keys, `name`/`description`/`body`, unique `id`, `input/textarea/dropdown/checkboxes/markdown/upload`, `required: true|false` elements, labels defined, `config.yml` with `blank_issues_enabled` and HTTPS links | `scripts/validate-github-kit.mjs` (Zero dependency local auditor) + Open Beta Issue before launch | Review `needs-triage`; Report completion is measured | **Ready in package** |
| **Path tags** | `labels.yml` is the source; `labeler.yml` uses **same** names (Type/Action/Area canonical) | Validator rejects any tag in `labeler.yml` that does not exist in `labels.yml` | Human tag for status/priority | **Ready in package** (fix name collision) |
| **Workflows Security** | Less permissions, no `write-all`, no `pull_request` with checkout for PR code, SHA installed, no YAML secrets | Validator checks permissions, `pull_request` and SHA; It is recommended to add `zizmor`/`actionlint` later | Review when adding workflow | **Partial** (SHA and zizmor deferred) |
| **Documentation and internal links** | Markdown is non-empty, no U+FFFD, relative links work (ignoring code blocks), JSON/JSONC correctness | `scripts/verify-docs.mjs` + `verify_evifact_plan.js` Current plan | Content review | **Ready in package** (`docs-verify.yml` running validators) |
| **External link checking** | External link dead or blocked/rate limited | `workflows/lychee.yml` Weekly/On Demand (`lycheeverse/lychee-action`) | No PR gate (to avoid volatility) | **Optional ready** |
| **Spelling errors** | Correction of words in code/documentation | `workflows/typos.yml` (`crate-ci/typos`) | No | **Optional ready** |
| **Secrets** | Prevent push of Tokens/Keys | GitHub Secret scanning + Push protection (general, enabled in settings) + Human check in template | Review | **Required upon build** |
| **Dependencies** | Vulnerability update and alert | Dependabot alerts/security updates + `dependabot.yml` (Weekly groups, Actions now) + Dependency review (on lockfiles) | Review of major's PRs | **Partial** (cargo/npm pending) |
| **Code analysis** | SAST for Rust/TS | CodeQL (free for public repositories) + `cargo-deny`/`cargo-audit` At code | Review of results | **At code (M0)** |
| **Repository Security Health** | OpenSSF Scorecard | `workflows/scorecard.yml` Weekly + on `main` | Periodic Review | **Ready in Package** (Requires SHA) |
| **Versions** | Conventional Commits + SemVer + CHANGELOG | `release-please` At Code + Tag `v*` Rule Protected | PR Approval Version | **At Code (M0)** |
| **Contracts/Standards** | OpenAPI 3.1/3.2, JSON Schema 2020-12, Arazzo 1.1, AsyncAPI 3.1, CloudEvents 1.0.2, RFC 9110/9457… (as in `23`) | Local fixtures tests G1–G13 and `ev-adapter` | Contract Review | **Targeted** (No code yet) |
| **Confidence/Evidence** | `verify-docs` for the plan; Later `evifact check/verify/seal` and gates `16`/`23` | Nothing yet | Nothing yet | **Targeted** |

### 1.1 What is considered “required” in a Ruleset versus “guideline”?
- **Required in merge gateway (deterministic and fast):** `docs-verify` now; `dco` and `pr-title` when activated; `ci-gate` at the code.
- **Indicative/Periodic:** `scorecard`, `lychee`, `typos` (can be made required later after stabilization), `zizmor`, `cargo-mutants` weekly.
- **Human:** Code review/ADR, shutdown decision, write-up/release approval, and any escalations `security`.
- **Golden rule:** We do not set volatile checking (external network/service) as a merge condition; If we need it, we make it periodic with a human alert.

## 2. Register free bots and services (verified December 2026)

### 2.1 GitHub Native — Free for public repositories

| Feature | Free condition (according to GitHub documentation) | Value | Notes/permissions |
|---|---|---|---|
| **Actions on public runners** | Standard GitHub-hosted runners on public repositories **Free and does not deduct from included minutes** | Run `docs-verify`/DCO/PR title/labeler/Scorecard for free | Public repository only; Private/internal branches are held accountable |
| **Rulesets** | Available for public repositories (and private depending on plan) | Deletion prevention/force-push, required checks, reviews, tag protection | Managed from interface/API; Put Evaluate before Active |
| **Issue Forms + PR template + Issues templates** | Free | Structured data and routing | Verified locally by auditor |
| **Secret scanning + Push protection** | For public repositories: Secret scanning is free; Push protection for users is activated by default on push for public repositories, and for the repository it is activated from the settings | Preventing the leakage of secrets | It is activated from the Security settings |
| **Code scanning (CodeQL)** | Code scanning is available to all public repositories for free | SAST | when there is a code; Requires workflow |
| **Dependency review** | Available for public repositories | Prevent high-risk dependency in PR | on lockfiles |
| **Dependabot alerts/security updates** | Free (manually activated) | Security alerts and updates | Requires Dependency graph |
| **Merge queue** | Available for public repositories owned by organization | Secure batch merge | No need for Mergify initially |
| **Attestations (SLSA provenance)** | Available for public repositories | Proof of build | on first binary release |
| **Projects / Discussions / Issues** | Free within the plan | Planning and discussion | Manual preparation |

**Sources:** GitHub Docs — Actions billing: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`; GitHub Advanced Security billing: `https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security`; Enabling secret scanning: `https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enabling-secret-scanning-for-your-repository`; Quickstart securing repository: `https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository`; Merge queue: `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/merging-a-pull-request-with-a-merge-queue`.

### 2.2 Actions/Stateless Open Tools (No external service, no cost)

| The tool | What it does | Powers/data | Noise | Governance |
|---|---|---|---|---|
| **`scripts/verify-docs.mjs` + `validate-github-kit.mjs`** | Checking documentation/links/JSON, Issues models, and workflows | `contents: read`; Local | Zero | **Mandatory/Required** |
| **DCO check with bash** | `Signed-off-by` on every commit | `contents: read` | Zero | **Mandatory** |
| **`amannn/action-semantic-pull-request`** | Conventional Commits at PR address | `pull-requests: read` | 1 check/comment | **Mandatory** |
| **`actions/labeler`** | PR tag by path from `labeler.yml` | `contents: read`, `pull-requests: write` | Zero comments | **Recommended** |
| **`actions/first-interaction`** | One-time welcome to the first Issue/PR | `issues: write`, `pull-requests: write` | One comment per contributor | **Nice optional** |
| **`ossf/scorecard-action`** | Warehouse Security Assessment and SARIF Lift | `security-events: write`, `id-token: write`, `contents: read`, `actions: read` | Report only | **Recommended** |
| **`crate-ci/typos`** | Spell check | `contents: read`; Action is stateless | Failed/hangs on error only | **Optional Useful** (template `typos.yml`) |
| **`lycheeverse/lychee-action`** | Checking external links (latest verified version `v2.9.0` on July 9, 2026) | `contents: read`; Network only | Weekly report without automatic closing | **Optional Useful** (template `lychee.yml`) |
| **`release-please`** | PR version + CHANGELOG + tag from Conventional Commits | `contents: write`, `pull-requests: write` (or GitHub App) | PR 1 version | **On code** |
| **`zizmor` / `actionlint` / `pinact`** | Static analysis of workflows, detect `pull_request`/permissions/install stateless | | report | **Recommended when adding workflows** |
| **`cargo-deny` / `cargo-audit` / `cargo-semver-checks` / `cargo-mutants`** | Licenses/vulnerabilities/API breaks/quality tests Rust | Stateless (grid/crates) | Cyclic | **On code** |
| **`markdownlint-cli2`** | for Linux Markdown | Stateless | May object to long Arabic tables/addresses | **Optional with relaxed setting** |

### 2.3 Free community services for open projects — **WARELY OPTIONAL**

| Free Service | Verified (December 2026) | Value | Risk/Privacy | Judgment |
|---|---|---|---|---|
| **pre-commit.ci** | “always free for open source repositories” (pricing page); Paid Special Editions | Automatic format fix + weekly update | External GitHub app + write permission for branches to fix; Requires `.pre-commit-config.yaml` and Python languages | **optional later** (not default as we have `typos`/markdownlint) |
| **Renovate Community Cloud** | Free tier Unlimited public and private repositories; Improved OSS Cloud | Update dependencies with stronger scheduling/bundling than Dependabot | External application + powers; **Not installed with Dependabot** | **Later replacement** Only on monorepo complex |
| **Codecov** | Free Open Source layer for public repositories | PR coverage reports and comments | Uploading coverage reports to an external server; Requires token; Coverage does not make an early gate | **Optional upon code** |
| **SonarQube Cloud (OSS plan)** | Free OSS plan for open source organizations: unlimited analysis of public repositories, branch and PR | SAST/extra quality | A cloud service that imports code/analysis; Requires GitHub organization + external setup | **Optional later** (CodeQL is sufficient by default) |
| **StepSecurity Harden-Runner (Community)** | Community Free for public repositories on GitHub-hosted runners | Network egress monitoring in CI | Adds an external security step/service to the workflow | **Optional after CI stabilization** |
| **Mergify** | Free for OSS projects (and special teams ≤5) | Merge queue + automation | Adds external application; **Native GitHub merge queue is available for enterprise public repositories** | **No need by default** |
| **OpenSSF Allstar** | **OpenSSF-hosted Allstar application has been retired (retired)**; The tool runs itself as an Action or daemon | Enforces security policies | Requires self-running and maintenance | **Deferred/self-only** — do not rely on it as a ready service |
| **CodeRabbit** | Free OSS plan (unlimited reviews of public repositories) | AI code review | Documentation mentions sharing code with OpenAI/Anthropic for review purposes | **Rejected by default** (code privacy); It can only be activated with explicit approval |

**Sources:** pre-commit.ci pricing: `https://pre-commit.ci/`; Renovate Cloud tiers: `https://docs.mend.io/renovate/latest/mend-renovate-cloud-resource-tiers`; Codecov pricing: `https://about.codecov.io/pricing`; SonarQube Cloud subscription plans: `https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans`; Harden-Runner tiers: `https://docs.stepsecurity.io/github-actions/harden-runner/features-and-tiers`; Mergify pricing: `https://mergify.com/pricing`; Allstar (retired hosted app): `https://github.com/ossf/allstar`; CodeRabbit FAQ/privacy: `https://docs.coderabbit.ai/faq` and plans: `https://docs.coderabbit.ai/management/plans`; typos action docs: `https://github.com/crate-ci/typos/blob/master/docs/github-action.md`; lychee-action releases: `https://github.com/lycheeverse/lychee-action/releases`; OpenSSF Scorecard Action: `https://github.com/ossf/scorecard-action`; release-please: `https://github.com/googleapis/release-please-action`; action-semantic-pull-request: `https://github.com/amannn/action-semantic-pull-request`; actions/labeler: `https://github.com/actions/labeler`; actions/first-interaction: `https://github.com/actions/first-interaction`; lychee-action: `https://github.com/lycheeverse/lychee-action`.

### 2.4 Practical summary of bots

- **Now (wave 0):** Native GitHub (Actions/Security/Dependabot) + `docs-verify` + DCO bash + pr-title + labeler + Scorecard + `typos.yml` (optional) + `lychee.yml` (optional weekly) + `first-interaction` (optional).
- **At code (M0):** CodeQL + dependency review + cargo-deny/audit + release-please + markdownlint + auto-merge patch/minor after a green CI (according to `29`).
- **Later with portal:** pre-commit.ci, Codecov, SonarQube Cloud OSS, Harden-Runner Community, Renovate (instead of Dependabot), Allstar self, backport, coverage.
- **Deprecated by default:** CodeRabbit/LLM cloud review, star/noise bots, any bot with write permission on `main`, wide auto-merge, AI auto-shutdown.

## 3. References inside templates (so user knows)

References have been added in the templates themselves (not just in this document):

| Template | Added reference | Appears to user |
|---|---|---|
| `ISSUE_TEMPLATE/bug.yml` | GitHub documentation comment for the Issue Forms format + links to the Contributing/Security/Docs index | appears at the top of the form |
| `ISSUE_TEMPLATE/feature.yml` | Documentation Issue Forms + links `docs/25` (value portal) and `CONTRIBUTING.md` | appear |
| `ISSUE_TEMPLATE/design_rfc.yml` | Documentation Issue Forms + a link `docs/12` and the ADR template | is visible |
| `ISSUE_TEMPLATE/integration.yml` | Documentation Issue Forms + links `docs/26` and `docs/23` | appear |
| `ISSUE_TEMPLATE/docs.yml` | Documentation Issue Forms + Document Index and `docs/17` and `CONTRIBUTING.md` | appear |
| `ISSUE_TEMPLATE/config.yml` | Comment documenting the preparation of templates | for the supervisor |
| `PULL_REQUEST_TEMPLATE.md` | DCO (`https://developercertificate.org/`) + Contributing/Security/Code of Conduct | appears at the top of the template |
| `workflows/typos.yml` / `lychee.yml` | Link to document each Action | for the admin |
| `README.md` (package) | `docs/28`, `docs/29`, `docs/30` and the auditor’s orders | to the supervisor |

**Note:** `github.com/Omix01/evifact/...` placeholders are replaced with `config.yml` and `CODEOWNERS` when creating the real repository.

## 4. Gaps and errors log (GAP-30)

| ID | Gap/Problem | Status | Treatment |
|---|---|---|---|
| **GAP-30-01** | Tag name conflict between `labeler.yml` (templates/ci/core/sdk) and `labels.yml` (area-*) — would have broken the PR tag | **Fixed** | Converted to `area-docs`/`area-ci`/`area-core`/`area-studio`; The auditor prevents repetition |
| **GAP-30-02** | Templates with no user references (and no documentation comments in forms) | **Fixed** | Header comments + reference lines visible in forms and PR template |
| **GAP-30-03** | `docs-verify.yml` was referring to `scripts/verify-docs.mjs` which is not in the package | **FIXED** | Added `scripts/verify-docs.mjs` (zero dependencies) and runs validators together |
| **GAP-30-04** | 16 Action Tags `@vN`/`@vX` Not installed with SHA | **Open (intended)** | Install SHA from current version before activation; Dependabot updates; The auditor warns |
| **GAP-30-05** | placeholders: `Omix01/evifact` in `config.yml`/ models and `@Omix01` in `CODEOWNERS` | **Unlocked** | Replaced before launch; The auditor warns of CODEOWNERS |
| **GAP-30-06** | DCO signing PR commits does not necessarily guarantee the presence of `Signed-off-by` in the final **squash commit** | **Open** | After the first merged PR: Check the squash message; The Squash message can be set to include commit messages or a PR body policy; Tested in practice |
| **GAP-30-07** | The validator is scripted (not a full YAML parser) and does not check the validity of Actions schema | **Open** | Add `actionlint` and `zizmor` (free) in CI on first workflows; Open Demo Issue and PR Demo before launch |
| **GAP-30-08** | No workflow to sync `labels.yml` (GitHub doesn't read it automatically) | **Open** | Create tags manually or with `gh label` once according to `labels.yml`; We do not add Action in writing except when necessary |
| **GAP-30-09** | Community Files Today-0 (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE`, `TRADEMARK.md`, `README.ar.md`, `ROADMAP.md`) Planned in `28` but not in package | **Open** | Created from scripts `28` Before launch; `verify-docs.mjs` The real repository fails if | is absent.
| **GAP-30-10** | No actual measurement of form completion rate/time to first response/bot noise | **Open** | Measured after launch according to `29` §5.2; Don't be called numbers now |
| **GAP-30-11** | `docs-verify` Current in plan (`verify_evifact_plan.js`) is not suitable for direct copying (typed root and plan checks) | **Managed** | `scripts/verify-docs.mjs` for package/repository, and `verify_evifact_plan.js` remains for plan only |
| **GAP-30-12** | `lychee`/`typos` They are not yet running on the repository; External link noise or keywords may appear | **OPEN** | Manual test run before making them required; lychee weekly non-disruptive to merging |
| **GAP-30-13** | `Scorecard` Requires `security-events: write` and `id-token: write` permissions; May fail on inactive forks/settings | **Open** | Test on `main` after build; Doesn't make it required for merging |
| **GAP-30-14** | No automated checking of SPDX headers/licensing consistency nor accessibility/language | **Open** | Human checking + quarterly review; Later a simple script |
| **GAP-30-15** | “Free Forever” may change; External services need an owner and review | **Open in nature** | Quarterly review; No external service in the critical gateway; Document the verification date here |

## 5. Practical verification steps before launch

1. `node templates/github/scripts/verify-docs.mjs` then `node templates/github/scripts/validate-github-kit.mjs` (should 0 errors; expected warnings: SHA + placeholder).
2. Replace placeholders and install each Action on SHA.
3. Create the global repository + apply `29` §1 settings (Rulesets in Evaluate mode first).
4. Open a test PR (with a valid address and signed commit) to ensure that `docs-verify`, `dco`, and `pr-title` appear; Then try a direct push on `main` to confirm the blocking.
5. Open a trial issue of each form to ensure it appears and is tagged; And check `config.yml` (Security Links/Discussions).
6. Merge demo PR and verify DCO signature in squash commit (GAP-30-06).
7. Run `typos`/`lychee` manually before adding them to the schedule; Review the results of `Scorecard`.
8. Record results and their dates in Issue/ADR; We do not declare a test that has not been run successful.

## 6. Sources

- GitHub Docs — **Actions billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`
- GitHub Docs — **GitHub Advanced Security billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security`
- GitHub Docs — **Enabling secret scanning**: `https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enabling-secret-scanning-for-your-repository`
- GitHub Docs — **Quickstart for securing your repository**: `https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository`
- GitHub Docs — **Merging a pull request with a merge queue**: `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/merging-a-pull-request-with-a-merge-queue`
- GitHub Docs — **About rulesets**: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets`
- GitHub Docs — **Syntax for issue forms**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms`
- GitHub Docs — **Common validation errors when creating issue forms**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/common-validation-errors-when-creating-issue-forms`
- GitHub Docs — **Configuring issue templates**: `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository`
- GitHub Docs — **Managing GitHub Actions settings**: `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository`
- **Conventional Commits 1.0.0**: `https://www.conventionalcommits.org/en/v1.0.0/`
- **Developer Certificate of Origin**: `https://developercertificate.org/`
- **pre-commit.ci**: `https://pre-commit.ci/`
- **Renovate Cloud resource tiers**: `https://docs.mend.io/renovate/latest/mend-renovate-cloud-resource-tiers`
- **Codecov pricing**: `https://about.codecov.io/pricing`
- **SonarQube Cloud subscription plans (OSS plan)**: `https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans`
- **StepSecurity Harden-Runner features and tiers**: `https://docs.stepsecurity.io/github-actions/harden-runner/features-and-tiers`
- **Mergify pricing**: `https://mergify.com/pricing`
- **OpenSSF Allstar**: `https://github.com/ossf/allstar`
- **CodeRabbit FAQ (privacy)**: `https://docs.coderabbit.ai/faq`; **plans**: `https://docs.coderabbit.ai/management/plans`
- **crate-ci/typos GitHub Action docs**: `https://github.com/crate-ci/typos/blob/master/docs/github-action.md`
- **lycheeverse/lychee-action releases**: `https://github.com/lycheeverse/lychee-action/releases`
- **OpenSSF Scorecard Action**: `https://github.com/ossf/scorecard-action`
- **release-please-action**: `https://github.com/googleapis/release-please-action`
- **amannn/action-semantic-pull-request**: `https://github.com/amannn/action-semantic-pull-request`
- **actions/labeler**: `https://github.com/actions/labeler`; **actions/first-interaction**: `https://github.com/actions/first-interaction`
- Internal: `28`, `29`, `25`, `26`, `23`, `17`, `12` (ADR-0049), `templates/github/` package (including `scripts/validate-github-kit.mjs` and `scripts/verify-docs.mjs`).

> **Forming note:** Free terms and services terms and conditions are subject to change; The dates mentioned are the date the documentation was verified (December 2026). Recheck before final activation, and set all Action to commit SHA.
