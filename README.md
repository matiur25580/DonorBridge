# DonorBridge

DonorBridge is a nonprofit fundraising and supporter relationship operations platform. It provides organization-scoped supporter records, campaign planning and a foundation for transparent fundraising operations.

## Milestones

### M1 — Enterprise foundation
Typed MERN monorepo, React 19 + Vite, Express 5 + TypeScript, MongoDB/Mongoose, Zod configuration, structured redacted logging, security middleware, health probes, tests, Docker and CI.

### M2 — Identity, tenant boundaries and fundraising operations
- Organization registration and login with scrypt password hashing.
- Short-lived HMAC-SHA256 access tokens held in browser memory, plus opaque refresh tokens stored only as SHA-256 hashes and delivered in HttpOnly, SameSite cookies (Secure in production); refresh rotation, Origin + custom-header CSRF protection and logout revocation.
- Organization and owner-account provisioning, initial membership and refresh-session creation commit atomically in a MongoDB transaction; use a replica set or sharded cluster.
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

### M4 — Consent-aware donor stewardship (API/domain)
- Tenant-scoped donor follow-up task APIs with type, priority, due date, optional campaign and organization-member assignment.
- Outreach task creation requires a recorded contact consent timestamp and a permitted contact preference.
- Explicit open → in-progress → completed/cancelled lifecycle with role-aware assignment restrictions and audit history.
- Overdue, due-soon, assigned-to-me and status summary endpoints.
- **Frontend status:** the current React workspace does not yet expose the stewardship task UI or summary. The API capability is implemented; the React stewardship workspace remains future work.
- Manual task coordination only: no email, SMS, calling, marketing automation or external CRM integration.

## Stack
React 19, TypeScript, Vite, Node.js 22, Express 5, MongoDB 8, Mongoose 8, Zod, Pino, Vitest, Supertest and GitHub Actions.

## Local development

Requirements: Node.js 22+, npm 10+, MongoDB 8+.

```bash
cp .env.example .env
npm install
npm run dev
```

Local development uses a clearly marked development-only fallback signing secret when `ACCESS_TOKEN_SECRET` is unset. Never use that fallback outside local development.

Web: http://localhost:5173  
API: http://localhost:4000  
Liveness: http://localhost:4000/api/v1/health/live  
Readiness: http://localhost:4000/api/v1/health/ready

### Docker Compose

The production-mode API container requires an explicit secret. Before starting the stack, set a unique secret of at least 32 characters in the untracked `.env` file:

```bash
printf '\\nACCESS_TOKEN_SECRET=%s\\n' "$(openssl rand -base64 48)" >> .env
docker compose up --build
```

Compose fails immediately with a clear configuration error if `ACCESS_TOKEN_SECRET` is missing. Do not commit `.env` or copy a generated secret into source control.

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

See [API reference](docs/API.md), [architecture](docs/ARCHITECTURE.md), [security & privacy](docs/SECURITY-AND-PRIVACY.md) and [security test matrix](docs/security-test-matrix.md).

## Security and product boundaries

This milestone is an engineering prototype, not a payment processor, CRM integration, accounting ledger, regulated fundraising service or production-certified system. Do not use real donor PII, payment details, bank information, tax identifiers or sensitive beneficiary data. Use synthetic records only. Contact preference is set to none unless an operator explicitly records consent; organizations remain responsible for lawful consent and retention practices.

Remaining hardening gaps include rate limiting, MFA/SSO, account recovery, invitation workflows, membership management, stronger audit retention/immutability, backup/restore drills and DB-backed tenant-isolation/concurrency tests before production. Deploy the browser and API same-site behind HTTPS/reverse proxy so the SameSite refresh cookie is sent only to the intended application origin; review cookie, proxy and CORS settings for the target deployment. Audit records are append-oriented by application convention, not tamper-proof. Refresh sessions expire by TTL cleanup; authorization is rechecked against live membership for every access token request.

No payment gateway, bank feed, tax receipt generation, recurring debit, donor communication, CRM, accounting or regulator integration is implemented. Contribution records are manual operator-entered records and do not independently verify settlement or reconcile with a bank. Campaign goals are planning values, not collected contributions or verified fundraising totals.

---

## Enterprise project guide

### Product positioning
Nonprofit fundraising teams coordinate donor relationships, campaigns, gifts, pledges, grants, stewardship and consent-aware engagement records.

### Capability map
- Fundraising operations overview
- Donor relationship registry
- Campaign portfolio
- Gift and pledge processing
- Recurring giving operations
- Stewardship activity timeline
- Grant pipeline workspace
- Fund allocation and restrictions
- Acknowledgement queue
- Donor engagement analytics
- Consent and preference center
- Fundraising audit reports

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![DonorBridge — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Fundraising operations overview** — A concept view showing the workflow context, operational signals and review priorities for fundraising operations overview.
2. **Donor relationship registry** — A concept view showing the workflow context, operational signals and review priorities for donor relationship registry.
3. **Campaign portfolio** — A concept view showing the workflow context, operational signals and review priorities for campaign portfolio.
4. **Gift and pledge processing** — A concept view showing the workflow context, operational signals and review priorities for gift and pledge processing.
5. **Recurring giving operations** — A concept view showing the workflow context, operational signals and review priorities for recurring giving operations.
6. **Stewardship activity timeline** — A concept view showing the workflow context, operational signals and review priorities for stewardship activity timeline.
7. **Grant pipeline workspace** — A concept view showing the workflow context, operational signals and review priorities for grant pipeline workspace.
8. **Fund allocation and restrictions** — A concept view showing the workflow context, operational signals and review priorities for fund allocation and restrictions.
9. **Acknowledgement queue** — A concept view showing the workflow context, operational signals and review priorities for acknowledgement queue.
10. **Donor engagement analytics** — A concept view showing the workflow context, operational signals and review priorities for donor engagement analytics.
11. **Consent and preference center** — A concept view showing the workflow context, operational signals and review priorities for consent and preference center.
12. **Fundraising audit reports** — A concept view showing the workflow context, operational signals and review priorities for fundraising audit reports.
