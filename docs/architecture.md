# Architecture

## Overview

The backend is a REST API built on Node.js + Express, using PostgreSQL as the
datastore and Drizzle ORM for schema/queries. There is no WebSocket layer in
this phase — clients refresh manually (polling / pull-to-refresh) for new
messages and online status.

## Architectural Style

**MVC + Service + Repository**, layered as:

```
Route → Controller → Service → Repository → Database
```

- **Routes** (`src/routes`) — map HTTP method + path to a controller
  function. No logic beyond wiring middleware and controllers.
- **Controllers** (`src/modules/<feature>/*.controller.js`) — parse the
  request, run manual input validation (no validation library), call the
  service layer, and shape the response using the central response helper.
  Controllers never talk to the database directly.
- **Services** (`src/services` or co-located under
  `src/modules/<feature>/*.service.js`) — business logic and orchestration
  (e.g. "sign up a user" = hash password + create user + generate OTP + send
  email). Services never touch `req`/`res`.
- **Repositories** (`src/repositories` or co-located under
  `src/modules/<feature>/*.repository.js`) — the only layer allowed to run
  Drizzle queries. Keeps SQL/query concerns isolated and swappable.
- **Middleware** (`src/middleware`) — auth, error handling, logging, 404.
- **Config** (`src/config`) — environment loading, DB connection, JWT
  settings, third-party clients (Resend), all centralized so nothing reads
  `process.env` directly outside this layer.
- **Utils** (`src/utils`) — response helper, OTP generator, password hashing
  wrapper, async handler wrapper, etc.
- **Constants** (`src/constants`) — enums such as friend request status,
  message status, HTTP status codes.
- **Types** (`src/types`) — shared JSDoc typedefs / shape references used
  across modules.

## Folder Structure

```
src/
  config/          # env, db connection, drizzle client, jwt config, resend client
  db/
    schema/         # drizzle table definitions
    migrations/      # generated drizzle migrations
  modules/          # one folder per feature (auth, users, friends, messages, profile)
  middleware/        # auth, error handler, logger, notFound
  services/          # cross-cutting or module-local business logic
  repositories/       # data access layer (Drizzle queries only)
  utils/            # response helper, otp generator, hashing, etc.
  routes/           # route registration, mounted onto the Express app
  types/            # shared JSDoc typedefs
  constants/         # enums, status codes
```

## Request Flow

1. Request hits Express, passes through logging middleware.
2. Route resolves to a controller.
3. Controller validates the request body/params/query manually and returns
   a 400 via the central response format on failure.
4. Controller calls a service function.
5. Service applies business rules and calls one or more repositories.
6. Repository runs the Drizzle query and returns plain data.
7. Controller wraps the result in the standard response envelope.
8. Errors thrown anywhere in the chain are caught by the global error
   handler (via an async wrapper util) and translated into the standard
   error envelope.

## Cross-Cutting Concerns

- **Central API response format** — every response (success or error) uses
  the same `{ success, message, data }` envelope. See
  [api-guidelines.md](./api-guidelines.md).
- **Global error handler** — last middleware in the chain; normalizes
  thrown errors (including Postgres/Drizzle errors) into the response
  envelope with an appropriate status code.
- **404 handler** — catches unmatched routes before the error handler.
- **Auth middleware** — verifies JWT from the `Authorization: Bearer <token>`
  header and attaches `req.user`.
- **Logging middleware** — logs method, path, status, and duration for every
  request.

## Authentication Model

- Stateless JWT, signed with a secret from environment config, expiry
  configurable via env var.
- No refresh tokens / no WebSockets in this phase — the client re-sends the
  JWT on every request and re-fetches data manually.
- Email must be verified (via OTP) before login is allowed.

## Database

See [database.md](./database.md) for full schema, relationships, and
indexing strategy.

## Non-Goals (Phase 1)

- Real-time delivery (WebSockets / SSE)
- File/media messages (text only)
- Group chats
- Push notifications
