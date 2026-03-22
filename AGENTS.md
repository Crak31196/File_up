# ReplyForgeAI Agent Operating Guide

This file is the canonical, cross-platform agent guide for Codex, Claude, Replit, and Lovable.

## Product mission
ReplyForgeAI helps creators generate, score, and optimize high-quality X replies, with optional automation and pricing tiers.

## Repo structure (high signal)
- apps/api: backend HTTP API (TypeScript)
- apps/web: Next.js frontend
- packages/*: shared libraries (ai-core, prompts, entitlements, types, etc.)
- docs/*: architecture, API, PRD, security, changelog, database
- scripts/setup: local infra and verification scripts
- scripts/deploy: image build scripts

## Canonical docs
- docs/api/public-api.md
- docs/database/normalized-schema.md
- docs/prd/pricing-and-entitlements.md
- docs/architecture/system-architecture.md
- docs/security/threat-model.md

## Local runbook
- Install dependencies: pnpm install
- Fast local verify: pnpm local:verify:fast
- Full local verify: pnpm local:verify:full
- Start dev stack: pnpm local:dev
- API typecheck: pnpm --filter @replyforgeai/api typecheck
- Web typecheck: pnpm --filter @replyforgeai/web typecheck

## Engineering guardrails
- Prefer small, reversible changes.
- Keep docs in docs/ as source of truth.
- For protected API calls in local flows, send x-user-id: user_dev.
- Use scripts/setup/local-doctor.sh before long verification runs.
- Preserve existing architecture unless explicitly asked to redesign.

## UI/UX bar
- Avoid generic default UI.
- Keep strong typography, intentional color direction, responsive layout, and meaningful motion.
- Keep pages consistent across generate, score, optimize, and pricing.

## Output expectations for any agent
- State what changed.
- Include file references.
- Include verification status and exact command(s) used.
- If blocked, provide the smallest reproducible blocker and next viable action.
