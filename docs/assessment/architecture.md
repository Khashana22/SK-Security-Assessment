# Local Lab Architecture

```mermaid
flowchart TB
  B[Portfolio Showcase / Browser] --> S[Node HTTP Server]
  S --> A[Authentication and lab identity]
  S --> P[Projects and tenant boundary]
  S --> D[Documents]
  S --> I[Invoice workflow]
  S --> R[Admin invitation]
  S --> L[Audit event response]
  M[SECURITY_MODE] --> S
```

The architecture deliberately uses synthetic, in-memory data to keep the lab local and reproducible. The `SECURITY_MODE` switch changes control enforcement, not target scope.
