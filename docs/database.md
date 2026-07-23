# Database

PostgreSQL, managed through Drizzle ORM. Schema lives in `src/db/schema`,
migrations are generated into `src/db/migrations`.

## Tables

### `users`

| Column             | Type      | Notes                          |
| ------------------ | --------- | ------------------------------- |
| id                 | uuid / pk | primary key                     |
| username           | text      | unique, indexed                 |
| name               | text      |                                  |
| gender             | text      |                                  |
| email              | text      | unique, indexed                 |
| password_hash      | text      | bcrypt hash                     |
| avatar_url         | text      | nullable                        |
| is_email_verified  | boolean   | default false                   |
| last_seen          | timestamp | nullable, used for online status |
| created_at         | timestamp | default now()                   |
| updated_at         | timestamp | default now(), on update now()  |

### `otp_verifications`

Introduced in Story 3 to back signup verification, resend, and password
reset.

| Column      | Type      | Notes                                      |
| ----------- | --------- | -------------------------------------------- |
| id          | uuid / pk |                                              |
| user_id     | uuid, fk → users.id |                                    |
| otp_hash    | text      | store a hash of the OTP, not the raw value  |
| purpose     | text      | `EMAIL_VERIFICATION` \| `PASSWORD_RESET`     |
| expires_at  | timestamp | now() + 5 minutes                            |
| consumed_at | timestamp | nullable, set once used                      |
| created_at  | timestamp | default now()                                |

Indexed on `user_id`, `purpose`.

### `friend_requests`

| Column       | Type      | Notes                                        |
| ------------ | --------- | ---------------------------------------------- |
| id           | uuid / pk |                                                |
| sender_id    | uuid, fk → users.id |                                       |
| receiver_id  | uuid, fk → users.id |                                       |
| status       | text      | `PENDING` \| `ACCEPTED` \| `REJECTED` \| `CANCELLED` |
| created_at   | timestamp | default now()                                  |
| updated_at   | timestamp | default now(), on update now()                 |

Indexed on `sender_id`, `receiver_id`, `status`. A partial unique index on
`(sender_id, receiver_id)` where `status = 'PENDING'` prevents duplicate
pending requests between the same pair.

### `messages`

| Column       | Type      | Notes                                    |
| ------------ | --------- | ------------------------------------------ |
| id           | uuid / pk |                                            |
| sender_id    | uuid, fk → users.id |                                   |
| receiver_id  | uuid, fk → users.id |                                   |
| message      | text      |                                            |
| status       | text      | `SENT` \| `DELIVERED` \| `SEEN`            |
| edited_at    | timestamp | nullable                                   |
| created_at   | timestamp | default now()                              |
| updated_at   | timestamp | default now(), on update now()             |

Indexed on `sender_id`, `receiver_id`, `status`. A composite index on
`(sender_id, receiver_id, created_at)` supports efficient conversation
pagination.

## Relationships

```
users 1---* friend_requests (as sender)
users 1---* friend_requests (as receiver)
users 1---* messages (as sender)
users 1---* messages (as receiver)
users 1---* otp_verifications
```

All foreign keys use `ON DELETE CASCADE` unless a story specifies
otherwise, since this is a chat app without soft-deletes on `users`.

## Timestamps

All `timestamp` columns are `timestamptz` (`timestamp("col", { withTimezone: true })`
in Drizzle) — never bare `timestamp`. The Postgres server here runs outside
UTC; a bare `timestamp` column silently discards the offset, so values read
back through `pg`/Drizzle are misinterpreted as UTC and any expiry/interval
comparison done in application code (e.g. OTP expiry) comes out wrong.

## Migrations

Generated via `drizzle-kit generate` and applied via `drizzle-kit migrate`
(or the project's configured migrate script). Never hand-edit a generated
migration that has already been applied to a shared environment — create a
new migration instead.
