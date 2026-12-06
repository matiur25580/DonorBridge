# Architecture — Milestone 3

## Components

- `apps/web`: React workspace with registration/login, supporter and campaign operations, contribution recording and fundraising summaries.
- `apps/api/src/auth.ts`: identity endpoints, password hashing, HMAC access tokens, refresh rotation and live membership authorization.
- `apps/api/src/domain.ts`: organization-scoped supporter, campaign, contribution, fundraising summary and audit endpoints.
- `apps/api/src/models.ts`: User, Organization, RefreshSession, Donor, Campaign, Contribution and AuditEvent Mongoose models.

## Tenant boundary

A signed access token carries user and organization identifiers. The API resolves the user and organization and rechecks current membership on every protected request. The current membership role is authoritative; token role claims and client-supplied organization IDs are not used to authorize domain access. Every domain query, including donor validation, campaign validation, contribution listing, voiding and analytics, includes the authenticated organization ID.

## Contribution ledger

A contribution is a manual operator-entered record linked to an active supporter and optionally to an organization-owned campaign. Amounts are integer minor units and currencies are stored separately. Linked campaign currency must match the entry currency. Internal contribution codes are unique within an organization but are not receipts. Entries are not edited or deleted after recording; an owner/admin can void an entry with a mandatory reason. A conditional status update makes voiding one-way under concurrent requests. Every record/void action creates an organization-scoped audit event.

## Fundraising intelligence

Summary queries aggregate only `recorded` entries, group totals by currency, group monthly trends by UTC calendar month and group campaign performance by campaign and currency. Unlike currencies are never summed together. Voided entries remain available for audit/list filtering but are excluded from all summary calculations. Contributions without a campaign are included in overall currency totals and monthly trend but not campaign-level performance.

## Consistency and limitations

Campaign validation and contribution creation are separate operations, not a multi-document MongoDB transaction. The contribution record is the authoritative manual ledger entry for this prototype, not proof of bank settlement. Audit records are append-oriented by application convention, not immutable. Add MongoDB-backed integration tests for tenant boundaries, indexes, aggregate correctness and concurrent writes before production. Existing identity/session hardening gaps remain as documented in the security guide.
