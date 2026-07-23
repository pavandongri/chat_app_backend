# Story 11 – Send Message

## Objective

Allow friends to send each other text messages.

## AI Prompt

```text
Implement

POST /messages

Text only.

Status = SENT.

Only friends can message.
```

## Acceptance Criteria

- A message is created with status SENT
- Sending to a non-friend is rejected (403)
- Sending an empty message is rejected (400)
- Only the authenticated sender can be recorded as sender_id
