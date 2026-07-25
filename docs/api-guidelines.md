# API Guidelines

## Base Path

All routes are mounted under `/api` (e.g. `/api/auth/signup`), except the
health check which lives at `/health`.

## Response Envelope

Every response — success or failure — uses the same shape:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

- `success` — boolean, always present.
- `message` — short, human-readable summary. Always present.
- `data` — payload for successes; `null` (or omitted) for most errors.

Never return raw arrays/objects at the top level. Never leak stack traces or
raw driver errors in `message`.

## Status Codes

| Code | Meaning                                  |
| ---- | ----------------------------------------- |
| 200  | Success                                   |
| 201  | Resource created                          |
| 400  | Validation error / bad input              |
| 401  | Missing/invalid/expired JWT                |
| 403  | Authenticated but not allowed (e.g. not a friend) |
| 404  | Resource not found                        |
| 409  | Conflict (duplicate email/username, duplicate friend request) |
| 422  | Semantically invalid (e.g. OTP expired)   |
| 429  | Rate limited (auth endpoints)             |
| 500  | Unhandled server error                    |

## Validation

No validation library is used. Every controller validates its own inputs at
the top of the function, before calling the service layer:

- Required fields present and correct type.
- Trim strings; reject empty strings after trim.
- Return a 400 through the standard error envelope on the first failure.

Services and repositories assume their inputs are already valid — they don't
re-validate shape, only business rules (e.g. uniqueness, existence).

## Auth

- All private routes require `Authorization: Bearer <jwt>`.
- The auth middleware attaches `req.user = { id, email, username }` on
  success and responds 401 on missing/invalid/expired tokens.
- Public routes: `/health`, `/api/auth/*` (signup, login, verify-email,
  resend-otp, forgot-password, verify-reset-otp, reset-password).

## Pagination

List endpoints that can grow unbounded (e.g. `GET /api/messages/:friendId`)
use query params:

```
?page=1&limit=50
```

Response `data` includes:

```json
{
  "items": [],
  "page": 1,
  "limit": 50,
  "total": 0
}
```

## Naming Conventions

- Routes: plural nouns, kebab-case where multi-word (`/friend-requests` is
  written as `/friends/requests` per the resource hierarchy in this project
  — follow each story's exact paths).
- Query params: `camelCase` is avoided in favor of plain lowercase
  (`name`, `page`, `limit`) to match query string conventions.
- JSON body/response fields: `snake_case`, matching the database column
  names, to keep DB → API mapping obvious (`avatar_url`, `last_seen`,
  `created_at`).

## Errors

Thrown errors should be `AppError`-style objects (`{ statusCode, message }`)
created via a small helper in `src/utils`, and handled centrally by the
global error handler — controllers should not wrap every call in try/catch;
use an async-handler wrapper so thrown errors reach the error middleware.

## Rate Limiting

Auth endpoints (`/api/auth/*`) are rate-limited per IP (see Story 16) to
mitigate brute-force and OTP-spam abuse. Resend OTP additionally enforces a
60-second cooldown per account at the business-logic level, independent of
the IP rate limiter.
