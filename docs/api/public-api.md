# Public API

Base path: `/api/v1`

## Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

## Plans and billing
- `GET /plans`
- `GET /subscription`
- `POST /billing/checkout`
- `POST /billing/cancel`
- `POST /billing/webhook`

## Personas
- `GET /personas`
- `POST /personas`
- `GET /personas/:id`
- `PATCH /personas/:id`
- `DELETE /personas/:id`

## X integrations
- `GET /integrations/x/connect`
- `GET /integrations/x/callback`
- `GET /integrations/x/accounts`
- `PATCH /integrations/x/permissions`
- `POST /integrations/x/revoke`

## Content generation
- `POST /content/reply/generate`
- `POST /content/tweet/generate`
- `POST /content/tweet/intelligence`
- `POST /content/quote/generate`
- `POST /content/thread/generate`
- `POST /content/manual-reply-assist`
- `POST /content/grammar/correct`
- `POST /content/factcheck`

## Scoring and optimization
- `POST /scoring/reply`
- `POST /scoring/tweet`
- `POST /scoring/thread`
- `POST /optimization/reply`
- `POST /optimization/tweet`
- `POST /optimization/thread`
- `POST /optimization/loop`

## Trends and analytics
- `GET /trends`
- `GET /trends/opportunities`
- `POST /trends/generate-from-trend`
- `GET /analytics/dashboard`
- `GET /analytics/performance`
- `GET /analytics/learning`
- `GET /analytics/best-times`
- `GET /analytics/top-content`
- `GET /analytics/topic-hooks`

## Automation
- `GET /automation/rules`
- `POST /automation/rules`
- `GET /automation/rules/:id`
- `PATCH /automation/rules/:id`
- `DELETE /automation/rules/:id`
- `POST /automation/rules/:id/toggle`
- `GET /automation/runs`
- `GET /automation/services`

## Experiments and memory
- `POST /experiments`
- `GET /experiments`
- `GET /experiments/:id`
- `POST /experiments/:id/variants`
- `POST /experiments/:id/start`
- `POST /experiments/:id/stop`
- `GET /experiments/:id/results`
- `GET /memory`
- `POST /memory/summarize`
- `GET /memory/learning-profile`
- `GET /memory/topic-hooks`

## Admin
- `GET /admin/usage`
- `GET /admin/safety-events`
- `GET /admin/audit`
- `GET /admin/changelog`
