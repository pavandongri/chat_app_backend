# Story 5 – Forgot Password

## Objective

Password reset using OTP.

## AI Prompt

```text
Implement

POST /auth/forgot-password

POST /auth/verify-reset-otp

POST /auth/reset-password

Reuse OTP infrastructure.

Requirements

- OTP valid for 5 minutes
- New password hashed
- Old OTP invalidated
```

## Acceptance Criteria

- Password reset flow complete
