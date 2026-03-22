# System Architecture

## Monorepo shape
```txt
replyforgeai/
  apps/
    extension/
    web/
    api/
    jobs/
    admin/
  packages/
    entitlements/
    types/
    prompts/
    prompt-schemas/
    ai-core/
    ai-memory/
    analytics/
    database/
    auth/
    billing/
    security/
    logger/
  infra/
  docs/
```

## High-level runtime architecture
- the extension collects visible context from the active X page after explicit user action
- the API validates input, checks entitlements, builds AI context, and routes the task
- queues handle long-running jobs like trend refresh, analytics snapshots, automation, and image generation
- analytics and memory summarize results back into reusable signals

## Key rules
- prompts and business logic remain server-side
- posting and automation permissions are explicit and revocable
- plan checks happen before expensive AI calls
- background jobs must be idempotent
- all user-visible automation requires logs and safety controls
