# Abuse Prevention

## Required checks
- spam repetition detection
- duplicate phrasing detection
- toxicity scoring
- targeted harassment checks
- suspicious automation velocity detection
- rate limiting per plan, user, and IP
- content cooling-off windows when risk spikes

## Automation safety score
All automation-capable accounts should maintain an `account_safety_score`.
Automation should be blocked or downgraded if the score falls below policy thresholds.

## Fact safety
Factcheck mode must classify claims as:
- supported
- unsupported
- uncertain
- likely_false
