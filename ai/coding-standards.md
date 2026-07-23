# Coding Standards

These apply to every story in `ai/stories/`. Consistency across stories
matters more than any individual preference — when in doubt, match existing
code in `src/` over what's written here.

## Layering

- Controllers never import from `repositories/` directly — always go
  through a service.
- Repositories never import from `services/` or `modules/*.controller.js` —
  one-directional dependency, top to bottom.
- Only repositories construct Drizzle queries. If a controller or service
  needs raw SQL, that's a signal the query belongs in a repository method
  instead.

## Validation

- Manual, in the controller, no validation library (no Zod/Joi/express-validator).
- Validate presence, type, and basic shape (trimmed non-empty strings,
  valid email format via a small regex util, etc.) before calling the
  service.
- Fail fast: return the 400 response envelope on the first invalid field
  rather than collecting all errors.

## Error Handling

- Throw a typed `AppError` (`{ statusCode, message }`) from services/
  repositories when a business rule fails (not found, duplicate, forbidden,
  expired OTP, etc.).
- Wrap every controller in an async-handler utility so thrown errors reach
  the global error middleware — no manual `try/catch` + `next(err)`
  boilerplate in every controller.
- The global error handler is the only place that decides the final
  response shape for errors, and the only place allowed to log unexpected
  (non-`AppError`) errors with stack traces.

## Responses

- Always return through the shared response helper (e.g.
  `res.success(data, message)` / `res.fail(message, statusCode)` or an
  equivalent plain function) so the `{ success, message, data }` envelope
  never has to be typed out by hand in a controller.

## Naming

- Files: `feature.controller.js`, `feature.service.js`,
  `feature.repository.js`, `feature.routes.js` — one feature per folder
  under `src/modules/`.
- Functions: verbs (`createUser`, `findByEmail`, `markMessageSeen`), not
  nouns.
- Constants/enums live in `src/constants` (e.g. friend request status,
  message status) — never hardcode status strings inline in more than one
  place.

## Security

- Never log passwords, password hashes, raw OTPs, or JWTs.
- OTPs are stored hashed (same approach as passwords), never in plaintext.
- All secrets (JWT secret, DB URL, Resend API key) come from environment
  variables via the centralized config loader in `src/config` — never
  `process.env` reads scattered through the codebase.
- Rate-limit auth endpoints (see Story 16); enforce the 60-second OTP
  resend cooldown at the service layer regardless of the rate limiter.

## Database

- Every query that filters or joins on a column added for that purpose
  should have a matching index — don't add a WHERE clause on an unindexed
  column and call it done.
- Foreign keys are always declared at the schema level, never enforced
  only in application code.
- One migration per schema change; never edit an already-applied
  migration file.

## General

- No dead code, no commented-out blocks, no TODOs left in delivered code —
  open a new story instead.
- Prefer `async/await` over `.then()` chains.
- Keep controllers thin — if a controller is doing more than
  validate → call service → respond, move the logic down a layer.
- Don't add abstractions (generic repository base classes, plugin
  systems, config-driven anything) that no current story needs.
