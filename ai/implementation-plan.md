# Implementation Plan — Phase 1

Ordered roadmap. Each row links to its full story file in `ai/stories/`.
Work top to bottom — later stories assume earlier ones are done (e.g.
messaging assumes auth + friends exist).

| # | Story | File | Depends On |
| - | ----- | ---- | ---------- |
| 1 | Backend Project Foundation | [001-project-foundation.md](stories/001-project-foundation.md) | — |
| 2 | Database Schema | [002-database-schema.md](stories/002-database-schema.md) | 1 |
| 3 | Signup + Email OTP | [003-signup-email-otp.md](stories/003-signup-email-otp.md) | 2 |
| 4 | Login & JWT | [004-login-jwt.md](stories/004-login-jwt.md) | 3 |
| 5 | Forgot Password | [005-forgot-password.md](stories/005-forgot-password.md) | 3, 4 |
| 6 | Profile Module | [006-profile-module.md](stories/006-profile-module.md) | 4 |
| 7 | Search Users | [007-search-friends.md](stories/007-search-friends.md) | 4 |
| 8 | Friend Requests | [008-friend-requests.md](stories/008-friend-requests.md) | 4, 7 |
| 9 | Friend List | [009-friend-list.md](stories/009-friend-list.md) | 8 |
| 10 | Online Status | [010-online-status.md](stories/010-online-status.md) | 4 |
| 11 | Send Message | [011-send-message.md](stories/011-send-message.md) | 9 |
| 12 | Fetch Messages | [012-fetch-messages.md](stories/012-fetch-messages.md) | 11 |
| 13 | Seen Status | [013-seen-status.md](stories/013-seen-status.md) | 12 |
| 14 | Edit Message | [014-edit-message.md](stories/014-edit-message.md) | 11 |
| 15 | Delete Message | [015-delete-message.md](stories/015-delete-message.md) | 11 |
| 16 | Production Cleanup | [016-production-cleanup.md](stories/016-production-cleanup.md) | all |
| 17 | Conversations List (Unread Count) | [017-conversations-unread-count.md](stories/017-conversations-unread-count.md) | 12, 13 |

## Implementation Plan — Phase 2 (Real-Time)

Phase 1 is complete. Phase 2 adds a WebSocket layer alongside the REST API
— see [project-context.md](project-context.md) for how this changes (and
doesn't change) the domain rules.

| #  | Story | File | Depends On |
| -- | ----- | ---- | ---------- |
| 18 | Real-Time Transport (WebSockets) | [018-realtime-websockets.md](completed/018-realtime-websockets.md) | 10, 11, 12, 13, 14, 15 |

## Implementation Plan — Phase 3 (Push Notifications)

Phase 2 is complete. Phase 3 adds Firebase Cloud Messaging push
notifications for a receiver with no open socket, alongside the existing
REST + WebSocket layers — see [project-context.md](project-context.md) for
how this changes (and doesn't change) the domain rules.

| #  | Story | File | Depends On |
| -- | ----- | ---- | ---------- |
| 19 | Push Notifications (FCM) | [019-push-notifications.md](completed/019-push-notifications.md) | 11, 18 |

## Workflow

1. Pick the next unstarted story (top to bottom, respecting dependencies).
2. Read [project-context.md](project-context.md) and
   [coding-standards.md](coding-standards.md) if starting a fresh session.
3. Hand the story's AI Prompt to the assistant implementing it, or
   implement it directly following that spec.
4. Verify against the story's Acceptance Criteria.
5. Move the story file from `ai/stories/` to `ai/completed/` once merged.
6. Update the checkbox below.

## Status

- [x] 1 — Backend Project Foundation
- [x] 2 — Database Schema
- [x] 3 — Signup + Email OTP
- [x] 4 — Login & JWT
- [x] 5 — Forgot Password
- [x] 6 — Profile Module
- [x] 7 — Search Users
- [x] 8 — Friend Requests
- [x] 9 — Friend List
- [x] 10 — Online Status
- [x] 11 — Send Message
- [x] 12 — Fetch Messages
- [x] 13 — Seen Status
- [x] 14 — Edit Message
- [x] 15 — Delete Message
- [x] 16 — Production Cleanup
- [x] 17 — Conversations List (Unread Count)

### Phase 2 (Real-Time)

- [x] 18 — Real-Time Transport (WebSockets)

### Phase 3 (Push Notifications)

- [x] 19 — Push Notifications (FCM)
