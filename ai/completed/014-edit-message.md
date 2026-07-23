# Story 14 – Edit Message

## Objective

Allow a sender to edit a message they sent.

## AI Prompt

```text
PUT /messages/:id

Only sender.

No edit history.

Update edited_at.
```

## Acceptance Criteria

- Only the original sender can edit a message
- The message content is overwritten in place (no history table/rows)
- edited_at is set to the current time on successful edit
- Editing another user's message is rejected (403)
- Editing a non-existent message returns 404
