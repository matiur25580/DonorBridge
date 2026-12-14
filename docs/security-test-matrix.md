# DonorBridge security test matrix

This matrix distinguishes existing automated evidence from assurance gaps. An untested area is not a confirmed vulnerability.

## Automated coverage in this change

| Area | Automated evidence | Remaining limitation |
|---|---|---|
| HTTP foundation | Liveness, disconnected MongoDB readiness, platform metadata, 404 envelope, malformed JSON, security headers and request ID | No connected MongoDB readiness test or full CORS/body-limit matrix |
| Authentication boundary | Unauthenticated requests rejected for every mounted protected route/method; malformed bearer token rejected; MongoDB-backed integration verifies membership removal invalidates an issued access token | Broader account disablement, role change and refresh-session lifecycle cases need additional coverage |
| Input boundaries | Registration validation and refresh-token shape validation | Domain schema coverage remains partial |
| Financial workflow boundary | Protected contribution read/write/void and fundraising summary routes reject anonymous access | No database-backed ledger/void/aggregation invariants |
| Stewardship boundary | Protected task list/create/status and summary routes reject anonymous access; pure authorization test covers assigned, other-user, unassigned and missing assignee cases | No database-backed role/consent/assignment integration matrix |

## P0 — before production use

- MongoDB-backed two-organization donor isolation and foreign-donor contribution rejection are covered; campaign, contribution listing, stewardship, analytics and audit records still need their own tenant fixtures.
- Cross-tenant related-reference tests for contribution donor/campaign links and stewardship donor/campaign/assignee links.
- Complete role matrix: viewer read-only; fundraiser limited to assigned stewardship tasks and allowed operational writes; owner/admin-only archive, contribution void and audit access.
- Access-token expiry, tampering, secret rotation, disabled-user and membership removal/downgrade tests.
- Refresh rotation/reuse, replay, expiry, logout revocation and simultaneous refresh race tests.
- Atomicity/idempotency tests for organization/user/membership/session registration provisioning; the current flow spans multiple writes.
- Concurrency tests for contribution voiding, duplicate contribution handling and task lifecycle transitions.
- Privacy threat model and data minimization review before any real donor or beneficiary information is accepted.

## P1 — high-value workflow assurance

- Consent withdrawal followed by attempted outreach task creation; verify contact preference and consent timestamp gates.
- Verify fundraiser cannot update another member's or unassigned task; viewer cannot perform writes; owner/admin privileges are limited to documented actions.
- Campaign lifecycle transition tests, campaign currency matching, active-supporter requirement and archived-supporter rejection.
- Contribution integer amount/currency/date validation, date-range ordering, void reason length and exclusion of voided entries from all analytics.
- Stewardship task type, due date, priority, assignee membership, lifecycle and terminal-state validation.
- Pagination upper/lower bounds, malformed ObjectId behavior, filter validation and duplicate unique-index responses.
- Audit actor/organization attribution and log redaction for credentials, tokens and unnecessary personal data.
- Rate limiting, credential stuffing and account-enumeration behavior for registration/login.

## P2 — operational hardening

- MFA/SSO, account recovery, invitations, session management and security notifications.
- Replace browser localStorage token storage with Secure, HttpOnly, SameSite cookie sessions and appropriate CSRF controls.
- MongoDB transactions or compensating workflows for multi-document registration and critical domain/audit writes.
- Retention/deletion and data-subject request workflows, verified backup/restore and disaster-recovery exercises.
- External append-only/WORM audit retention, managed secret rotation, structured log redaction verification and monitoring.
- Dependency/container scanning, penetration testing and abuse monitoring.

## Validation

Run `npm run typecheck`, `npm test`, `npm run build` and `npm audit --omit=dev` at repository root. CI evidence applies only to the exact PR head SHA. No deployment, payment processing, settlement verification or compliance certification is implied.


## Transactional organization provisioning
- [x] Successful registration persists one user, organization, owner membership and refresh session together.
- [x] Concurrent registrations for the same email produce one successful identity and no orphan organization/session records.
- [x] CI and Docker Compose run MongoDB as a single-node replica set so transaction behavior is exercised rather than silently skipped.
