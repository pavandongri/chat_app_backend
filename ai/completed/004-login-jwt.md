# Story 4 – Login & JWT

## Objective

Implement authentication.

## AI Prompt

```text
Implement:

POST /auth/login

Input

email
password

Requirements

- Email verified users only
- Compare password using bcrypt
- Generate JWT
- Return token and user details

Implement auth middleware.

Protect private APIs.

Implement logout endpoint (client discards token).

Keep JWT expiry configurable.
```

## Acceptance Criteria

- Login works
- JWT generated
- Protected routes secured
