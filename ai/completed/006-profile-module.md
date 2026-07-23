# Story 6 – Profile Module

## Objective

Implement profile APIs.

## AI Prompt

```text
Implement

GET /profile

PUT /profile

Allow updating

- name
- gender
- avatar_url

Return default avatar when avatar_url is null.

Authenticated users only.
```

## Acceptance Criteria

- Authenticated user can fetch their own profile
- Authenticated user can update name, gender, avatar_url
- A default avatar URL is returned when avatar_url is null
- Unauthenticated requests are rejected
