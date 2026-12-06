# Architecture — Milestone 4

## Components

- `apps/web`: React workspace for supporter and campaign operations, manual contribution recording, fundraising summaries and donor stewardship tasks.
- `apps/api/src/auth.ts`: identity endpoints, password hashing, HMAC access tokens, refresh rotation and live membership authorization.
- `apps/api/src/domain.ts`: organization-scoped supporter, campaign, contribution, fundraising summary, stewardship task and audit endpoints.
- `apps/api/src/models.ts`: User, Organization, RefreshSession, Donor, Campaign, Contribution, StewardshipTask and AuditEvent Mongoose models.

## Tenant boundary

A signed access token carries user and organization identifiers. The API resolves the user and organization and rechecks current membership on every protected request. Current membership role is authoritative; token role claims and client-supplied organization IDs are not used to authorize domain access. Every domain query, including donor/campaign validation, contribution operations, task assignment, task listing, voiding and analytics, includes the authenticated organization ID.

## Contribution ledger

A contribution is a manual operator-entered record linked to an active supporter and optionally an organization-owned campaign. Amounts are integer minor units and currencies are stored separately. Linked campaign currency must match the entry currency. Entries are not edited or deleted after recording; owner/admin may void an entry with a mandatory reason. Voiding is a conditional one-way status update and is audited. Summaries group by currency, UTC month and campaign and exclude voided entries.

## Donor stewardship

A task is an internal work item linked to an active supporter and optionally an organization-owned campaign. Tasks have a generated tenant-unique code, type, priority, due date, status and organization-member assignee. An omitted assignee defaults to the authenticated user. Outreach-oriented task types require the supporter to have both a recorded consent timestamp and a non-none contact preference; data/campaign review tasks remain internal. Fundraisers may update tasks assigned to themselves; owner/admin may update any task in the organization. Task lifecycle transitions are validated and completion records actor/time. Summary endpoints report counts by state, overdue tasks, tasks due in the next seven days and the current user's open workload.

## Operational boundaries

Stewardship tasks do not send messages, place calls, schedule external communication or integrate with a CRM. Consent metadata is an operational gate, not a legal compliance determination or full consent-management system. Contribution entries are not proof of settlement. Audit records are append-oriented by application convention, not immutable. Add MongoDB-backed integration tests for tenant isolation, indexes, aggregate correctness and concurrent task/ledger writes before production.
