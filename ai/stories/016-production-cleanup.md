# Story 16 – Production Cleanup

## Objective

Final hardening pass across the whole codebase before calling Phase 1 done.

## AI Prompt

```text
Perform a production-readiness pass across the whole backend:

- Consistent error handling
- Repository cleanup
- Service cleanup
- Remove duplicate code
- Environment configs
- Security headers
- Rate limiting for auth endpoints
- SQL optimization
- Final project review
```

## Acceptance Criteria

- Every controller uses the shared async-handler + error-handler path (no ad-hoc try/catch)
- No duplicated logic between services/repositories across modules
- Environment configs reviewed for dev/prod parity (no hardcoded secrets/URLs)
- Security headers enabled (e.g. helmet) on all responses
- Rate limiting applied to /api/auth/* routes
- Indexes/queries reviewed for the access patterns used by Stories 7–13
- No dead code, TODOs, or commented-out blocks remain in src/
