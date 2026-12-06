# API reference — Milestone 3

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

## Contribution ledger

| Method | Path | Purpose |
|---|---|---|
| GET | `/contributions?page=1&limit=20&status=&donorId=&campaignId=&from=&to=` | Tenant-scoped, paginated contribution ledger |
| POST | `/contributions` | Record a manually confirmed contribution (owner/admin/fundraiser) |
| POST | `/contributions/:id/void` | Void a recorded entry with a mandatory reason (owner/admin) |

Creation accepts `donorId`, optional `campaignId`, integer `amountMinor`, three-letter `currency`, `channel` (`cash`, `bank_transfer`, `cheque`, `card_terminal`, `other`), optional ISO `receivedAt`, optional `externalReference` and optional `note`. The API requires an active supporter in the authenticated organization. A linked campaign must belong to that organization and be active or completed; its currency must match the contribution. The generated `contributionCode` is an internal identifier, not a receipt or tax certificate.

Contributions are immutable after recording except for a one-way void operation by an owner/admin. Voiding requires a reason and is audited. Voided entries remain visible when filtering by status but are excluded from all fundraising totals. There is no hard-delete or amount-edit endpoint.

## Fundraising intelligence

| Method | Path | Purpose |
|---|---|---|
| GET | `/fundraising/summary?from=&to=` | Currency-separated totals, monthly trend and campaign performance |

Summary amounts are integer minor units and remain grouped by currency; the API never combines unlike currencies into a misleading single total. Only non-voided manual entries are included. Campaign summaries include linked contributions only; unassigned contributions remain in currency totals and monthly trend.

## Audit and platform

| Method | Path | Purpose |
|---|---|---|
| GET | `/audit-events` | Paginated organization audit (owner/admin) |
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | MongoDB readiness |
| GET | `/platform` | Implemented capability metadata |

## Tenant and authorization model

The API ignores any client-supplied organization identifier. Access-token organization claims are checked against the current user and live organization membership on every protected request; role is read from that membership rather than trusted from the token. All donor, campaign, contribution and audit queries include the authenticated organization ID. Cross-tenant resource identifiers therefore do not return records belonging to another organization. Errors use a stable `error.code` and `error.message` envelope. JSON body limit is 256 KB.

## Financial and compliance boundaries

Contribution entries represent operator-recorded information, not independently verified settlement. No payment processor, bank feed, card data collection, recurring debit, accounting ledger, reconciliation, tax receipt generation or regulatory reporting integration is implemented. Do not store card numbers, bank credentials, tax identifiers or sensitive beneficiary data. Use synthetic records only.
