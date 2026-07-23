# Story 8 – Friend Requests

## Objective

Implement the friend request lifecycle.

## AI Prompt

```text
Implement

POST /friends/request

GET /friends/requests

POST /friends/accept

POST /friends/reject

DELETE /friends/cancel

Business Rules

- No duplicate requests
- Cannot friend self
- Accepted users become friends
```

## Acceptance Criteria

- A user cannot send a friend request to themselves
- A duplicate PENDING request between the same pair is rejected
- GET /friends/requests returns incoming (and/or outgoing, per implementation) requests
- Accepting a request marks it ACCEPTED and the two users become friends
- Rejecting a request marks it REJECTED
- Cancelling a request (by the sender) marks it CANCELLED
