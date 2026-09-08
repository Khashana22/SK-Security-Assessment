# Threat Model

```mermaid
flowchart LR
 U[Controlled user] --> UI[AcmeFlow UI]
 U --> API[REST API]
 API --> AUTH[Session and role boundary]
 AUTH --> DATA[(Tenant data)]
 API --> BILL[Invoice workflow]
 API --> DOC[Document rendering]
```

**Assets:** project records, billing state, document titles, user profile attributes and audit events. **Actors:** ordinary user, manager, organization admin, cross-tenant controlled user. **Trust boundaries:** browser/API; authenticated identity/role; Acme/Orbit tenant data; client input/server-side financial state. Threats modelled: BOLA, vertical privilege escalation, client-controlled state, stored script content, and excess response data.
