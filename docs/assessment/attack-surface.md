# Attack Surface Map

```text
PUBLIC:        /login  /register  /password-reset
AUTHENTICATED: /dashboard  /projects  /documents  /profile
PRIVILEGED:    /admin/users/invite  /billing
API:           /api/auth/login  /api/projects/:id  /api/documents
               /api/profile  /api/invoices/:id/pay  /api/admin/users/invite
```

Recon was performed against the local server route map and source-backed API. Project IDs, JSON API responses, user-controlled document titles and client-posted invoice totals were selected for manual validation because they cross clear authorization, rendering, or integrity boundaries.
