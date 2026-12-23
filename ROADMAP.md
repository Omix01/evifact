<!-- SPDX-License-Identifier: CC-BY-4.0 -->
# Roadmap

Evifact is in **Design Preview**. Dates are targets, not commitments; scope follows the value gates in
`docs/25` and the vertical-slice-first rule in `docs/22` (ADR-0037).

## M0 — Vertical slice

- One read capability end-to-end: `init → learn → verify → seal → run`.
- Rust core with resource budgets from `docs/16`.
- Contract tests, clean replay, and benchmark evidence (`BENCHMARKS.md`).
- Code-era CI: `cargo fmt/clippy/test`, CodeQL, dependency review, release-please.

## M1 — Evidence and trust

- Evidence schemas, receipt verification, sealed CAS, and `evifact verify`/`seal` CLI.
- Taint tracking, policy (`ev-policy`), and approval gates as specified in ADRs 0024–0026.
- Adapters and standards conformance fixtures (`docs/23`).

## M2 — Tooling surface

- MCP v2 surface, SDK, and Studio.
- Browser Fabric priorities per ADR-0028.
- GitHub Pages API docs (`cargo doc` / TypeDoc) under `_site/api/`.

## M3 — Reliability and scale

- `pass^k` reliability evidence, fault injection with `ev-sim`, and failure-class reporting.
- Registry and signed sharing (ADR-0030, ADR-0031).
- Optional community integrations behind explicit consent.

## M4 — 1.0 gate

- `BENCHMARKS.md` and value gates (`G-Value`, `G-Trust`, `G-Usability`, `G-Perf`, `G-Legal`).
- Cross-platform packaging, SBOM, provenance attestations, and security review.

## Explicitly out of scope for v0.1

- Cloud → localhost direct connections, exactly-once guarantees, universal prebuilt connectors,
  GraphQL/SOAP/database direct access, and default third-party AI code review.
