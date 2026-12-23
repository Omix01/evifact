<!-- SPDX-License-Identifier: CC-BY-4.0 -->
<div align="center">

# Evifact

**Local-first capability compiler + evidence ledger: turn real interactions into sealed, verifiable, reusable tools.**

_Observe once. Verify. Seal. Reuse without the LLM._

[العربية](README.ar.md) · [Docs index](docs/PROJECT_STRUCTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

</div>

> **Status:** Design Preview (`v0.0.1-design-preview`) — architecture, language, standards, and repository plan.
> No executable runtime is published yet. Every capability claim in the docs is dated and marked as target vs. observed.

## What is Evifact?

Evifact records a real interaction (a read from a site or API), verifies its contract,
seals the recipe with its evidence, and lets an agent or program **replay it without an LLM**.
It is designed for constrained machines: a small Rust core, deterministic runtime,
explicit trust boundaries, and no hidden cloud dependency.

Design principles:

- **Deterministic runtime, no LLM in the hot path** — the model may suggest; Evifact executes and proves.
- **Evidence ledger** — sealed artifacts, hashes, and verification receipts.
- **Honest claims** — explicit non-guarantees, taint tracking, at-most-once writes, no "zero bugs" promises.
- **Free-plan friendly** — public repo, standard GitHub-hosted runners, static GitHub Pages docs, no paid service required.

## Documentation

The full plan lives in [`docs/`](docs/) (Arabic narrative with English technical terms):

- [Docs index and repository structure](docs/PROJECT_STRUCTURE.md)
- [Decisions and ADRs](docs/12-decisions-and-glossary.md)
- [Standards and verification matrix](docs/30-standards-verification-and-free-bots.md)
- [Free-plan hardening, GitHub Pages, and must-haves](docs/31-free-plan-hardening-pages-and-must-haves.md)
- [GitHub repository blueprint and launch](docs/28-github-repo-blueprint-and-launch.md)
- [Repo config, bots, and templates](docs/29-repo-config-bots-and-templates.md)

The documentation site is generated automatically from `README.md` and `docs/*.md`
by [`scripts/build-pages.mjs`](scripts/build-pages.mjs) and deployed to GitHub Pages.

## Repository layout

| Path | Purpose |
|---|---|
| `docs/` | Architecture, language (Ev), standards, ADRs, and repository plan |
| `specs/` | JSON Schemas and Ev language grammar (draft contracts) |
| `templates/` | ADR, capability, bridge-grant, pilot scorecard, and program templates |
| `scripts/` | Zero-dependency `verify-docs.mjs`, `validate-github-kit.mjs`, and `build-pages.mjs` |
| `.github/` | Workflows, issue forms, PR template, labels, Dependabot, CODEOWNERS |

## Contributing

- Sign off every commit (`git commit -s`, DCO).
- Use Conventional Commits for PR titles (`feat(core): ...`, `docs: ...`).
- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a PR.
- Report vulnerabilities privately via [`SECURITY.md`](SECURITY.md).

## License

- Code, specs, schemas, and templates: **Apache-2.0** (see [`LICENSE`](LICENSE)).
- Narrative documentation: **CC-BY-4.0** (see [`LICENSE-docs.md`](LICENSE-docs.md)).
- Trademark policy: [`TRADEMARK.md`](TRADEMARK.md).

_Evifact is a design-stage project; vendor free-tier facts and standards versions are dated December 2026._
