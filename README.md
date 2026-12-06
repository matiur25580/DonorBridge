# DonorBridge

DonorBridge is a nonprofit fundraising and supporter relationship operations platform. It provides organization-scoped supporter records, campaign planning and a foundation for transparent fundraising operations.

## Milestones

### M1 — Enterprise foundation
Typed MERN monorepo, React 19 + Vite, Express 5 + TypeScript, MongoDB/Mongoose, Zod configuration, structured redacted logging, security middleware, health probes, tests, Docker and CI.

### M2 — Identity, tenant boundaries and fundraising operations
- Organization registration and login with scrypt password hashing.
- Short-lived HMAC-SHA256 access tokens and opaque refresh tokens stored only as SHA-256 hashes; refresh rotation and logout revocation.
- Organization membership and role checks on every protected request. Tenant scope is derived from the authenticated membership, never a client-supplied organization ID.
- Roles: owner, admin, fundraiser and viewer. Writes are role-gated.
- Tenant-scoped supporter directory with search, pagination, contact preferences, consent timestamp and archive instead of destructive deletion.
- Campaign creation, goal/currency validation and explicit draft/active/paused/completed transitions.
- Organization-scoped audit event history and a functional React workspace.

### M3 — Contribution ledger and fundraising intelligence
- Tenant-scoped, manually recorded contribution ledger linked to active supporters and optional campaigns.
- Integer minor-unit amounts, explicit currency and recorded channel/date; internal contribution codes are not tax receipts.
- Append-oriented correction through owner/admin voiding with mandatory reason; no hard-delete or silent amount edits.
- Currency-aware fundraising totals, monthly trend and campaign performance summaries derived only from recorded, non-voided entries.
- React contribution workspace, role-aware workflows, audit events, API tests and operational/privacy documentation.

### M4 — Consent-aware donor stewardship
- Tenant-scoped donor follow-up tasks with type, priority, due date, optional campaign and organization-member assignment.
- Outreach task creation requires a recorded contact consent timestamp and a permitted contact preference.
- Explicit open → in-progress → completed/cancelled lifecycle with role-aware assignment restrictions and audit history.
- Overdue, due-soon, assigned-to-me and status summaries, plus a React stewardship workspace.
- Manual task coordination only: no email, SMS, calling, marketing automation or external CRM integration.

## Stack
React 19, TypeScript, Vite, Node.js 22, Express 5, MongoDB 8, Mongoose 8, Zod, Pino, Vitest, Supertest and GitHub Actions.

## Local development

Requirements: Node.js 22+, npm 10+, MongoDB 8+.

```bash
cp .env.example .env
# Replace ACCESS_TOKEN_SECRET with a unique random value (32+ characters)
npm install
npm run dev
```

Web: http://localhost:5173  
API: http://localhost:4000  
Liveness: http://localhost:4000/api/v1/health/live  
Readiness: http://localhost:4000/api/v1/health/ready

Or run `docker compose up --build`.

Checks: `npm run typecheck`, `npm test`, `npm run build`, `npm audit --omit=dev`.

## API overview

- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`
- `GET /api/v1/me`
- `GET|POST /api/v1/donors`, `PATCH|DELETE /api/v1/donors/:id`
- `GET|POST /api/v1/campaigns`, `PATCH /api/v1/campaigns/:id/status`
- `GET|POST /api/v1/contributions`, `POST /api/v1/contributions/:id/void`
- `GET /api/v1/fundraising/summary`
- `GET|POST /api/v1/stewardship/tasks`, `PATCH /api/v1/stewardship/tasks/:id/status`
- `GET /api/v1/stewardship/summary`
- `GET /api/v1/audit-events` (owner/admin)
- `GET /api/v1/health/live`, `GET /api/v1/health/ready`, `GET /api/v1/platform`

See [API reference](docs/API.md), [architecture](docs/ARCHITECTURE.md) and [security & privacy](docs/SECURITY-AND-PRIVACY.md).

## Security and product boundaries

This milestone is an engineering prototype, not a payment processor, CRM integration, accounting ledger, regulated fundraising service or production-certified system. Do not use real donor PII, payment details, bank information, tax identifiers or sensitive beneficiary data. Use synthetic records only. Contact preference is set to none unless an operator explicitly records consent; organizations remain responsible for lawful consent and retention practices.

Known hardening gaps: browser tokens are stored in localStorage by the prototype UI; production should move refresh credentials to Secure, HttpOnly, SameSite cookies with CSRF protection and a reviewed session design. Add rate limiting, MFA/SSO, account recovery, invitation workflows, membership management, transactional provisioning, stronger audit retention/immutability, backup/restore drills and DB-backed tenant-isolation/concurrency tests before production. Audit records are append-oriented by application convention, not tamper-proof. Refresh sessions expire by TTL cleanup; authorization is rechecked against live membership for every access token request.

No payment gateway, bank feed, tax receipt generation, recurring debit, donor communication, CRM, accounting or regulator integration is implemented. Contribution records are manual operator-entered records and do not independently verify settlement or reconcile with a bank. Campaign goals are planning values, not collected contributions or verified fundraising totals.
