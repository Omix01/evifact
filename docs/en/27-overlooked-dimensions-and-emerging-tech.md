# 27 — Overlooked Dimensions and Emerging Technologies: What's Added, What's Deferred, and What's Rejected

> **Purpose:** Checks what was not covered in `00`–`26` against 2025–2026 developments (Agent Security, Post-Quantum, External Transparency, Supply Chain, Identity, Compliance, Privacy, Human-Friendly) and rates each item: **Now Added as Design/Reference**, **Gated Deferred**, or **Rejected for Inadequacy**. Do not add a new executive range before the vertical slice (`ADR-0037`, `25`).
> **Status:** December 2026; **No code plan**. External cases and dates are given as published in the sources (§7); Drafts are not treated as final standards.
> **Relationship:** Complements `07` (security), `17` (standards), `20` (gaps), `21` (technologies), `23` (reliability), `25` (value), and activates `ADR-0046` in `12`.

## 0. What was covered and what was not (so that the addition is not repeated)

**Already covered in previous documents (not reinvented):**
- Optional WASI/Wasm isolation at `wasmi` (`13`/`16`/`ADR-0021`); WebAuthn/Passkeys as handoff and high-risk re-authentication (`04`/`20`); RFC 3161, DPoP, SLSA/in-toto/SBOM/WCAG 2.2 AA, `SECURITY.md`/`CODE_OF_CONDUCT` (cited in `11`/`17`/`20`/`21`); OWASP LLM Top 10 (`21`T06); OTel/W3C Trace Context (`23`).

**The real gap:** is not the absence of a passing mention, but rather the **lack of an operational connection** to these dimensions in the threat/issue/compliance/evidence lifecycle model. The gap log below separates “mentioned by name” from “integrated into design and gates.”

## 1. Register of overlooked dimensions (GAP-01…GAP-14)

| ID | Dimension | What was specifically missing | Evidence/Reference (date/case) | Verdict | Where to incorporate | Portal |
|---|---|---|---|---|---|---|
| **GAP-01** | **Agentic application threats** | No record linking OWASP Top 10 for Agentic Applications 2026 to Evifact controls and tests | OWASP GenAI Security Project, **ASI01–ASI10** (published 9 December 2025; page updated October 2026): Goal Hijack Tool Misuse, Identity & Privilege Abuse, Agentic Supply Chain, Unexpected Code Execution, Memory & Context Poisoning, Insecure Inter-Agent Communication, Cascading Failures, Human-Agent Trust Exploitation, Rogue Agents | **ADDED NOW** (Design/Test) | `07` (Threat Model), `21` (T-Map), `11` (regression tests) | G-Trust + ASI regression suite |
| **GAP-02** | **Resilient Post-Quantum Cryptography (PQC)** | No migration path for signature/exchange algorithms; `crypto_suite="evcrypto/v1"` Exists but no release/deprecation policy | NIST IR 8547 Final (Oct 27, 2026): Deprecating RSA/ECDSA/EdDSA and commutative functions after 2030, preventing them after 2035; FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) (August 2024) | **Design now added**; Later implementation | `05`/`07` (`crypto_suite` registry), `17`, `19`, `11` (migration test) | annual review + suites compatibility testing |
| **GAP-03** | **External Verifiable Transparency (SCITT)** | STH installed locally and “optional” Rekor/TSA No threat/flow model to replace entire log | RFC 9943 **SCITT Architecture** (Jun 2026); RFC 9942 **COSE Receipts**; RFC 9995 **COSE Hash Envelope**; `draft-ietf-scitt-scrapi-11` (adopted June 29, 2026); RFC 3161 Exist | **Deferred** to M3/M4 as optional output | `07`/`17`/`21` (external `anchor` option) | G-Trust; No personal data in an external record |
| **GAP-04** | **Supply Chain and Release Update** | Legacy references: SLSA v1.0, CycloneDX 1.6/SPDX 3.0; Neither OpenSSF Scorecard nor SBOM/CBOM for packages; No link provenance to release version | **SLSA 1.1** Certified (April 21, 2025); in-toto Attestation v1 + DSSE v1.0; Sigstore bundle v0.3; **SPDX 3.0.1**; **CycloneDX 1.7** (October 21, 2025; includes CBOM, ML-BOM and CDXA); OpenSSF Scorecard | **ADDED NOW** (Update References + CI) | `17`, `20` G19, `11`, `09` (published) | CI Mandatory: SBOM + provenance + Scorecard |
| **GAP-05** | **Restrict possession of tokens and load identity** | DPoP is mentioned as an option only; No binding to steal/reboot codes; No payload identity for daemon/runner in enterprise environments | **RFC 9449 DPoP** (September 2023); Varied support: Keycloak 26.4 (October 2025), Google OAuth for renewal tokens (October 2026); **SPIFFE/SPIRE** CNCF Graduated (August/September 2022) | **DPoP: Added optionally now**; **SPIFFE/SPIRE: Deferred** for enterprise mode | `26` §2.7, `07`, `08` (daemon authentication) | server capacity negotiation; There is no obligation to choose a provider that is not supported by |
| **GAP-06** | **Proof of platform status/uptime** | `probe-verified` Proves isolation locally only; No path to prove status for remote operator | **RATS RFC 9334** (Jan 2023) and **EAT RFC 9711**; TPM 2.0/Secure Enclave; **WebAuthn Level 3** W3C Recommendation (August 25, 2026) | **RATS/EAT: Deferred** Later (enterprises); **WebAuthn L3: Updates reference** for high-risk credential | `07`/`16`/`17` | G-Trust; Optional, not essential |
| **GAP-07** | **Regulatory Compliance and Vulnerability Management** | No map of the impact of the CRA and AI Act on Evifact/its users; No Vulnerability Disclosure (CVD) and Update Policy | **CRA**: Effective December 10, 2024; Reporting obligations (Art 14) from 11 September 2026; Full application December 11, 2027; Duties of open source moderators (Art 24) from 11 December 2027. **AI Act** Following Regulation (EU) 2026/1744 effective 27 July 2026: High risk Annex III from 2 December 2027, Annex I from 2 August 2028; Block/tag content from Dec 2, 2026 | **ADDED NOW** (Authentication and Barriers, No Certificate Claim) | `SECURITY.md`, `09` (Issue/Revocation Policy), `27` §5, Exporting Evidence | External Legal Review before 1.0; It is not legal advice |
| **GAP-08** | **Privacy Lifecycle** | G18 mentions GDPR generally; No retention/reduction/export policy for data subject requests in evidence and consents | GDPR (right of access/erasure/reduction); `ADR-0027` crypto-shredding exists but no defaults declared | **ADDING NOW** | `05`/`07`/`19` (retention and classification policies) | DPIA simplified prior to pilot; No PII in external logs |
| **GAP-09** | **Human Trust and Approval Fatigue** | ASI09 mentions “overconfidence”; No UX specification for approval (difference/boundaries/context) and no Arabic access acceptance RTL | OWASP ASI09; WCAG 2.2 AA is mentioned in G18; `25` W05/W07 | **ADDING NOW** Design | `02`/`06`/Studio interface, approval rules | Usability/accessibility testing before 1.0 |
| **GAP-10** | **Note Semantics Maturity** | No note that OTel GenAI semconv is still Development; Risk of installing unstable themes | OpenTelemetry GenAI Semantic Conventions (Development/Beta status in 2026) | **Now added** as a design warning | `23`/`07` (OTel abstraction layer) | Do not install unstable themes in releases |
| **GAP-11** | **Wasm isolation limits** | WASI plan exists without acknowledgment of runtime vulnerabilities itself | WASI 0.2/0.3 explicit capabilities; But Wasmtime issued security alerts in 2026 (including TOCTOU in UDP, stack limit exceeded) confirming that the runtime is patched | **now added** as a TCB/update policy | `13`/`16`/`15` (additions) | `cargo audit`/mandatory update; Outside the primary TCB |
| **GAP-12** | **Offensive Evaluation and Regression Tests** | CaMeL and `ev-sim` are present; No standardized injection/agent test suite nor periodic red-team | OWASP ASI01–ASI10; command injection research; `25` Q23 | **ADDED NOW** Design | `11`/`21`/`25` (test log) | CI security + red-team before 1.0 |
| **GAP-13** | **Export evidence standard** | No path to export receipts as verifiable credentials outside of Evifact | W3C **Verifiable Credentials Data Model 2.0** Recommendation (May 15, 2025) | **Deferred** as an optional export converter | `08`/`09` | The kernel does not depend on it |
| **GAP-14** | **Media Data Source** | No position on C2PA/Content Credentials as evidence | C2PA only proves the origin of certain signed media; It does not prove that the screenshot was not processed prior to capture | **Rejected as a confidence basis**; It is mentioned as an auxiliary reference only | `27` §3 | A claim is not based on it |

## 2. What actually works (Categorized: Now by Design / Later by Gate)

| Idea/Technology | Why Evifact Matters | Tangible Application (No Code Yet) | Cost/Limit | Verdict |
|---|---|---|---|---|
| **ASI01–ASI10Map** | Covers proxy threats not covered by OWASP LLM Top 10 alone | Table in `07`: Each ASI → Evifact Officer (Traces/Policy/Approval/Isolation/Voucher) → Test Failure in CI | No running cost; Needs review when list changes | **Now** (M0/M1) |
| **Log `crypto_suite` + CBOM** | Prevent long-term evidence from being chained to algorithms that will be deprecated (2030/2035) | `evcrypto/v1` = Ed25519/AES-256-GCM/SHA-256; `v2` Hybrid Track/PQC (ML-DSA/ML-KEM) No Coordination Break; CycloneDX CBOM in version | larger PQC keys/signatures; Rust libraries need auditing; Migration requires re-stamping | **NOW DESIGN**; Implementation after 1.0 |
| **Optional external transparency anchor (SCITT/TSA)** | Closes a “full log rewrite” vulnerability when host | has a barebones `anchor` interface: either RFC 3161 TSA or a SCITT/log transparency service; Only **hash/commitment** is sent without PII; check inclusion/consistency + receipt | external service = availability/cost/privacy; Does not work offline | **Later** (M3/M4) |
| **SLSA 1.1 + in-toto/DSSE + Sigstore + SBOM** | Proof of origin of versions and packages; Increasing enterprise requirement | CI build, build CycloneDX 1.7 + SPDX 3.0.1, sign DSSE, raise provenance SLSA 1.1 and OCI headers; OpenSSF Scorecard in PR | Additional CI Tools; It is not a substitute for reviewing the code | **NOW** |
| **Optional DPoP** | Stealing OAuth token from a local repository or registry = spoofing; DPoP restricts the token to having the | key when the server declares support: DPoP key for each server in the OS store, proof header for each request, renewal token binding; otherwise shortcodes + PKCE + rotate | Varying provider support; It cannot be forced on a server that does not support it | **Now optional** |
| **SPIFFE/SPIRE for enterprise mode** | Short-lived workload identity instead of static secrets between daemon/runner/record | Optional: daemon/runner provides SVID mTLS when working in an enterprise network; Local mode remains without SPIRE | Requires SPIRE server and infrastructure; Violates local simplicity by default | **later** (Enterprise Mode) |
| **WebAuthn L3 for High Risk Certification** | Upgrading “User Presence” certification to Recommendation 2026 | UX specification: passkey/security key bound to the origin to delete/transform/publish; OS password fallback; `--yes` is not overridden by | on varying devices/browsers; Needs clear handoff | **NOW** for design reference |
| **RATS/EAT for remote runner** | Proof that isolation works on an untrusted device/environment | Deferred: TPM/TEE signed status report linked to receipt in enterprise mode only | Heterogeneous hardware, privacy, operational complexity | **Deferred** |
| **CRA/AI Act Map** | Institutional purchasing asks for evidence of compliance; Evifact produces evidence not certificates | Section in `SECURITY.md`/`09`: Vulnerability Disclosure Policy, SLA Update, SBOM, Export Evidence can be attached to user compliance file; Explicit statements “not a certificate” | Legal responsibility; Must check with an attorney | **NOW** as documentation/policy |
| **Directory privacy settings** | Directories containing customer/employee data; Perpetual Retention Risk | Default: Reduce Response (Required Fields Only/Hash), Adjustable Retention, Export/Erase by Subject Request, Data Classification Record | Deletion of evidence may reduce auditability; tombstone receipt required | **NOW** Design |
| **UX Consent and Access** | ASI09: Persuasive tone/explanation that makes the user agree without understanding | A consent card that displays the power/effect/difference/limit/duration; No “agreement with all”; Request rate limit; Arabic interface RTL and compatible with WCAG 2.2 AA | Design work/user testing | **Now** Design |
| **OTel is bare** | Observability required but semconv changes | local trace/metrics interface is closed by default; Fixed W3C Trace Context binding; Convert OTel in a thin layer outside the kernel | Do not install Development themes | **NOW** As a warning |
| **Injection/Agent Tests** | Proof of ASI Resistance01/02/05/06/09 No Claim “Zero Vulnerabilities” | Local `ev-security-corpus` Collection: Malicious Tool Pages/Responses, Embedded Instructions, Poisoned Data, Forged Agent Messages; Expected failure tests | Needs periodic update | **Now** (M1/M2) |
| **Export VC 2.0** | Sharing a receipt with a third party without installing Evifact | Later: Exporting a signed receipt as VC 2.0 with optional DID/JSON-LD | DID/JSON-LD/trust repository adds complexity | **Deferred** (M4) |

## 3. What is not suitable for its application (rejected now, and why)

| Strong rejection/delay | Engineering/legal reason | Honest alternative |
|---|---|---|
| **PQC as default key in v1** (ML-DSA/SLH-DSA) | Larger signatures/keys, higher performance, less mature/vetted Rust libraries, binary size and budget reservation (`16`); NIST itself sets the 2030–2035 | window keeping Ed25519 at `evcrypto/v1` with an upgradeable `crypto_suite` design and annual review; PQC later |
| **SCITT/TSA/Mandatory Transparency Log** | Violates local-first, depends on service/network/availability, may leak data to public registry | Optional hash/commitment anchor only; Local record is default |
| **TEE/RATS by default** | Unavailable/heterogeneous hardware, high complexity, privacy, not needed for most local users | `probe-verified` Local first; RATS is optional for institutions |
| **SPIFFE/SPIRE inside the kernel** | SPIRE server and infrastructure = v. “single lightweight binary” | Optional integration with daemon in enterprise mode |
| **DPoP is mandatory** | Many servers/providers don't support it yet; Assignment breaks integrity | Use it if the server declares it; Otherwise short codes/PKCE/Rotate |
| **WASI/Wasmi inside the underlying TCB** | WASM runtime itself receives CVEs (2026); Adds size, memory, and update responsibility | Optional, isolated add-on only, no host capabilities except from trace distributor; Mandatory update |
| **VC/DID/Blockchain for Receipt Reference** | JSON-LD/DID/Trust Repositories/Resorting to a public chain increases complexity, privacy and cost unnecessarily | JCS Receipt + Ed25519 Local; Optional VC export; Never tx on-chain |
| **C2PA/Screenshot as Conclusive Proof** | Does not prove that what appeared in the browser is real or not modified prior to capture | Evifact Evidence = Capture + Receipt + Context + Re-Verify; C2PA Auxiliary signal, if available |
| **OTel GenAI as installed scheme** | semconv is still Development; The change breaks the export | thin conversion layer outside the kernel |
| **Live GraphQL/SOAP/DB, Kafka/RabbitMQ, virtual cloud tunneling, WebMCP in critical path, “ready adapters for every SaaS”** | Same as non-claims in `23` §6.1 and `26` §4: Cost/security/realistic | adapter Custom/HTTP/CLI/user-managed proxy; WebMCP behind flag only |
| **“exactly-once” or “formally verified” or “zero errors”** | Unverifiable/misleading; `25`/`20`/`16` rejects him | at-most-once + idempotency + reconciliation; Practical verification at levels `proved/runtime/replay_tested/open` |
| **“CRA/AI Act Compliance” as Marketing Certification** | Evifact is a tool that produces evidence; Compliance is the responsibility of the creator/user and requires a qualified party | the phrase “assists in gathering evidence” only; No CE logo and no AI Act certification |

## 4. Risks and limitations of new additions (explicit admission)

1. **PQC:** Designing cryptographic flexibility may seem like an illusory accomplishment; Must be tested with a physical conversion of at least one suite before claiming readiness.
2. **External Transparency:** Sending something to an external record is not canceled; Content should be limited to hash/commitment with no PII/secrets, and be aware that **crypto-shredding** erases the key locally while the hash remains in the external history — the external history cannot be erased. This is recorded at `erasure_tombstone`.
3. **CRA/AI Act:** Dates and statuses subject to change (regulations already amended via digital package in 2026); Any legal text here is a planning reference, not a fatwa.
4. **DPoP:** Support is variable (Keycloak 26.4, Google OAuth token renewal, others lagging behind); Live testing reveals this, and security is not reduced silently: when support is absent, `unsupported` is clearly recorded.
5. **SPIFFE/SPIRE and RATS:** They solve institutional problems but are costly to operate; They do not interfere with `minimal`/`standard` nor the individual user experience.
6. **OTel:** Changing semconv may cause missing attributes; It should not be relied upon as receipt or evidence.
7. **SBOM/Scorecard:** Do not demonstrate safety; They add transparency, and may reveal version information; What is published must be restricted.
8. **Approval Fatigue:** Improving UX may increase the number of screens; The solution is a modified limit + secure grouping + a clear context, not a “permanent approval” that disrupts the settings.
9. **ASI Tests:** Not all attacks can be proven to be covered; They are measured as regression tests, not as a guarantee.

## 5. Required changes in documents (exact plan)

| Document | Change | Priority | Status |
|---|---|---|---|
| `12` | Add `ADR-0046` (this document) and source history (10) | High | **Implemented** |
| `27` | Create and link this document from indexes | High | **Implemented** |
| `17` | SLSA 1.1, CycloneDX 1.7, and SPDX 3.0.1 update; Add SCITT (RFC 9943/9942/9995), RATS RFC 9334/EAT RFC 9711, WebAuthn L3, CRA/AI Act, NIST IR 8547 | High | Required before writing code |
| `07` | Register ASI01–ASI10 ← Controls/Tests; Policy `crypto_suite`/deport; outer anchor boundaries; Optional DPoP; TCB for WASI | High | Required before writing code |
| `19` | Default data retention/classification settings; Limits of encryption suites | Medium | Required |
| `21` | Add T22+ technologies (SCITT, DPoP, Scorecard/SLSA 1.1, ASI) | Medium | Required |
| `20` | G18/G19 update with 2026 references | Medium | Required |
| `11` / CI | SBOM (CycloneDX 1.7/SPDX 3.0.1), SLSA provenance, OpenSSF Scorecard, crypto suite migration testing, security corpus | High | Required with M0 |
| `26` | Add reference to DPoP/compliance at integrity limits | Low | Optional |

**What doesn't change:** The M0 segment remains the same (`init→learn→verify→seal→run` on HTTP loopback only); All of the above designs/references/portals, no new features before `ADR-0037`.

## 6. Conclusion

- **Dimensions that were omitted and added:** Proxy Threats (OWASP ASI 2026), Post-Quantum Resilience, External Transparency (SCITT), Supply Chain Modernity, DPoP/Load Identity, Platform Proof, Compliance (CRA/AI Act), Evidence Privacy, UX Approval, OTel Maturity, Wasm Limits, Offensive Testing, VC Export, and C2PA Attitude.
- **Relevant Now:** ASI Map, `crypto_suite`+CBOM Design, SLSA 1.1/SBOM/Scorecard, Optional DPoP, WebAuthn L3 for Reference, CRA/AI Act Map, Default Privacy, UX Approval, Bare OTel, Security Tests — all **Design/Documentation/CI with no scope amplification**.
- **Delayed Gate:** SCITT/TSA optional, SPIFFE/SPIRE, RATS/EAT, VC 2.0, PQC implemented.
- **Rejected:** Default PQC, Mandatory Anchor, Default TEE, SPIFFE in kernel, Mandatory DPoP, WASI in TCB, VC/Blockchain as foundation, C2PA as conclusive proof, OTel GenAI installation, and all non-claims based.
- **Honest:** These are conscious additions to Real Dimensions, but they do not make Evifact “complete” nor “impenetrable”; Its value is to prevent 2030 surprises (PQC), audit surprises (transparency/compliance), and agent surprises (ASI) before the code is written.

## 7. Sources (December 2026)

- **OWASP Top 10 for Agentic Applications 2026** — `https://genai.owasp.org/top-10-for-agentic-applications-2026/` (published December 9, 2025; site updated October 28, 2026; ASI01–ASI10).
- **NIST IR 8547 — Transition to Post-Quantum Cryptography Standards** — `https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf` (final October 27, 2026: Deprecated 2030, Prevented 2035); **FIPS 203/204/205** (August 2024).
- **SCITT** — RFC 9943 (Jun 2026) `https://www.rfc-editor.org/rfc/rfc9943.html`; RFC 9942 COSE Receipts; RFC 9995 COSE Hash Envelope; `draft-ietf-scitt-scrapi-11` (Adopted June 29, 2026).
- **RFC 3161** — Time-Stamp Protocol `https://www.rfc-editor.org/rfc/rfc3161.html`.
- **SLSA 1.1** — `https://slsa.dev/blog/2025/04/slsa-v1.1` (adopted April 21, 2025); **in-toto Attestation v1 / DSSE** — `https://github.com/in-toto/attestation`; **SPDX 3.0.1**; **CycloneDX 1.7** (October 21, 2025) — `https://github.com/CycloneDX/specification`; **Sigstore bundle v0.3**; **OpenSSF Scorecard** — `https://github.com/ossf/scorecard`.
- **DPoP RFC 9449** — `https://www.rfc-editor.org/rfc/rfc9449.html` (September 2023); Keycloak 26.4 (October 9, 2025); Google Developers Blog (October 15, 2026).
- **SPIFFE/SPIRE** — CNCF Graduated (September 2022) `https://www.cncf.io/announcements/2022/09/20/spiffe-and-spire-projects-graduate-from-cloud-native-computing-foundation-incubator`.
- **RATS RFC 9334** (Jan 2023) `https://www.rfc-editor.org/rfc/rfc9334.html`; **EAT RFC 9711**.
- **WebAuthn Level 3** — W3C Recommendation (August 25, 2026) `https://www.w3.org/TR/2026/REC-webauthn-3-20260825/`.
- **EU AI Act / Regulation (EU) 2026/1744** — AI Act Service Desk `https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113`; UNHCR News “AI Omnibus enters into force” (27 July 2026) — Annex III: 2 December 2027; Annex I: August 2, 2028.
- **Cyber ​​Resilience Act** — European Commission `https://digital-strategy.ec.europa.eu/en/policies/cra-summary` (effective 10 December 2024; notification Art 14 of 11 September 2026; full implementation 11 December 2027; Art 24 of 11 December 2027).
- **W3C Verifiable Credentials Data Model 2.0** — Recommendation (15 May 2025) `https://www.w3.org/TR/2025/REC-vc-data-model-2.0-20250515/` (see why it was rejected as a basis in §3).
- **WASI Security / Wasmtime advisories 2026** — `https://wasi.dev/security`; Bytecode Alliance (2026) alerts such as GHSA-hmmr-87qq-258j and GHSA-gcf4-4grr-pjg8.
- **OpenTelemetry GenAI Semantic Conventions** — `https://github.com/open-telemetry/semantic-conventions-genai` (Development case).
- **C2PA / Content Credentials** — indicated as an auxiliary indication only; It is not supported in the trust model.
- **GDPR** — Regulation (EU) 2016/679 (Data subject/reduction/retention rights).

> **Writing note:** The above “recommendation/approved/final/draft/alert” reflects what was published by the authorities on the dates mentioned; Reviewed before every major release. Any legal effect (CRA/AI Act/GDPR) requires review by a competent attorney, and this document is not legal advice.
