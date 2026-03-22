# Threat Model

## Main risks
- prompt injection from user-supplied or platform-sourced text
- over-automation causing account health issues
- token leakage
- quota bypass attempts
- spammy or abusive content generation
- billing webhook forgery
- stale permission state on connected accounts

## Mitigations
- strict schema validation
- instructions separated from untrusted content
- server-side entitlement enforcement
- audit logging
- permission re-checks before background execution
- signed webhook verification
