# Story 7 – Search Users

## Objective

Let an authenticated user search for other users to add as friends.

## AI Prompt

```text
Implement:

GET /users/search?name=

Rules

- Search by name
- Exclude self
- Exclude existing friends
- Exclude pending outgoing requests
```

## Acceptance Criteria

- Searching by (partial) name returns matching users
- The requesting user never appears in their own results
- Existing friends are excluded from results
- Users with a pending outgoing friend request from the requester are excluded
