# Project Context

This file is the entry point for any AI assistant (or engineer) picking up
work on this backend. Read this first, then the relevant story in
`ai/stories/`.

## What This Is

The backend for a production-grade 1:1 chat application. Phase 1 (this
roadmap) covers auth, friends, and text messaging with **manual refresh** —
no WebSockets, no real-time push.

## Tech Stack

- Node.js + Express.js
- PostgreSQL + Drizzle ORM
- JWT authentication
- bcrypt for password hashing
- Resend for transactional email (OTP delivery)
- REST APIs, controller-level manual validation (no validation library)

## Architecture

MVC + Service + Repository. Full detail in
[../docs/architecture.md](../docs/architecture.md). Short version:

```
Route → Controller (validate + shape response) → Service (business rules)
      → Repository (Drizzle queries) → Postgres
```

## Core Domain Rules

- A user must verify their email (via OTP) before they can log in.
- Two users can message each other **only if they are friends** (an
  `ACCEPTED` friend_request exists between them, in either direction).
- Friend requests move through `PENDING → ACCEPTED | REJECTED | CANCELLED`.
- Messages move through `SENT → DELIVERED → SEEN`.
- Online status is derived, not pushed: a user is "online" if
  `last_seen` is within the last 60 seconds. The client hits a heartbeat
  endpoint periodically to refresh `last_seen`.
- Messages are hard-deleted (no history/soft-delete) and edits overwrite
  the message in place, stamping `edited_at` — no edit history is kept.

## How Work Is Organized

- `ai/implementation-plan.md` — the ordered list of stories and their
  dependencies.
- `ai/stories/00X-*.md` — one file per story, each self-contained enough to
  hand to an AI coding assistant as a single task.
- `ai/completed/` — once a story is fully implemented, reviewed, and
  merged, move its file here (unchanged) so it's clear what's shipped
  vs. what's pending. Do not delete story files.
- `ai/coding-standards.md` — conventions every story's implementation must
  follow, so output stays consistent across many separate AI/dev sessions.

## What NOT to Build (Phase 1)

- WebSockets or any real-time transport
- Group chats
- Media/file messages (text only)
- Push notifications
- Message edit history
- Soft deletes

## Reference Docs

- [Architecture](../docs/architecture.md)
- [API Guidelines](../docs/api-guidelines.md)
- [Database Schema](../docs/database.md)
