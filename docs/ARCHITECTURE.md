# Architecture — Milestone 2

## Components

- `apps/web`: React workspace with registration/login, supporter directory, campaign list and lifecycle controls.
- `apps/api/src/auth.ts`: identity endpoints, password hashing, HMAC access tokens, refresh rotation and live membership authorization.
- `apps/api/src/domain.ts`: organization-scoped supporter, campaign, current-user and audit endpoints.
- `apps/api/src/models.ts`: User, Organization, RefreshSession, Donor, Campaign and AuditEvent Mongoose models.

## Tenant boundary

A signed access token carries user and organization identifiers. The API resolves the user and organization and rechecks current membership on every protected request. The current membership role is authoritative; token role claims and client-supplied organization IDs are not used to authorize domain access. Each domain query includes the authenticated organization ID. Cross-tenant resource identifiers therefore do not return records belonging to another organization.

## Identity lifecycle

Passwords are hashed with Node scrypt and per-user random salt. Access tokens are HMAC-SHA256 signed and short-lived (15 minutes). Refresh tokens are high-entropy opaque values; only SHA-256 hashes are persisted. Refresh rotation atomically revokes the presented token before creating its replacement. Logout revokes the presented refresh session.

## Domain lifecycle

Supporter records are organization scoped and archived rather than hard deleted. Contact preference defaults to none and is enabled only when the operator records consent. Campaign goals are stored as integer minor currency units. Campaign status changes follow an explicit transition graph. Audit events capture actor, organization, action and resource references.

## Consistency considerations

Organization provisioning is a multi-document workflow with compensating cleanup, not a MongoDB transaction; production should use replica-set transactions or an idempotent provisioning workflow. Audit records are append-oriented by application convention, not immutable. Campaign transition updates are read-check-save and need optimistic concurrency or conditional updates under competing writers. Add MongoDB-backed integration tests for tenant boundaries, refresh replay and concurrent state changes.
