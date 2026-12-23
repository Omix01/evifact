<!-- SPDX-License-Identifier: CC-BY-4.0 -->
# Contributing to Evifact

Thanks for helping. Evifact is docs-first: design decisions live in `docs/` and ADRs
(`docs/12-decisions-and-glossary.md`) before code.

## Quick rules

- **DCO, no CLA:** sign off every commit with `git commit -s` (https://developercertificate.org/).
- **Conventional Commits** for PR titles: `feat(core): ...`, `fix(docs): ...`, `docs: ...`.
- **Squash merge only** — the PR title becomes the commit message.
- **No secrets** in code, docs, issues, fixtures, or logs. Report vulnerabilities privately via
  GitHub Security Advisories (see `SECURITY.md`), never in public issues.
- **No site-specific logic in core code**, no credentials in specs (refs only), writes require
  explicit consent/at-most-once handling (see `docs/07` and plan README rules).
- **Docs-first freeze:** no new features before the vertical slice (`ADR-0037`, `docs/25`).
- Update the relevant doc/ADR and `docs/PROJECT_STRUCTURE.md` when files or decisions change.

## Pull requests

1. Open an issue first for features/integrations (value gate: `docs/25`).
2. Use the PR template; include commands run and their output under **Verification**.
3. Run locally before pushing:

```sh
node scripts/verify-docs.mjs
node scripts/validate-github-kit.mjs   # when touching .github/ or templates
```

4. Keep PRs small and focused; one logical change per PR.
5. `docs-verify`, `dco`, and `pr-title` must pass before merge.

## Reporting bugs and ideas

Use the issue forms. Bug reports need reproduction + version + environment; feature requests
need a real repeated workflow and cost (R/month or error cost). Questions go to Discussions.

## Licensing

Code, specs, and templates: Apache-2.0. Narrative docs: CC-BY-4.0. By contributing you agree
to license your contribution under these terms and certify the DCO.

## References

- Contributor Covenant: https://www.contributor-covenant.org/version/2/1/code_of_conduct/
- Plan index: `docs/PROJECT_STRUCTURE.md`
- Standards and free-bot policy: `docs/29`, `docs/30`, `docs/31`
