# Story 13 – Seen Status

## Objective

Mark messages as read when the recipient opens the chat.

## AI Prompt

```text
When chat opens,

update unread messages to SEEN.
```

## Acceptance Criteria

- Opening a chat with a friend marks all of that friend's DELIVERED (and SENT) messages to the authenticated user as SEEN
- Messages already SEEN are unaffected
- Only the recipient can trigger this transition for their own incoming messages
