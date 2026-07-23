# Story 12 – Fetch Messages

## Objective

Let a user retrieve their conversation history with a friend.

## AI Prompt

```text
Implement

GET /messages/:friendId

Chronological order.

Pagination support.

When receiver fetches:

SENT -> DELIVERED
```

## Acceptance Criteria

- Returns messages between the authenticated user and :friendId in chronological order
- Supports page/limit pagination (see api-guidelines.md)
- When the receiver fetches, any of their SENT messages transition to DELIVERED
- Fetching a conversation with a non-friend is rejected
