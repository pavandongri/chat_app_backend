# Story 15 – Delete Message

## Objective

Allow a sender to permanently remove a message they sent.

## AI Prompt

```text
DELETE /messages/:id

Hard delete.

Only sender.
```

## Acceptance Criteria

- Only the original sender can delete a message
- The row is hard-deleted (no soft-delete flag)
- Deleting another user's message is rejected (403)
- Deleting a non-existent message returns 404
