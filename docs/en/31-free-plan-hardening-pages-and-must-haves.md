# 31 — Repository Hardening on the Free Plan: Vulnerabilities, GitHub Pages, Automated Documentation, and What Should Exist and Doesn't Yet

> **Purpose:** Close the biggest package/plan vulnerabilities before creating the repository: **Breaking vulnerabilities** (outdated Actions, missing community files, no CI git, no documentation location), **Remains free policy on GitHub Free**, **GitHub Pages is free + automatic documentation from `docs/`** (zero dependencies, RTL, search, `llms.txt`), and **Record of the most important things that should be there and are still missing**.
> **Status:** December 2026; Local templates and validators only — **Neither repository nor Pages have been created yet**, and no GitHub workflows are running. Freeware limits GitHub documentation to a verification date and is not a perpetual guarantee.
> **Relationship:** complements `28`/`29`/`30`, and activates `ADR-0050`; Doesn't break `ADR-0037` (no features before vertical slice) — all plugins are here **repository structure and documentation** no product code.

## 0. The facts we build on (verified December 2026)

- **GitHub Pages is free for public repositories** on GitHub Free (and for Pro/Team/Enterprise); For non-commercial/non-store/non-SaaS use. Update documentation: `https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages` and `https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits`.
- **Pages limits:** Published site size ≤ **1 GB**; **Soft** bandwidth limit ~**100 GB/month**; Posting time **10 minutes**; **soft** build limit of 10/hour from branch, **no build limit with custom workflow** (we use `actions/deploy-pages`). Source: Limits page above.
- **Actions on public runners are free and do not deduct from included minutes** (billing documentation, as in `30` §2.1). Private warehouse may consume minutes/billing.
- **Current GitHub Officials (December 2026):** `actions/checkout@v7`, `actions/setup-node@v7`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5` (earlier versions were based on Node 20 which GitHub retired from runners). **Fix to commit SHA** remains mandatory before activation.
- **Custom Pages setup requires**: `Settings → Pages → Source = GitHub Actions`, `pages: write` + `id-token: write` privileges (on job deployment only), `github-pages` environment, and `needs` between build and deployment. Source: `https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages`.
- **`upload-pages-artifact` from v4 excludes hidden files** by default; We pass `include-hidden-files: true` to keep `.nojekyll` (if necessary) and hidden files.

## 1. What vulnerabilities were found (and how they were addressed)

| ID | Weakness | Impact | Treatment in this batch | Status |
|---|---|---|---|---|
| **W31-01** | No published documentation location; User must read raw Markdown on GitHub | Detect and zero value for free plan | `scripts/build-pages.mjs` + `workflows/pages.yml` | **Handled in package** (enabled from Settings) |
| **W31-02** | Documentation is completely manual (README index and links) | Forgetting new documentation/broken links | The generator reads `README.md` + all `docs/*.md` automatically and builds navigation, search, and `llms.txt`; `verify-docs.mjs` checks internal links | **handled in package** |
| **W31-03** | workflows using `actions/checkout@v4` and `setup-node@v4` (Node 20) | Possible failure on recent runners | GitHub official routines updated to v7 and Pages to v6/v5/v5 | **Fixed** (SHA remains) |
| **W31-04** | Today-0 community files are not in the package (CONTRIBUTING/SECURITY/CoC/TRADEMARK/.gitignore) | Incomplete repo, no security reporting path | Copy-ready templates added (with contact placeholders) | **Handled in package** |
| **W31-05** | No workflow for code gate (`ci-gate`) in package | No build/test check at M0 | `workflows/ci.yml` safely skips until there is `Cargo.toml`/`package.json` | **handled in package** |
| **W31-06** | Risk of granting `pages: write`/`id-token: write` to all workflow | Unnecessary permission expansion | Separating `build` (contents: read) from `deploy` (pages/id-token only) + environment `github-pages` | **Handler** |
| **W31-07** | Risk of user leaving free: private repo, larger runners, paid services | Unexpected bills | Policy §2: public + standard runners + no external service in the portal; No larger runners/paid apps | **Processed as policy** |
| **W31-08** | Outdated or unproven SHA procedures/services | Supply chain risk and failure | The auditor warns against uses of Actions that are not SHA-proven; Authentication requests SHA; Dependabot updates | **open intended** |
| **W31-09** | No documentation search/navigation (~33 files) | Difficulty to use | Fixed site with side index + client search from `search-index.json` + Dark mode + RTL | **Addressed in package** |
| **W31-10** | No `.gitignore`; Risk of introducing `target/`/`node_modules/`/`_site/`/secrets | Inflating the repository and exposing the secrets of | `.gitignore` Ready (Rust/Node/Evifact/Secrets/Editors) | **Processed in package** |
| **W31-11** | Static site None `llms.txt`/Entry for agents | Missed opportunity for AI-native product | Generator writes `_site/llms.txt` (titles + relative links) | **Processed in package** |
| **W31-12** | `README.ar.md`, `ROADMAP.md` and `LICENSE` Actual not generated | Identity/legal deficiency at launch | Documented in §4 as P0 priority before launch; Texts in `28` | **open** |
| **W31-13** | `CODE_OF_CONDUCT` Requires physical mail; `SECURITY` Needs a real repository | Templates with no contact | Clear placeholders `hassan02939@gmail.com` and `Omix01/evifact` | **Open intended** |
| **W31-14** | No check for `actionlint`/`zizmor` and no full YAML check | Possible workflows errors | mentioned in `30`/GAP; Added on first real run | **Unlocked** |
| **W31-15** | Simplified Markdown generator (not full CommonMark) | Some advanced Markdown may not display | Enough for existing documentation (titles/tables/lists/code/citation/links); `verify-docs` checks the links; To be replaced later if necessary | **known limit** |
| **W31-16** | No measurement of Pages/Actions consumption and no alert approaching 1 GB/100 GB | Future soft limits exceeded | Small text repository (<10 MB expected) and images/video are excluded from git; Quarterly review | **Open in nature** |
| **W31-17** | No API reference/real working examples yet (no code) | Site documents plan No product | intended according to `ADR-0037`; At M0 `cargo doc`/TypeDoc is added to `_site/api/` | **deferred for code** |
| **W31-18** | `pages.yml` None `environment` protection rules | Any push on main post | is acceptable for authentication; An environment review can be added later (but it disables automatic deployment) | **Accepted** |
| **W31-19** | Some third-party actions (labeler/pr-title/release-please/scorecard/upload-sarif) may have major Newer | Failed/Warning Node | Dependabot update; Check the current version at the time of installation and install SHA | **Unlocked** |
| **W31-20** | No test coverage/coverage/performance measurements yet | No value figures | `BENCHMARKS.md` and measurements `22`/`25` at code | **Deferred** |

## 2. “Stays free on the free plan” policy (Free-Plan Guardrails)

### 2.1 Binding rules
1. **The repository is public** and under GitHub Free (free personal or organization account). No conversion to private in free path.
2. **GitHub-hosted standard runners only** (`ubuntu-latest`), no **larger runners**, **paid Actions**, **Marketplace paid apps** or credit card.
3. **Pages:** GitHub Actions source, pure static site (HTML/CSS/JS only), no server/database/functions; `_site` is small in size (KB) and not >1 GB.
4. **No external service in critical integration gateway**: All required checks (docs-verify, dco, pr-title, ci-gate) run via stateless/local Actions. Community services (Codecov/SonarQube/Renovate/pre-commit.ci) are optional and switchable.
5. **No looping for heavy workflows**: No Cron every 5 minutes; lychee weekly; Scorecard weekly/on main; Stale is not enabled by default.
6. **Consumption protection**: `concurrency` with `cancel-in-progress` for each workflow PR; `docs-verify` fast; Don't build Rust on documentation PRs only (when code use `paths` filters).
7. **Periodic monitoring (quarterly):** Repository/site size, Pages status, Actions consumption, Actions/Bots review, whether the free terms remain the same.
8. **Heavy assets** (large video/GIF/archives) are stored in Releases or outside of git, not in `docs/`.

### 2.2 What breaks free or surprises you?
| Cause | Effect | Judgment |
|---|---|---|
| Convert repo to private | Actions Deducted from included/exceeded minutes; Pages stops; GHAS requires a license | **Prohibited in the free track** |
| Larger runners / GitHub-hosted GPU | Billing | **Forbidden** |
| Pages >1 GB or 100 GB/month (soft) | Restrict/Pause | Excluded by document size; Watch |
| Pages for commercial/store/SaaS use | Violates Pages terms of use | Website Project documentation only |
| Custom domain | The domain itself is pushed outside of GitHub | Optional later; Not required |
| Codespaces/Copilot/Actions Minutes Private | Paid/Limited | Not required for route |

## 3. GitHub Pages and automatic documentation

### 3.1 How it works
```
README.md + docs/*.md ──(scripts/build-pages.mjs, zero dependencies)──► _site/
  ├─ index.html (README)
  ├─ docs/<name>.html (all docs/*.md automatically)
  ├─ docs/PROJECT_STRUCTURE.html …
  ├─ assets/style.css (RTL + dark mode + scrollable tables)
  ├─ assets/search.js + search-index.json (serverless local search)
  ├─ llms.txt (index of agents/engines: titles + links)
  ├─ .nojekyll + robots.txt (+ sitemap.xml when SITE_URL is set)
```
- **`pages.yml`:** `push` to `main` or manually; job constructor only reads (`contents: read`) and runs `node scripts/build-pages.mjs`; job deployment (`needs: build`) is only owned by `pages: write` and `id-token: write` and in the `github-pages` environment. No paid external steps.
- **Add new document = Upload `docs/NN-*.md` only**; They automatically appear in the sidebar, search, `llms.txt`, and site.
- **“Auto-document” In practice:** The site is an automatic mirror of Markdown sources; We do not generate documentation from code yet (no code). At M0 we add the generation API (`cargo doc`/TypeDoc) inside the same `_site/api/` while maintaining zero dependencies.

### 3.2 Activate once (manual)
1. Create the public repository and push the files (after replacing placeholders and installing SHA).
2. `Settings → Pages → Build and deployment → Source = GitHub Actions`.
3. Push to `main` or operate `pages` manually; The link is often `https://<owner>.github.io/evifact/` (or `<owner>.github.io` if the repo is named `<owner>.github.io`).
4. Check `_site/index.html`, search and open the Arabic page/table; Optionally add `SITE_URL` to generate `sitemap.xml`.
5. Do not run “Deploy from a branch” in parallel with the workflow (avoid two conflicting deployments).

### 3.3 Privacy and Limits
- **No external CDN/fonts/analytics**: CSS/JS integrated locally; No tracking or cookies.
- Pages are fixed; The search is conducted in the visitor's browser via `search-index.json`.
- The generator is simplified and does not support all CommonMark extensions (such as complex raw HTML); Existing documents are supported (titles/tables/lists/code/citations/links/bold).
- Does not display `templates/`/`specs/` files as pages; Links to it are transferred to GitHub (`blob/main/...`) via `GITHUB_REPOSITORY` automatically in Actions.

## 4. Most important: what should be present and is still absent (in order of priority)

### 4.1 is now in the package (ready to copy)
README, licenses (`28` plan), PR/Issue templates, labels/labeler/dependabot, workflows (docs-verify/dco/pr-title/labeler/scorecard/release-please/welcome/dependency-review/typos/lychee/pages/ci), local validators, site generator, **CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, TRADEMARK, `.gitignore`**, release configs, markdownlint/editorconfig.

### 4.2 is absent and must be built (P0 before public release)
| # | Item | Why is it important | Where/How |
|---|---|---|---|
| 1 | **Actually creating the public repository** + placing it under `Omix01` (or owner) | Nothing works before that | GitHub UI/CLI; Then apply `29` §1 |
| 2 | **`LICENSE` (Apache-2.0) + `LICENSE-docs` or CC-BY-4.0 statement + `README.ar.md` + `ROADMAP.md`** | License claim None Incomplete file; The Arab audience | `28` texts are almost ready; Copy it to root |
| 3 | **Install All Action to commit SHA** | Supply Chain Security and Failure Prevention | `pinact`/Dependabot; All current SHA warnings (verifier counting) |
| 4 | **Replace placeholders** (`Omix01/evifact`, `@Omix01`, `hassan02939@gmail.com`) | Security links/owner codes/behavior are disabled | before first push |
| 5 | **Social Preview image 1280×640 + Topics + Description** | First impression | `28` §2/§3 |
| 6 | **Milestones M0–M4 + Project Board + Discussions + 3–5 Issues Seed (`good first issue`)** | Guides stakeholders and demonstrates seriousness | `29` §3.4–3.6 |
| 7 | **Page Activation (Source=GitHub Actions) + Deployment Verification** | Free Plan Extra Value | §3.2 |
| 8 | **Real non-placeholder community files** (CoC mail, SECURITY policy linked to repo) | Trust and basic compliance | After creating the repository |
| 9 | **Seed `LICENSE` SPDX headers/README real shots** Later | Legal consistency | On code |

### 4.3 Absent but intentionally postponed (P1/P2 after M0)
| # | Item | When |
|---|---|---|
| 1 | `actionlint`/`zizmor` in CI + full YAML detection | Wave 1 |
| 2 | Sync `labels.yml` Manually/with`gh` (or Action Write if needed) | Wave 0 |
| 3 | `ci-gate` Effective by building/testing Rust/TS + `cargo-deny/audit/semver-checks/mutants` | M0 |
| 4 | `CODEQL` + `dependency review` + attestations + `release-please` | M0 |
| 5 | `cargo doc`/TypeDoc inside `_site/api/` + Examples/Live Demo | M0 |
| 6 | Benchmarks/`BENCHMARKS.md` and documented value/performance figures | M0/M4 |
| 7 | `README.ar.md` Automatically synchronized with English README | after launch |
| 8 | Document backup/migration plan and periodic link review | Wave 2 |
| 9 | Coverage/Codecov/SonarQube/Harden-Runner optional with approval | Wave 2 |
| 10 | `.well-known/security.txt` (optional) | After stabilization |

### 4.4 What should not exist (remains rejected)
Paid services in the critical path; Virtual cloud LLM bots; auto-merge for humans/major; `pull_request_target` with checkout; secrets in git; Site servers/databases; External tracking/analytics; Stars/noise.

## 5. What was added in this installment

| File at `templates/github/` | Destination | Purpose |
|---|---|---|
| `scripts/build-pages.mjs` | `scripts/build-pages.mjs` | Static site generator zero dependencies (RTL, search, llms.txt) |
| `workflows/pages.yml` | `.github/workflows/pages.yml` | GitHub Pages publishing is free with minimal permissions |
| `workflows/ci.yml` | `.github/workflows/ci.yml` | M0 code gate safely bypasses before Cargo/package exists |
| `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `TRADEMARK.md` | repository root | community/security/tag files |
| `.gitignore` | `.gitignore` | Blocking `target/`/`node_modules/`/`_site/`/Secrets |
| Update workflows | `.github/workflows/` | `checkout@v7`/`setup-node@v7` for official procedures |

## 6. Verification
- `node templates/github/scripts/verify-docs.mjs` (internal links + JSON).
- `node templates/github/scripts/validate-github-kit.mjs` (Issues templates + workflows permissions + blocking `pull_request_target`+checkout + SHA/placeholder warnings).
- Run the generator locally: `node templates/github/scripts/build-pages.mjs` then open `_site/index.html` (creates 33 pages + search + `llms.txt`).
- **Unverified:** Actual publishing to Pages, running workflows on GitHub, actual border consumption, and browser snapshots — not claimed.

## 7. Sources
- GitHub Docs — **What is GitHub Pages?**: `https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages`
- GitHub Docs — **GitHub Pages limits**: `https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits`
- GitHub Docs — **Using custom workflows with GitHub Pages**: `https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages`
- GitHub Docs — **Deploying your website automatically**: `https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically`
- `actions/upload-pages-artifact` releases (v4 dotfile behavior, v5 include-hidden-files): `https://github.com/actions/upload-pages-artifact/releases`
- `actions/deploy-pages`: `https://github.com/actions/deploy-pages`; `actions/configure-pages`: `https://github.com/actions/configure-pages`
- GitHub Docs — **Actions billing**: `https://docs.github.com/en/billing/concepts/product-billing/github-actions`
- Internal: `28`, `29`, `30`, `12` (ADR-0050), `templates/github/`.

> **Note:** “Free Forever” cannot be legally guaranteed; We guarantee a design that does not require any paid features to work, and we check the conditions periodically. If GitHub changes the terms of Pages/Actions, the alternative path is to persist the Markdown sources in the repository (the site is just a generated mirror that can be redeployed to any stable host).
