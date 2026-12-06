# Security and privacy — Milestone 2

- Use synthetic supporter data only in this prototype. Do not store payment card data, bank credentials, tax IDs, sensitive beneficiary details or unnecessary personal data.
- Passwords use scrypt with random per-user salt. Access tokens are HMAC-SHA256 signed and expire after 15 minutes. Set a unique `ACCESS_TOKEN_SECRET` (32+ characters) for production; the built-in development default must never be deployed.
- Refresh tokens are opaque random values; only SHA-256 hashes are stored. Rotation revokes the previous token before issuing a new one; logout revokes the presented token.
- Current user status and organization membership/role are rechecked for protected requests. Client-supplied organization IDs are never trusted. Domain reads and writes include the authenticated tenant ID.
- Roles: owner/admin/fundraiser/viewer. Viewer is read-only; owner/admin can archive supporters and inspect audit history.
- Contact preference defaults to none. It is set to a contact channel only when `consentToContact=true` is submitted; the API records a consent timestamp. This is not legal advice or a complete consent-management system.
- Audit history is append-oriented by application convention; database administrators can still modify it. It is not cryptographically sealed or tamper-proof.
- Browser prototype stores access and refresh tokens in localStorage. Replace with Secure HttpOnly SameSite cookie-based refresh/session handling and CSRF protection before production.
- Not yet implemented: rate limiting, MFA, SSO, account recovery, invitations, granular policy administration, encryption/key management beyond platform defaults, data-subject request workflows, retention automation, transactional provisioning, payment processing or third-party integrations.
- Production requires a privacy/security review, threat model, backup/restore verification, monitoring, abuse controls and MongoDB-backed isolation/concurrency tests.
