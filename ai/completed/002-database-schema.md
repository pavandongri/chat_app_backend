# Story 2 – Database Schema

## Objective

Design all database tables required for the MVP before implementing
features.

## AI Prompt

```text
Design PostgreSQL schema using Drizzle ORM.

Create tables:

users
friend_requests
messages

users

- id
- username (unique)
- name
- gender
- email (unique)
- password_hash
- avatar_url
- is_email_verified
- last_seen
- created_at
- updated_at

friend_requests

- id
- sender_id
- receiver_id
- status
(PENDING, ACCEPTED, REJECTED, CANCELLED)
- created_at
- updated_at

messages

- id
- sender_id
- receiver_id
- message
- status
(SENT, DELIVERED, SEEN)
- edited_at nullable
- created_at
- updated_at

Create all foreign keys.

Create indexes on:

email
username
sender_id
receiver_id
status

Generate Drizzle migrations.
```

## Acceptance Criteria

- Schema finalized
- FK constraints
- Indexes
- Migration succeeds

## Notes

- See [../../docs/database.md](../../docs/database.md) for the full column
  reference, including the `otp_verifications` table introduced in
  Story 3, which builds on this schema.
