# CLAUDE.md

This file is auto-loaded into context at the start of every session in this
repo. Read it first, always.

## What this project is

Backend for a production-grade 1:1 chat app (REST API, manual refresh, no
WebSockets). Full context: [ai/project-context.md](ai/project-context.md).
Coding conventions every story must follow:
[ai/coding-standards.md](ai/coding-standards.md).

## Default workflow: implement stories one by one

Work is broken into stories in `ai/stories/`, ordered and dependency-tracked
in [ai/implementation-plan.md](ai/implementation-plan.md).

When asked to "pick a story," "do the next story," or similar, without being
told which one:

1. Open `ai/implementation-plan.md` and find the first unchecked story in
   the `## Status` list, top to bottom.
2. Confirm its `Depends On` stories are already checked off. If not, stop
   and tell the user instead of skipping ahead.
3. Read that story's file in `ai/stories/`.
4. Implement it, following `ai/coding-standards.md` and
   `docs/architecture.md` / `docs/api-guidelines.md` / `docs/database.md`
   as needed.
5. Verify against the story's Acceptance Criteria 
6. Move the story file from `ai/stories/` to `ai/completed/` (unchanged),
   and check off its box in `ai/implementation-plan.md`.
7. Report what was built and which story is next.

Do one story at a time — stop after each one for review rather than
chaining into the next story unprompted.

## Reference docs

- [docs/architecture.md](docs/architecture.md) — layering, request flow
- [docs/api-guidelines.md](docs/api-guidelines.md) — response envelope, status codes
- [docs/database.md](docs/database.md) — schema, relationships, indexing
