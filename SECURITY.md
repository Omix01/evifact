<!-- SPDX-License-Identifier: CC-BY-4.0 -->
# Security Policy

## Report a vulnerability privately

**Do not open a public issue for security vulnerabilities.**

Use GitHub private vulnerability reporting:

- https://github.com/Omix01/evifact/security/advisories/new
  (replace `Omix01/evifact` with the real owner/repo)

Include affected version/commit, reproduction steps, impact, and any suggested fix.
Never include real secrets, tokens, cookies, or personal data.

## Supported versions

Evifact is in **Design Preview** (no executable code yet). Once `v0.1.0` ships, the latest
released minor version receives security fixes; older versions are supported on a best-effort
basis and documented in `CHANGELOG.md`.

## Scope

In scope: the Evifact core/runtime, language implementation, bridges, adapters, registry,
packaging/signing, and official docs/templates. Out of scope for this repository: third-party
sites or services you connect to, and social engineering.

## Practice

- Secret scanning and push protection are enabled; never bypass them.
- Do not paste real capability secrets into issues/discussions; use redacted examples.
- Security-sensitive changes require maintainer review and must update the threat model
  (`docs/07-security-and-trust.md`) when behavior changes.
- No third-party AI review bots receive code by default (see `docs/30`).

## References

- GitHub private vulnerability reporting docs:
  https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/about-coordinated-disclosure-of-security-vulnerabilities
- Plan security docs: `docs/07`, `docs/27`, `docs/28`
