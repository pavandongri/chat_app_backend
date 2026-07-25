# Story 17 – Conversations List (Unread Count)

## Objective

Expose per-friend conversation summaries (last message + unread count) so
the frontend chat list can show real data instead of a client-side mock.

## AI Prompt

```text
Add GET /api/messages (list mode, no :friendId) returning one entry per
friend the current user has exchanged at least one message with:

- friendId
- lastMessage (the most recent message row between the two users, same
  shape as the rest of this module: id, senderId, receiverId, message,
  status, editedAt, createdAt)
- unreadCount (messages sent by that friend to the current user with
  status SENT or DELIVERED — i.e. not yet SEEN)

No side effects — this must never mark anything as seen, unlike
GET /messages/:friendId.

Bump the default limit for GET /messages/:friendId from 20 to 50 (still
overridable via ?limit=).
```

## Acceptance Criteria

- `GET /api/messages` (authenticated) returns an array, one entry per
  friend with at least one exchanged message, each with `friendId`,
  `lastMessage`, and `unreadCount`
- `unreadCount` reflects messages sent *to* the current user by that
  friend with status `SENT` or `DELIVERED` (not yet `SEEN`)
- Calling this endpoint never changes any message's status (unlike
  `GET /messages/:friendId`, which marks messages seen as a side effect)
- `GET /messages/:friendId` defaults to `limit=50` when the query param is
  omitted (previously 20); an explicit `?limit=` still overrides it
- The query is backed by the existing `messages_conversation_idx` /
  `messages_status_idx` indexes — no new index needed
- No existing route's behavior changes (`GET /friends`,
  `GET /messages/:friendId`, etc. are unaffected)