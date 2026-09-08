# Retest Report - Simulated

| Finding | Original severity | Fix | Procedure | Result | Status |
|---|---:|---|---|---|---|
| SK-WEB-001 | High | Tenant comparison | Alice requests Orbit project | 403 | Fixed |
| SK-WEB-002 | High | Server role gate | Alice posts admin invite | 403 | Fixed |
| SK-WEB-003 | Medium | Server invoice total | Post amount=1 | 422 | Fixed |
| SK-WEB-004 | Medium | Contextual encoding contract | Create markup title | encoded | Fixed |
| SK-WEB-005 | Low | Response allowlist | Read profile | field absent | Fixed |

All results are from `SECURITY_MODE=secure` on the local training server. Evidence for the original behavior is retained under `evidence/`.
