# API reference — Milestone 4

Base path: `/api/v1`. JSON request/response bodies. Protected routes require `Authorization: Bearer <accessToken>`.

## Authentication and workspace

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create user and organization owner workspace |
| POST | `/auth/login` | Authenticate and issue access/refresh tokens |
| POST | `/auth/refresh` | Rotate a one-time refresh token |
| POST | `/auth/logout` | Revoke supplied refresh token |
| GET | `/me` | Current verified membership and tenant counts |

## Supporters and campaigns

| Method | Path | Purpose |
|---|---|---|
| GET | `/donors?page=1&limit=20&q=&status=` | Tenant-scoped, paginated supporter directory |
| POST | `/donors` | Create supporter (owner/admin/fundraiser) |
| PATCH | `/donors/:id` | Update supporter fields |
| DELETE | `/donors/:id` | Soft archive supporter (owner/admin) |
| GET | `/campaigns?page=1&limit=20&status=` | Tenant-scoped campaign list |
| POST | `/campaigns` | Create draft campaign |
| PATCH | `/campaigns/:id/status` | Apply validated campaign lifecycle transition |

## Contribution ledger and fundraising intelligence

| Method | Path | Purpose |
|---|---|---|
| GET | `/contributions?page=1&limit=20&status=&donorId=&campaignId=&from=&to=` | Tenant-scoped contribution ledger |
| POST | `/contributions` | Record a manual contribution (owner/admin/fundraiser) |
| POST | `/contributions/:id/void` | Void a record with mandatory reason (owner/admin) |
| GET | `/fundraising/summary?from=&to=` | Currency-separated totals, monthly trend and campaign performance |

Contribution entries are operator-entered records, not independently verified settlements. Amounts use integer minor units and remain grouped by currency. Voided entries remain auditable but are excluded from summaries. Internal contribution codes are not receipts.

## Donor stewardship

| Method | Path | Purpose |
|---|---|---|
| GET | `/stewardship/tasks?page=1&limit=20&status=&assignedTo=` | Tenant-scoped, paginated follow-up tasks |
| POST | `/stewardship/tasks` | Create task (owner/admin/fundraiser) |
| PATCH | `/stewardship/tasks/:id/status` | Advance a task lifecycle (owner/admin/fundraiser) |
| GET | `/stewardship/summary` | Counts by status, overdue, due soon and assigned-to-me |

Task creation accepts `donorId`, optional `campaignId`, optional `assignedTo`, `taskType` (`thank_you`, `contact_follow_up`, `data_review`, `campaign_review`), `title`, optional `description`, `priority` (`low`, `normal`, `high`) and ISO `dueAt`. When no assignee is supplied, the current user is assigned. Any explicit assignee must be an active member of the same organization.

Outreach task types (`thank_you` and `contact_follow_up`) require a non-archived supporter with a recorded consent timestamp and a non-`none` contact preference. Data/campaign review tasks do not initiate contact. Task transitions are open→in_progress/cancelled and in_progress→open/completed/cancelled; completed and cancelled are terminal. Fundraisers may update only tasks assigned to them; owner/admin may update any task in their organization.

The API creates and tracks work only. It does not send email/SMS, place calls, automate marketing or sync with external CRM tools.

## Audit, health and platform

| Method | Path | Purpose |
|---|---|---|
| GET | `/audit-events` | Paginated organization audit (owner/admin) |
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | MongoDB readiness |
| GET | `/platform` | Implemented capability metadata |

## Tenant and authorization model

The API ignores client-supplied organization identifiers. Access-token organization claims are checked against the current user and live organization membership on every protected request; role is read from that membership rather than trusted from the token. Donor, campaign, contribution, stewardship and audit queries include the authenticated organization ID. Errors use a stable `error.code` and `error.message` envelope. JSON body limit is 256 KB.

## Financial and privacy boundaries

No payment processor, bank feed, reconciliation, tax receipt generation, recurring debit, accounting ledger or regulatory reporting integration is implemented. Do not store card numbers, bank credentials, tax identifiers or sensitive beneficiary data. Use synthetic records only. Contact tasks are not a complete consent-management or communication platform.
