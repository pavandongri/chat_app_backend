# Story 10 – Online Status

## Objective

Track presence without WebSockets, via a client-driven heartbeat.

## AI Prompt

```text
Implement heartbeat API.

POST /users/heartbeat

Update last_seen.

Online if last_seen within last 60 seconds.
```

## Acceptance Criteria

- Authenticated call to POST /users/heartbeat updates the user's last_seen to now
- Any consumer (e.g. friend list, profile) treats a user as online only if last_seen is within the last 60 seconds
- Unauthenticated requests are rejected
