# Module Map

## API modules
- `auth` — login, refresh, logout, session state
- `billing` — checkout, webhook, cancellation
- `entitlements` — plan feature resolution
- `replies` — reply generation, scoring, optimization, loop orchestration
- `tweets` — tweet and quote tweet generation
- `threads` — thread generation and quotas
- `persona` — persona CRUD and defaults
- `trend-radar` — trend opportunities and angle generation
- `analytics` — dashboard and performance summaries
- `automation` — rules, runs, toggles
- `ai-memory` — memory retrieval and summarization
- `experiments` — A/B tests and result snapshots
- `integrations/x` — account connection and permission state

## Shared packages
- `entitlements` — central plan truth
- `types` — reusable domain interfaces
- `prompts` — prompt files and registry
- `prompt-schemas` — structured AI IO contracts
- `ai-core` — model routing and orchestration policy
- `ai-memory` — memory storage abstractions and summarizers
- `database` — normalized schema map
