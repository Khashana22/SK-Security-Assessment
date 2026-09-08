# Findings Register

| ID | Finding | Severity | Affected component | Secure-mode retest |
|---|---|---:|---|---|
| SK-WEB-001 | Broken Object Level Authorization | High | `GET /api/projects/:id` | Fixed - 403 cross-tenant |
| SK-WEB-002 | Broken Function Level Authorization | High | `POST /api/admin/users/invite` | Fixed - admin role required |
| SK-WEB-003 | Client-controlled payment amount | Medium | `POST /api/invoices/:id/pay` | Fixed - server total required |
| SK-WEB-004 | Stored XSS in document title | Medium | `POST /api/documents` | Fixed - encode on rendering |
| SK-WEB-005 | Sensitive profile field exposure | Low | `GET /api/profile` | Fixed - field omitted |

## SK-WEB-001 - Broken Object Level Authorization

**CVSS:** 8.1 High · **Surface:** authenticated API · **Prerequisite:** valid Acme user.  
**Observation:** project identifiers are predictable in a client-visible API route. **Hypothesis:** identity is checked but ownership is not. **Validation:** Alice requests Orbit project `p-orbit-9`; vulnerable mode returns the project and its budget. **Impact:** cross-tenant confidentiality loss. **Root cause:** missing organization comparison. **Remediation:** enforce `project.org === actor.org` on every object lookup. **Evidence:** `evidence/SK-WEB-001/`. **Retest:** secure mode returns `403 tenant_access_denied`.

## SK-WEB-002 - Broken Function Level Authorization

**CVSS:** 8.0 High · **Surface:** privileged API · **Prerequisite:** Acme manager.  
**Observation:** admin invite route is callable directly. **Hypothesis:** role is not enforced. **Validation:** controlled manager request creates an admin invitation in vulnerable mode. **Impact:** privilege escalation and tenant administration takeover. **Root cause:** missing server-side role gate. **Remediation:** require `role=admin` server-side. **Retest:** secure mode returns 403.

## SK-WEB-003 - Client-controlled payment amount

**CVSS:** 6.5 Medium · **Surface:** billing workflow. **Validation:** a USD 1200 invoice accepts amount `1` in vulnerable mode. **Impact:** financial integrity loss. **Root cause:** transaction trusts a client total. **Remediation:** resolve amount from server-side invoice state. **Retest:** secure mode rejects altered totals with 422.

## SK-WEB-004 - Stored XSS in document title

**CVSS:** 6.1 Medium · **Surface:** documents. **Validation:** a controlled markup title is persisted with `raw_html` rendering in vulnerable mode. **Impact:** session-context actions and UI integrity could be affected. **Root cause:** HTML rendering of untrusted data. **Remediation:** contextual encode using DOM text nodes / a reviewed sanitizer. **Retest:** secure-mode contract returns `encoded`.

## SK-WEB-005 - Sensitive profile field exposure

**CVSS:** 3.7 Low · **Surface:** profile API. **Validation:** vulnerable profile includes a synthetic reset-token field. **Impact:** unnecessary exposure raises account-recovery risk. **Remediation:** allowlist response fields. **Retest:** secure mode omits the field.

## Researcher's Notes

- [ADD MY PERSONAL OBSERVATION]
- [ADD WHY I CHOSE THIS TEST]
- [ADD WHAT I WOULD TEST NEXT]
