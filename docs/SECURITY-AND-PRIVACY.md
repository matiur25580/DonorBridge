# Security and privacy boundaries

- Do not use real donor, beneficiary, volunteer or staff personal data in this M1 prototype.
- Do not enter payment card data, bank credentials, tax identifiers or other financial secrets.
- The overview dashboard figures and supporter names are illustrative static sample data; they are not fetched from a database.
- No payment gateway, bank, CRM, email/SMS, identity verification, accounting or tax-receipting integration exists.
- M1 does not implement authentication, authorization or tenant isolation. Do not expose this service to untrusted users or networks.
- Pino redacts common credential and email fields, but callers must continue to avoid logging raw payloads or secrets.
- CORS allows only the configured web origin. Configure `WEB_ORIGIN` explicitly in each environment.
- Production requires identity/tenant controls, rate limiting, secure session management, encryption/key management, audit retention, privacy and consent workflows, backups and a security review.
