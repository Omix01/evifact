<!--
SPDX-License-Identifier: Apache-2.0
Keep this template short: a reviewer should understand the change in under 60 seconds.
Reference: DCO — https://developercertificate.org/ · Contributing — CONTRIBUTING.md
-->

> **References:** [Contributing](https://github.com/Omix01/evifact/blob/main/CONTRIBUTING.md) · [DCO](https://developercertificate.org/) · [Security policy](https://github.com/Omix01/evifact/blob/main/SECURITY.md) · [Code of Conduct](https://github.com/Omix01/evifact/blob/main/CODE_OF_CONDUCT.md)

## What & why

<!-- One paragraph: what changes and which problem it solves. Link the issue or ADR. -->

Closes #

## Type

- [ ] `feat` — new capability or user-visible behavior
- [ ] `fix` — bug fix
- [ ] `docs` — documentation / ADR / plan
- [ ] `spec` — schema, EBNF, or template change
- [ ] `security` — threat model, hardening, or security fix
- [ ] `refactor` / `test` / `ci` / `build` / `chore`

## Scope and design

- [ ] Follows the docs-first plan (`docs/25` freeze and `ADR-0037` vertical slice)
- [ ] Adds or updates an ADR when a durable decision changes (`docs/12`)
- [ ] Updates `docs/PROJECT_STRUCTURE.md` when files or packages move
- [ ] No site-specific logic in core code; no credentials in specs/examples (when code exists)
- [ ] Writes require explicit consent and at-most-once handling (when code exists)

## Verification

<!-- Commands run and their result. Do not claim checks that were not run. -->

- [ ] `node scripts/verify-docs.mjs` passes
- [ ] Tests added or updated (for code changes) — command: `...`
- [ ] Manual check / screenshot / sample output attached when relevant

```text
# paste the relevant output here
```

## Risk, compatibility, and rollback

- Risk level: low / medium / high
- Breaking change? yes / no — if yes, describe migration
- Rollback: revert commit / feature flag / none needed

## Checklist

- [ ] Commits are signed off for DCO (`git commit -s`)
- [ ] I read `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`
- [ ] No secrets, tokens, customer data, or personal data in code, docs, logs, or fixtures
- [ ] Docs/README updated for user-visible changes
- [ ] I understand this contribution is licensed Apache-2.0 (code/specs) or CC-BY-4.0 (docs)
