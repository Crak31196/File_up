# Backend Architecture

## Main API modules
- auth
- users
- billing
- subscriptions
- entitlements
- replies
- tweets
- threads
- personas
- scoring
- optimization
- trend-radar
- analytics
- automation
- ai-memory
- experiments
- integrations/x
- admin

## Recommended request flow
1. authenticate user
2. resolve plan limits and permissions
3. validate request with zod
4. construct normalized task context
5. route to the right model tier
6. score and optimize if required
7. record usage, metrics, and memory entries
8. return structured JSON

## Job workers
- trend ingestion
- analytics snapshots
- automation execution
- memory summarization
- experiment result aggregation
- image rendering
