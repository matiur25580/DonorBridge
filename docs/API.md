# API reference — Milestone 1

Base path: `/api/v1`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | MongoDB readiness |
| GET | `/platform` | Implemented capability metadata |

## Response conventions

Success responses are JSON. Errors use:

```json
{ "error": { "code": "NOT_FOUND", "message": "The requested resource was not found" } }
```

Validation errors may include an `issues` array. Each response receives an `x-request-id` header. Request JSON is limited to 256 KB.
