# Security Architecture

## Non-negotiable controls
- OAuth-based provider integration only
- encrypted tokens at rest
- hashed refresh tokens
- signed webhook verification
- strict input validation and schema enforcement
- role and ownership checks on every entity read/write
- IP, user, and plan-aware rate limits
- audit logs for posting, automation, billing, and admin actions
- automation kill switch
- prompt injection mitigations

## Trust layer inputs
- duplicate phrasing risk
- toxicity risk
- spam velocity
- target harassment signals
- unsupported-fact risk
- automation frequency
- account safety score
