# Story 1 – Backend Project Foundation

## Objective

Create a production-ready backend foundation that every future story will
build upon.

## AI Prompt

```text
You are a senior Node.js backend engineer.

Build the initial backend for a production-grade chat application.

Use:

- Node.js
- Express.js
- PostgreSQL
- Drizzle ORM
- dotenv
- JWT
- bcrypt
- Resend (not implemented yet)
- MVC + Service + Repository architecture

Folder structure:

src/
    config/
    db/
        schema/
        migrations/
    modules/
    middleware/
    services/
    repositories/
    utils/
    routes/
    types/
    constants/

Requirements

1. Configure Express.

2. Configure environment loading.

3. Configure PostgreSQL connection.

4. Configure Drizzle ORM.

5. Health API

GET /health

returns

{
    success:true,
    message:"Server Running"
}

6. Global Error Handler.

7. Central API Response format

{
    success,
    message,
    data
}

8. Logging middleware.

9. 404 middleware.

10. npm scripts

dev
build
start

11. Separate configuration files.

12. Clean architecture.

Do not implement authentication yet.

Deliver complete working project.
```

## Acceptance Criteria

- Project runs
- Database connects
- Drizzle configured
- Folder structure ready
- Health endpoint works
