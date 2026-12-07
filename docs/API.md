# DonorBridge API reference — Milestone 4

Base path: `/api/v1`. JSON requests and responses. Protected routes require `Authorization: Bearer <accessToken>`. All operational data is scoped to the organization resolved from the verified token and the user's current membership; client-supplied organization IDs are not a tenant selector.

## Health and platform

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness; independent of MongoDB |
| GET | `/health/ready` | Public | MongoDB readiness; 200 when connected, 503 otherwise |
| GET | `/platform` | Public | Product version, implemented capability identifiers and current milestone |

## Authentication and current workspace

| Method | Path | Access | Contract |
|---|---|---|---|
| POST | `/auth/register` | Public | Creates user, organization, owner membership and refresh session; body: name, email, password (12–128 chars), organizationName |
| POST | `/auth/login` | Public | Authenticates email/password and issues access/refresh tokens |
| POST | `/auth/refresh` | Public, refresh token required | Revokes presented one-time refresh session and issues replacement tokens |
| POST | `/auth/logout` | Public, refresh token required | Revokes presented refresh session; returns 204 |
| GET | `/me` | Bearer | Returns verified user/membership context and tenant-scoped workspace counts |

Passwords use scrypt with a per-user random salt. Access tokens are HMAC-SHA256 signed and expire after 15 minutes. Refresh tokens are opaque random values; only SHA-256 digests are stored, and sessions expire after 30 days. Roles: `owner`, `admin`, `fundraiser`, `viewer`. Current user status and organization membership/role are rechecked for every protected request. Configure a unique `ACCESS_TOKEN_SECRET` of at least 32 characters outside source control.

## Supporter directory

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/donors?page=1&limit=20&q=&status=` | Any active member | Tenant-scoped paginated directory with optional search/status filter |
| POST | `/donors` | owner, admin, fundraiser | Creates supporter record; contact preference defaults to none unless consent is explicitly recorded |
| PATCH | `/donors/:id` | owner, admin, fundraiser | Updates validated supporter fields; consent withdrawal clears consent timestamp and contact preference |
| DELETE | `/donors/:id` | owner, admin | Soft-archives supporter; no destructive deletion |

Email/phone preference requires the corresponding contact detail. A recorded consent timestamp is an application record, not legal proof of consent or a complete preference-management system.

## Campaign portfolio

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/campaigns?page=1&limit=20&status=` | Any active member | Tenant-scoped paginated campaign list |
| POST | `/campaigns` | owner, admin, fundraiser | Creates draft campaign with integer minor-unit goal and ISO currency |
| PATCH | `/campaigns/:id/status` | owner, admin, fundraiser | Applies allowed status transition |

Campaign lifecycle: draft → active → paused/completed; paused → active/completed; completed is terminal. Campaign goals are planning values, not collected funds.

## Contribution ledger and fundraising intelligence

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/contributions?page=1&limit=20&status=&donorId=&campaignId=&from=&to=` | Any active member | Tenant-scoped ledger with filters and bounded pagination |
| POST | `/contributions` | owner, admin, fundraiser | Records manual contribution linked to active supporter and optional same-tenant campaign |
| POST | `/contributions/:id/void` | owner, admin | Voids recorded entry with mandatory reason (8–300 chars); preserves record |
| GET | `/fundraising/summary?from=&to=` | Any active member | Currency-separated totals, monthly trends and campaign performance from recorded, non-voided contributions |

Amounts use positive integer minor units and a three-letter currency code. A linked campaign must be active or completed and currency must match. Voided records remain auditable but are excluded from summaries. Entries are manually operator-recorded; external references are descriptive only. Internal contribution codes are not tax receipts and no settlement is verified.

## Donor stewardship

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/stewardship/tasks?page=1&limit=20&status=&assignedTo=` | Any active member | Tenant-scoped task list; `assignedTo=me` filters to current user |
| POST | `/stewardship/tasks` | owner, admin, fundraiser | Creates task for active supporter; optional campaign/assignee must belong to same organization |
| PATCH | `/stewardship/tasks/:id/status` | owner, admin, fundraiser | Applies lifecycle transition; fundraiser may update only tasks explicitly assigned to their own user account (unassigned tasks are not editable by fundraisers) |
| GET | `/stewardship/summary` | Any active member | Status, overdue, due-soon and assigned-to-me summaries |

Task types: `thank_you`, `contact_follow_up`, `data_review`, `campaign_review`; priorities: low, normal, high. Outreach task types require recorded consent timestamp and a permitted contact preference. Lifecycle: open → in_progress/cancelled; in_progress → open/completed/cancelled; completed/cancelled are terminal. Tasks coordinate work only: no email, SMS, calling, marketing automation or CRM sync is implemented.

## Audit history

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/audit-events?page=1&limit=20` | owner, admin | Paginated organization-scoped audit history |

Audit records are append-oriented by application convention, not cryptographically immutable or tamper-proof.

## Common response and security behavior

- Success collections use `data` and `pagination` where applicable; validation/domain errors use `error.code` and `error.message`.
- Common statuses: 400 validation/invalid ID/date, 401 unauthenticated/invalid token, 403 forbidden, 404 resource not found, 409 duplicate/invalid transition/conflict, 500 generic internal error.
- Request IDs are validated or generated and returned in `X-Request-Id`; Helmet, configured-origin CORS and a 256 KB JSON body limit are enabled. Express implementation header is disabled.
- All donor, campaign, contribution, stewardship and audit lookups include authenticated organization scope. Related supporter/campaign/assignee references are checked against the same organization.
- Use synthetic records only. Do not store payment card data, bank credentials, tax identifiers or sensitive beneficiary information.
- Not implemented: payment processing, bank feeds/reconciliation, tax receipt generation, recurring debit, accounting/CRM integrations, donor communications, rate limiting, MFA/SSO, account recovery, invitations, data-subject workflows, retention automation or immutable audit storage.
- Browser prototype stores access and refresh tokens in localStorage. This is not a production session design; use reviewed secure cookie/session handling and CSRF protections before production.
