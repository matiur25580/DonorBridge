# API reference — Milestone 2

Base path: `/api/v1`. JSON request/response bodies. Protected routes require `Authorization: Bearer <accessToken>`.

## Authentication

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create user and organization owner workspace |
| POST | `/auth/login` | Authenticate and issue access/refresh tokens |
| POST | `/auth/refresh` | Rotate a one-time refresh token |
| POST | `/auth/logout` | Revoke supplied refresh token |
| GET | `/me` | Current verified membership and tenant counts |

Registration accepts `name`, `email`, `password` (12–128 chars) and `organizationName`. Login accepts email and password. Access tokens expire after 15 minutes; refresh sessions are stored as SHA-256 token hashes and expire after 30 days. A refresh token is single-use.

## Supporters

| Method | Path | Purpose |
|---|---|---|
| GET | `/donors?page=1&limit=20&q=&status=` | Tenant-scoped, paginated directory |
| POST | `/donors` | Create supporter record (owner/admin/fundraiser) |
| PATCH | `/donors/:id` | Update supporter fields (owner/admin/fundraiser) |
| DELETE | `/donors/:id` | Archive supporter (owner/admin) |

Fields: `firstName`, `lastName`, optional `email`, `phone`, `preferredContact` (email/phone/none) and `consentToContact`. Contact preference is not enabled unless consent is explicitly recorded. Delete is a soft archive.

## Campaigns

| Method | Path | Purpose |
|---|---|---|
| GET | `/campaigns?page=1&limit=20&status=` | Tenant-scoped campaign list |
| POST | `/campaigns` | Create a draft campaign (owner/admin/fundraiser) |
| PATCH | `/campaigns/:id/status` | Change lifecycle state |

Campaign creation accepts name, description, integer `goalAmountMinor`, three-letter currency, and optional ISO dates. Valid transitions: draft→active; active→paused/completed; paused→active/completed. Completed is terminal.

## Audit and platform

| Method | Path | Purpose |
|---|---|---|
| GET | `/audit-events` | Paginated organization audit (owner/admin) |
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | MongoDB readiness |
| GET | `/platform` | Implemented capability metadata |

## Tenant and authorization model

The API ignores any client-supplied organization identifier. Access-token organization claims are checked against the current user and live organization membership on each protected request; role is read from that membership rather than trusted from the token. All donor, campaign and audit queries include the authenticated organization ID. Errors use a stable `error.code` and `error.message` envelope. JSON body limit is 256 KB.
