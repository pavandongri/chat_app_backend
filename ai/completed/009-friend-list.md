# Story 9 – Friend List

## Objective

Return the authenticated user's friend list with presence info.

## AI Prompt

```text
Implement

GET /friends

Return

- id
- name
- avatar
- online status
```

## Acceptance Criteria

- Returns only ACCEPTED friends of the authenticated user
- Each entry includes id, name, avatar, and online status
- Online status is computed from Story 10's last_seen logic
