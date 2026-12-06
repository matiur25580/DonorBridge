# Security and privacy — Milestone 3

- Use synthetic supporter and contribution data only. Do not store payment card data, bank credentials, tax IDs, sensitive beneficiary details or unnecessary personal data.
- Passwords use scrypt with random per-user salt. Access tokens are HMAC-SHA256 signed and expire after 15 minutes. Set a unique `ACCESS_TOKEN_SECRET` (32+ characters) for production.
- Refresh tokens are opaque random values; only SHA-256 hashes are stored. Rotation revokes the previous token before issuing its replacement; logout revokes the presented token.
- Current user status and organization membership/role are rechecked for protected requests. Client-supplied organization IDs are never trusted. Donor, campaign, contribution and analytics queries are scoped to the authenticated tenant.
- Roles: owner/admin/fundraiser/viewer. Viewer is read-only. Owner/admin can archive supporters, inspect audit history and void a contribution. Fundraisers can record contributions but cannot void them.
- Contact preference defaults to none and is enabled only when the operator records consent. This is not a complete consent-management system.
- Contribution entries are manually recorded by an authorized operator. Channel and external reference are descriptive metadata only; the platform does not process payments or verify settlement. Never put card numbers, bank account details, credentials or tax identifiers in notes or external references.
- Contributions are not silently edited or deleted. Owner/admin voiding requires a reason and preserves the entry for audit; voided amounts are excluded from fundraising summaries. Internal contribution codes are not tax receipts.
- Fundraising totals are separated by currency and include only non-voided records. They are operational summaries, not audited financial statements, accounting records or regulatory reports.
- Audit history is append-oriented by application convention; database administrators can still modify it. It is not cryptographically sealed or tamper-proof.
- Browser prototype stores access and refresh tokens in localStorage. Replace with Secure HttpOnly SameSite cookie-based refresh/session handling and CSRF protection before production.
- Not implemented: payment processing, bank feeds, reconciliation, tax receipt generation, recurring debit, CRM/accounting integrations, rate limiting, MFA, SSO, account recovery, invitations, data-subject request workflows, retention automation or immutable audit storage.
- Production requires privacy/security review, threat model, backup/restore verification, monitoring, abuse controls and MongoDB-backed isolation/concurrency tests.
