# Story 3 – Signup + Email OTP

## Objective

Implement user registration with email verification.

## AI Prompt

```text
Implement Signup APIs.

POST /auth/signup

Input

username
name
gender
email
password

Requirements

- Validate required fields
- Username unique
- Email unique
- Hash password using bcrypt
- Save user
- Generate 6-digit OTP
- OTP validity: 5 minutes
- Store OTP securely in database (create otp_verifications table)
- Send email using Resend
- Return success response

POST /auth/verify-email

Input

email
otp

Requirements

- Validate OTP
- Check expiry
- Mark email verified
- Delete or invalidate OTP

Implement resend OTP endpoint with 60-second cooldown.

Use services and repositories.
```

## Acceptance Criteria

- Signup works
- OTP email sent
- Verify endpoint works
- Expired OTP rejected
