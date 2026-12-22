# SK Security — AcmeFlow Security Assessment

**Sayed Khashana — Web & API Security Researcher**  
GitHub: [@Khashana22](https://github.com/Khashana22)

[![CI](https://github.com/Khashana22/SK-Security-Assessment/actions/workflows/ci.yml/badge.svg)](https://github.com/Khashana22/SK-Security-Assessment/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?logo=vercel)](https://sk-security-assessment-hl83.vercel.app/)

> *"I don't just scan applications. I investigate how they can actually fail."*

An end-to-end simulated web application penetration testing engagement demonstrating how I investigate security failures from scope definition through vulnerability validation, evidence preservation, remediation, and retesting.

---

> [!NOTE]
> ### Training Environment Disclaimer
> This repository contains a controlled local security assessment lab designed to demonstrate a realistic penetration testing workflow. **AcmeFlow is a fictional multi-tenant project-management SaaS application.** This project is intentionally local and simulated; it does not represent a real client, commercial entity, production target, incident, paid engagement, or third-party authorization. All data, identities, credentials, tokens, and financial figures are synthetic.

---

## What This Demonstrates

This project demonstrates practical web and API security engineering competencies that directly translate to client engagements:

- **Structured Methodology**: Executing an assessment from scoping and attack surface mapping to final closure.
- **Deep API & Authorization Analysis**: Testing multi-tenant boundaries (BOLA/IDOR) and role-based access controls (BFLA).
- **Business Logic Assessment**: Identifying flaws where business rules and transaction amounts are client-controlled rather than server-authoritative.
- **Input & Data Exposure Review**: Auditing input persistence contracts (Stored XSS) and sensitive attribute leakage in API responses.
- **Defensible Evidence Preservation**: Capturing reproducible, raw HTTP request and response artifacts for every finding.
- **Remediation & Regression Retesting**: Implementing robust security controls and automating retest verification to prevent regressions.
- **Executive & Technical Reporting**: Authoring comprehensive, client-ready documentation and automated PDF deliverables.

---

## Why This Matters

Real-world security testing is not about running automated scanners and dumping raw tool output. Automated scanners frequently miss broken business logic, complex authorization flaws, and contextual multi-tenant boundaries.

This assessment focuses on the questions critical to engineering and business leadership:
1. **What can an unauthorized user actually do?**
2. **Which security boundary failed, and why?**
3. **Can the vulnerability be reliably reproduced with defensible evidence?**
4. **What is the tangible business and data exposure impact?**
5. **Does the remediation definitively fix the issue without breaking business functionality?**

---

## Project Overview

**AcmeFlow** is a simulated multi-tenant project management SaaS. Organizations (e.g., *Acme*, *Orbit*) manage confidential workspaces, invite collaborators, store sensitive project documentation, and process invoices.

The assessment targets the core application components:
- **Authentication**: Lab session context and identity resolution.
- **Authorization**: Tenant-level boundary enforcement (BOLA) and administrative function protection (BFLA).
- **Multi-Tenant Isolation**: Ensuring zero cross-tenant data leakage between isolated client organizations.
- **API Security**: REST endpoint parameter tampering and privileged route access.
- **Business Logic**: Server-side integrity of financial workflows and payment amounts.
- **Input Handling**: Storage and contextual rendering of untrusted document content.
- **Data Minimization**: Preventing unnecessary account recovery and session artifacts from leaking in responses.
- **Remediation & Retesting**: Dual-mode operational switch (`vulnerable` vs. `secure`) proving effective vulnerability mitigation.

---

## Security Findings

Five distinct security weaknesses were identified, cataloged, and remediated in the application:

| Finding ID | Vulnerability Title | Severity | OWASP Top 10 | CWE | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **SK-WEB-001** | Broken Object Level Authorization (BOLA) | **High** | A01:2021 — Broken Access Control | CWE-639 | **Fixed** |
| **SK-WEB-002** | Broken Function Level Authorization (BFLA) | **High** | A01:2021 — Broken Access Control | CWE-285 | **Fixed** |
| **SK-WEB-003** | Client-Controlled Payment Amount | **Medium** | A04:2021 — Insecure Design | CWE-841 | **Fixed** |
| **SK-WEB-004** | Stored XSS in Document Title Contract | **Medium** | A03:2021 — Injection | CWE-79 | **Fixed** |
| **SK-WEB-005** | Sensitive Profile Data Exposure | **Low** | A01:2021 — Broken Access Control | CWE-200 | **Fixed** |

*For complete vulnerability narratives, root-cause analyses, and mitigation strategies, see the [Findings Register](docs/assessment/findings.md).*

---

## Assessment Lifecycle

The project reflects a standard professional penetration testing lifecycle:

```text
Scope & Rules of Engagement
            ↓
Reconnaissance & Asset Discovery
            ↓
Attack Surface Mapping
            ↓
Vulnerability Testing & Fuzzing
            ↓
Evidence Capture & Validation
            ↓
Reporting & Client Handoff
            ↓
Remediation Guidance
            ↓
Verification & Retesting
            ↓
Final Closure & Sign-off
```

Full engagement documentation is structured under [`docs/`](docs/):
- **Scope & Rules of Engagement**: [`docs/engagement/scope.md`](docs/engagement/scope.md), [`docs/engagement/rules-of-engagement.md`](docs/engagement/rules-of-engagement.md)
- **Threat Model & Architecture**: [`docs/assessment/threat-model.md`](docs/assessment/threat-model.md), [`docs/assessment/architecture.md`](docs/assessment/architecture.md)
- **Retest Verification Report**: [`docs/retest/retest-report.md`](docs/retest/retest-report.md)
- **Client Handoff & Closure**: [`docs/client-handoff.md`](docs/client-handoff.md), [`docs/final-closure.md`](docs/final-closure.md)

---

## Before & After Vulnerability Comparison

A concrete example from the local evidence repository demonstrating **SK-WEB-001 (BOLA)**:

### ❌ Vulnerable Mode (`SECURITY_MODE=vulnerable`)
Tenant boundaries are not validated against the authenticated user (`Alice` from `Acme`). Requesting Orbit's project (`p-orbit-9`) succeeds:

```http
GET /api/projects/p-orbit-9 HTTP/1.1
Host: localhost:4173
X-Lab-User: alice

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "id": "p-orbit-9",
  "org": "orbit",
  "name": "Merger workspace",
  "owner": "Charlie",
  "budget": 72000,
  "audit": {
    "action": "project.read",
    "actor": "u-alice",
    "outcome": "authorization_not_enforced",
    "securityMode": "vulnerable"
  }
}
```

### ✅ Secure Mode (`SECURITY_MODE=secure`)
Server-side tenant validation checks `project.org === actor.org`. Cross-tenant access is immediately blocked:

```http
GET /api/projects/p-orbit-9 HTTP/1.1
Host: localhost:4173
X-Lab-User: alice

HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{
  "error": "tenant_access_denied",
  "audit": {
    "action": "project.read",
    "actor": "u-alice",
    "outcome": "blocked",
    "securityMode": "secure"
  }
}
```

---

## Professional Assessment Report

This assessment includes a publication-grade, 17-page security report complete with executive analysis, risk distributions, vulnerability cards, and raw evidence exhibits.

- **Pre-Generated PDF Asset**: [`public/report/web-application-security-assessment.pdf`](public/report/web-application-security-assessment.pdf)
- **Live Local Endpoint**: `GET /report/web-application-security-assessment.pdf`
- **Report Generation Command**:
  ```bash
  npm run report
  ```

### Report Contents
1. **Cover & Classification**: Engagement metadata, author credentials, and training classification.
2. **Executive Summary**: Overall posture rating, risk distribution chart, and positive security highlights.
3. **Scope & Methodology**: Tested endpoints, architectural flows, and explicit boundary exclusions.
4. **Risk Summary & Manifest**: Finding categorization (Access Control, Business Workflow, Input Handling).
5. **Detailed Findings (SK-WEB-001 through 005)**:
   - Technical summary, hypothesis, validation steps, business impact, and root-cause analysis.
   - Captured HTTP request and response evidence with visual callouts.
   - Specific remediation code guidance and retest verification notes.
6. **Remediation Strategy & Roadmap**: 30-60-90 day strategic hardening plan.
7. **Appendix**: CWE/OWASP taxonomy references, tool inventory, and complete evidence index.

*The PDF is built dynamically using a standalone Node.js vector PDF engine (`scripts/generate-pdf.js`) reading directly from [`assessment/manifest.js`](assessment/manifest.js) and the [`evidence/`](evidence/) repository.*

---

## Evidence Repository

Authoritative, reproducible evidence for each finding is stored under [`evidence/`](evidence/):

- [`evidence/SK-WEB-001/`](evidence/SK-WEB-001/): Request/response verifying BOLA on project endpoints.
- [`evidence/SK-WEB-002/`](evidence/SK-WEB-002/): Request/response verifying BFLA on administrator invitations.
- [`evidence/SK-WEB-003/`](evidence/SK-WEB-003/): Request/response verifying client-controlled invoice tampering.
- [`evidence/SK-WEB-004/`](evidence/SK-WEB-004/): Notes and contract analysis for stored document rendering.
- [`evidence/SK-WEB-005/`](evidence/SK-WEB-005/): Request/response capturing unneeded reset tokens in profile responses.

All artifacts are captured directly from the local running server using synthetic test fixtures. No private credentials, client names, or production data are present.

---

## Architecture

```mermaid
flowchart TD
    Client["Browser Client / HTTP Request"] --> App["Node.js HTTP Server (:4173)"]
    App --> Auth["Identity Context (X-Lab-User)"]
    App --> Router["REST API Router"]

    subgraph SecurityPolicy["Security Controls (Toggled by SECURITY_MODE)"]
        Router --> BOLA["Tenant Boundary Check<br/><code>SK-WEB-001</code>"]
        Router --> BFLA["Role Gate Enforcement<br/><code>SK-WEB-002</code>"]
        Router --> Logic["Server-Authoritative Pricing<br/><code>SK-WEB-003</code>"]
        Router --> Encoding["Document Title Encoding<br/><code>SK-WEB-004</code>"]
        Router --> FieldFilter["Profile Field Allowlist<br/><code>SK-WEB-005</code>"]
    end

    SecurityPolicy --> MemoryStore[("Synthetic In-Memory Store")]
    Router --> StaticUI["Showcase UI (app/)"]
    Router --> PDFRoute["Static Assessment Report (PDF)"]
```

---

## Security Methodology

1. **Reconnaissance & Surface Mapping**: Identify all public, authenticated, and privileged endpoints exposed by the service.
2. **Authorization Boundary Testing**: Systematically evaluate object-level access across tenant boundaries (BOLA) and test whether unprivileged users can invoke administrative functions (BFLA).
3. **Input & Output Validation**: Assess how untrusted input is sanitized, stored, and rendered back to clients.
4. **Business Logic & Workflow Integrity**: Verify whether critical financial and operational calculations are authoritatively enforced server-side.
5. **Vulnerability Validation**: Reproduce suspected flaws using minimal, defensible HTTP requests and log audit outcomes.
6. **Remediation**: Implement defense-in-depth controls (tenant isolation gates, role checks, server calculation, contextual encoding, and response field filtering).
7. **Retest & Regression Assurance**: Run automated regression tests to verify that previously exploitable behaviors are completely blocked in secure mode.

---

## Security Modes

The application supports two runtime security modes controlled via the `SECURITY_MODE` environment variable:

- **`vulnerable` (Default)**: Emulates the unpatched state with intentional security weaknesses enabled for testing, validation, and evidence capture.
- **`secure`**: Activates all defensive controls (strict tenant matching, role authorization checks, authoritative invoice calculations, output encoding, and response allowlisting).

Switching modes requires no code changes, allowing instant before-and-after retesting.

---

## Local Setup & Running

### Prerequisites
- Node.js 20.x or higher
- npm 10.x or higher

### Installation & Execution
```bash
# 1. Clone repository
git clone https://github.com/Khashana22/sk-security-assessment.git
cd sk-security-assessment

# 2. Configure environment
cp .env.example .env

# 3. Build/publish the 17-page security report
npm run report

# 4. Start the server
npm start
```

### Endpoints
- **Showcase Application**: `http://localhost:4173/`
- **Health Check**: `http://localhost:4173/health`
- **Assessment Report**: `http://localhost:4173/report/web-application-security-assessment.pdf`

---

## Docker Deployment

To run AcmeFlow inside an isolated container:

```bash
docker compose up --build
```

The service will start on port `4173` using `node:22-alpine` with safe local defaults defined in `docker-compose.yml`.

---

## Testing & Quality Assurance

The project includes an automated test and verification suite using Node.js's native test runner (`node:test`):

```bash
# Run syntax and lint checks
npm run lint

# Run automated security regression test suite
npm test
```

### Test Coverage Results
- `ok 1 - BOLA succeeds only in vulnerable mode` (Verifies cross-tenant isolation in secure mode)
- `ok 2 - admin function is blocked for a non-admin in secure mode` (Verifies BFLA role protection)
- `ok 3 - server-calculated invoice total is enforced in secure mode` (Verifies billing logic integrity)
- `ok 4 - report endpoint serves a valid PDF binary` (Verifies report artifact delivery)
- **Result: 4 passed, 0 failed.**

---

## Continuous Integration (CI)

GitHub Actions workflow (`.github/workflows/ci.yml`) automatically triggers on every `push` and `pull_request`:
- Sets up Node.js 22 environment.
- Executes `npm run lint` for code quality and syntax verification.
- Executes `npm test` to validate that all security controls and retests pass cleanly.

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions automated test & lint CI pipeline
├── api/
│   └── server.js                  # Node.js HTTP application & dual-mode security logic
├── app/
│   ├── index.html                 # Interactive showcase dashboard
│   └── styles.css                 # Showcase styling
├── assessment/
│   └── manifest.js                # Authoritative assessment data, findings & metadata
├── docs/
│   ├── assessment/                # Architecture, attack surface, findings & risk matrix
│   ├── engagement/                # Client intake, scope, rules of engagement, test plan
│   ├── freelance/                 # Case study & portfolio copy
│   ├── retest/                    # Formal retest verification report
│   ├── client-handoff.md          # Client transition and handoff brief
│   ├── final-closure.md           # Engagement completion documentation
│   └── freelance-service.md       # Service scope definition
├── evidence/
│   ├── SK-WEB-001/                # BOLA request/response raw evidence
│   ├── SK-WEB-002/                # BFLA request/response raw evidence
│   ├── SK-WEB-003/                # Payment tampering request/response raw evidence
│   ├── SK-WEB-004/                # Stored XSS contract documentation
│   └── SK-WEB-005/                # Profile data leakage request/response raw evidence
├── public/
│   └── report/
│       └── web-application-security-assessment.pdf  # Static published assessment report
├── report/                        # Generator working directory (intermediates ignored)
├── screenshots/
│   └── README.md                  # Showcase visual walkthrough notes
├── scripts/
│   ├── capture-evidence.js        # Script to capture reproducible HTTP evidence
│   ├── generate-pdf.js            # Standalone vector PDF report generation engine
│   └── publish-report.js          # Report publication utility
├── tests/
│   └── security/
│       ├── modes.test.js          # Security mode regression test suite
│       └── report-route.test.js   # PDF delivery verification test
├── .env.example                   # Safe configuration template
├── .gitignore                     # Git exclusion rules
├── docker-compose.yml             # Docker local lab definition
├── LICENSE                        # MIT License
├── package.json                   # Scripts and project metadata
└── README.md                      # Primary project documentation
```

---

## Professional Identity & Portfolio

**Sayed Khashana — Web & API Security Researcher**  
- **GitHub**: [Khashana22](https://github.com/Khashana22)
- **Specializations**: Web Application Penetration Testing, REST API Security, Broken Access Control (BOLA/BFLA), Business Logic Flaws, Defensible Technical Reporting.

---

## License

This project is licensed under the [MIT License](LICENSE).  
Copyright (c) 2026 Sayed Khashana.
