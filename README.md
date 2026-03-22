# ReplyForgeAI Monorepo

Backend-first X creator operating system with apps for web, extension, API, jobs, and admin.

## Included product surfaces
- web SaaS workspace for generation, analytics, hook library, automation, billing, and settings
- browser extension for manual AI replies, screenshots, and media tools
- backend APIs for content generation, topic hook intelligence, automation, analytics, memory, and billing
- jobs app for learning refresh, automation execution, and reporting

## Latest expansion highlights
- per-topic hook memory for domains like geopolitics, tech, defence, and news
- historical tweet analysis to learn strong hooks, keywords, and hashtags
- Platinum and Diamond own-profile engagement services for reply, like, and repost workflows
- extension-side manual reply assistant plus screenshot and media download tools
- full SaaS workspace that can be used without opening X directly

## Canonical sources
- `packages/entitlements/src/limits.ts` — pricing and feature access source of truth
- `packages/prompts/src/catalog.ts` — prompt family registry
- `docs/database/normalized-schema.md` — database map
- `docs/api/public-api.md` — external API overview
- `docs/prompts/replyforgeai-master-prompt.md` — master implementation brief

## Docs structure
- `docs/api` — public/internal/webhook API contracts
- `docs/architecture` — system and module architecture
- `docs/database` — schema and table mapping
- `docs/prd` — pricing, roadmap, product overview
- `docs/security` — threat model and safeguards
- `docs/prompts` — prompt docs and compatibility notes
- `docs/changelog` — implementation and reconciliation logs
- `docs/guides` — quickstart and operational references
- `docs/project` — project structure and migration planning docs
- `docs/research` — transcript and source research artifacts

## Multi-agent compatibility
- Canonical agent instructions: `AGENTS.md`
- Claude adapter: `CLAUDE.md`
- Replit adapter: `replit.md`
- Lovable adapter: `LOVABLE.md`
- Claude command templates: `.claude/commands/*.md`
- Canonical prompt: `docs/prompts/replyforgeai-master-prompt.md`
- Legacy redirect stub: `MEGA_PROJECT_PROMPT.md`

## Local infra and verification
- One-shot local verification fast mode (infra + API + web + smoke tests): `pnpm local:verify`
- Explicit fast mode: `pnpm local:verify:fast`
- Full mode (build images first, then fast verification): `pnpm local:verify:full`
- Preflight environment checks: `pnpm local:doctor` (or `pnpm local:doctor:full`)
- Start only core infra services (postgres + redis): `pnpm local:infra:up`
- Check infra status: `pnpm local:infra:ps`
- Stop core infra services: `pnpm local:infra:down`
- Run smoke tests against active local API/web: `pnpm local:smoke`

Supported compose runtimes for infra scripts, in fallback order:
- `docker compose`
- `docker-compose`
- `podman compose`

CI verification lanes:
- `CI` workflow on push/pull_request runs `pnpm local:verify:fast`.
- `Nightly Full Verify` workflow runs `pnpm local:verify:full` daily and can also be triggered manually.
