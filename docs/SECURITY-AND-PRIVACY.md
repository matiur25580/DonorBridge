# Security and privacy — Milestone 4

- Use synthetic supporter, contribution and stewardship data only. Do not store payment card data, bank credentials, tax IDs, sensitive beneficiary details or unnecessary personal data.
- Passwords use scrypt with random per-user salt. Access tokens are HMAC-SHA256 signed and expire after 15 minutes. Set a unique `ACCESS_TOKEN_SECRET` (32+ characters) for production.
- Refresh tokens are opaque random values; only SHA-256 hashes are stored. The browser receives the refresh credential only in a `HttpOnly`, `SameSite=Lax` cookie scoped to `/api/v1/auth` (and `Secure` in production). Rotation atomically revokes the previous token before issuing its replacement; logout revokes the presented token and clears the cookie.
- Access tokens are returned to the React application and held in module/application memory only; they are not persisted in `localStorage`, `sessionStorage` or browser-readable cookies. On page reload, the application obtains a new access token through the cookie-backed refresh endpoint.
- Registration, login, refresh and logout require both an exact configured `Origin` match and the `X-CSRF-Protection: 1` custom header. CORS allows credentials only for the configured `WEB_ORIGIN`; deployments should keep the browser and API same-site behind a reverse proxy and use HTTPS.
- Organization registration creates the organization, owner account, initial membership and refresh session in one MongoDB transaction. MongoDB must run as a replica set or sharded cluster; standalone MongoDB is not supported for this provisioning flow.
- Current user status and organization membership/role are rechecked for protected requests. Client-supplied organization IDs are never trusted. Donor, campaign, contribution, stewardship and analytics queries are tenant scoped.
- Roles: owner/admin/fundraiser/viewer. Viewer is read-only. Owner/admin can archive supporters, inspect audit history and void a contribution. Fundraisers can record contributions and update only stewardship tasks assigned to them.
- Outreach task types require a recorded consent timestamp and a permitted contact preference. This is a technical safeguard only, not legal advice, a complete consent-management system or proof of valid consent.
- Stewardship tasks are internal coordination records. The platform does not send email/SMS, place calls, automate marketing or connect to a CRM.
- Contribution entries are manually recorded by authorized operators. Channel and external reference are descriptive metadata only; the platform does not process payments or verify settlement. Never place card numbers, bank account details, credentials or tax identifiers in notes/references.
- Contributions are not silently edited or deleted. Owner/admin voiding requires a reason and preserves the entry for audit; voided amounts are excluded from fundraising summaries. Internal contribution codes are not tax receipts.
- Fundraising totals are separated by currency and include only non-voided records. They are operational summaries, not audited financial statements or regulatory reports.
- Audit history is append-oriented by application convention; database administrators can still modify it. It is not cryptographically sealed or tamper-proof.
- Browser refresh credentials are protected from JavaScript access by HttpOnly cookies; the CSRF defense uses strict Origin validation plus a required custom header. This is not a substitute for a deployment-specific threat model, HTTPS, rate limiting or security review.
- Not implemented: payment processing, bank feeds, reconciliation, tax receipt generation, recurring debit, CRM/accounting integrations, communication automation, rate limiting, MFA, SSO, account recovery, invitations, data-subject request workflows, retention automation or immutable audit storage.
- Production requires privacy/security review, threat model, backup/restore verification, monitoring, abuse controls and MongoDB-backed isolation/concurrency tests.


## Automated assurance matrix

See [security test matrix](security-test-matrix.md) for route-level automated evidence and prioritized P0/P1/P2 gaps.
