# Queue Processing

## Queue categories
- `generation` — content generation and scoring fan-out
- `analytics` — snapshot collection and report refresh
- `automation` — scheduled posts and rule execution
- `trends` — trend refresh, fit scoring, angle generation
- `memory` — performance summarization and changelog memory
- `images` — visual generation for Diamond workflows

## Reliability requirements
- jobs must be idempotent
- retries need exponential backoff
- poison messages must dead-letter
- automation jobs must re-check permissions and safety score before acting
