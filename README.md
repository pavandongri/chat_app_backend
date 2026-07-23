# Chat App — Backend

Production-grade REST API for a 1:1 chat application. Phase 1 covers auth
(signup/OTP/login/forgot-password), profile, friends, and text messaging —
with **manual refresh**, no WebSockets.

## Tech Stack

- Node.js + Express.js
- PostgreSQL + Drizzle ORM
- JWT authentication
- bcrypt
- Resend (email OTP delivery)
- REST APIs, controller-level manual validation (no validation library)

## Folder Structure

```
backend/
├── src/                  # application code (see docs/architecture.md)
├── docs/                 # architecture, API, and database reference docs
│   ├── architecture.md
│   ├── api-guidelines.md
│   └── database.md
├── ai/                   # AI-assisted development workflow
│   ├── project-context.md      # start here
│   ├── coding-standards.md
│   ├── implementation-plan.md  # ordered roadmap across all stories
│   ├── stories/                # one file per story, ready to hand to an AI/dev
│   └── completed/              # stories moved here once shipped
├── package.json
└── README.md
```

## Getting Started

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, RESEND_API_KEY, etc.
npm run dev
```

`GET /health` should return:

```json
{ "success": true, "message": "Server Running", "data": null }
```

## Development Workflow

This project is built story-by-story using the roadmap in
[ai/implementation-plan.md](ai/implementation-plan.md):

1. Read [ai/project-context.md](ai/project-context.md) and
   [ai/coding-standards.md](ai/coding-standards.md).
2. Implement the next story from [ai/stories/](ai/stories/), in order.
3. Verify against that story's acceptance criteria.
4. Move the finished story file into [ai/completed/](ai/completed/).

## Docs

- [Architecture](docs/architecture.md) — layering, folder structure, request flow
- [API Guidelines](docs/api-guidelines.md) — response envelope, status codes, conventions
- [Database](docs/database.md) — schema, relationships, indexing
