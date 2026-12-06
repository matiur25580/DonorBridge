# DonorBridge

DonorBridge is a nonprofit fundraising and donor relationship platform designed to connect supporter records, campaigns, contributions, recurring-gift operations and transparent impact reporting.

## Milestone 1 — Enterprise foundation

This milestone establishes a typed MERN monorepo, React dashboard shell, Express API foundation, MongoDB connectivity, environment validation, structured redacted logging, security middleware, health probes, automated tests, Docker Compose and CI.

### Stack
- Frontend: React 19, TypeScript, Vite
- API: Node.js 22, Express 5, TypeScript
- Data: MongoDB 8, Mongoose 8
- Validation: Zod
- Security: Helmet, explicit CORS, bounded JSON body parser
- Logging: Pino with sensitive-field redaction
- Quality: Vitest, Supertest, GitHub Actions

## Local development

Requirements: Node.js 22+, npm 10+, MongoDB 8+.

```bash
cp .env.example .env
npm install
npm run dev
```

Web: http://localhost:5173  
API: http://localhost:4000  
Liveness: http://localhost:4000/api/v1/health/live  
Readiness: http://localhost:4000/api/v1/health/ready

Or start the containerized stack:

```bash
docker compose up --build
```

Checks:

```bash
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

## Current scope and data integrity

The dashboard currently uses illustrative, hard-coded sample figures. It is not connected to live fundraising records, payment processors, donor communications or financial systems. No real donor personal data or payment information should be entered.

M1 does not yet implement authentication, tenant isolation, donor CRUD, campaign persistence, contribution processing, recurring billing, receipts, tax acknowledgements or financial reconciliation. Those are later milestones.

## Security and operations

- Configure secrets through the deployment environment; never commit `.env`.
- API logs redact authorization, cookie, password, token and email fields.
- The API uses explicit CORS origin configuration, Helmet defaults and a 256 KB JSON body limit.
- Readiness reports MongoDB connectivity separately from process liveness.
- The current Docker Compose configuration is for local development and evaluation, not a hardened production deployment.

See [Architecture](docs/ARCHITECTURE.md), [API](docs/API.md) and [Security & Privacy](docs/SECURITY-AND-PRIVACY.md).
