# Architecture — Milestone 1

## Workspace layout

- `apps/web`: React + TypeScript + Vite fundraising overview shell.
- `apps/api`: Express + TypeScript API, MongoDB/Mongoose connection, health and platform endpoints.
- MongoDB: configured as the persistence dependency; no donor/campaign schema is introduced in M1.

## Request lifecycle

Requests pass through Helmet, explicit-origin CORS, a bounded JSON parser, request-ID assignment and structured request logging before reaching route handlers. A centralized error handler emits stable JSON error envelopes. Sensitive request fields are redacted from logs.

## Runtime probes

- `GET /api/v1/health/live`: process liveness; does not depend on MongoDB.
- `GET /api/v1/health/ready`: readiness based on MongoDB connection state.
- `GET /api/v1/platform`: platform name, version and implemented M1 capabilities.

## Planned domain boundaries

Future milestones will separate identity and organization membership, supporter profile data, campaign planning, contribution ledger, recurring-gift schedules, communication preferences and reporting projections. Payment processing and accounting reconciliation should remain behind explicit provider/ledger integration boundaries.
