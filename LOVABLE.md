# Lovable Context Pack

Use AGENTS.md as canonical engineering context.

## Product context
ReplyForgeAI is a creator OS for generating, scoring, and optimizing X replies with strong UX and reliable local workflows.

## UX direction
- Keep a premium but practical visual language.
- Preserve current design system from apps/web/src/app/globals.css.
- Ensure desktop + mobile quality on generate, score, optimize, and pricing screens.

## Integration contract
- API base URL: NEXT_PUBLIC_API_URL
- Local default: http://localhost:4010
- Protected local routes should use x-user-id header for test flows.

## Validation requirement
Before finalizing changes, run:
- pnpm --filter @replyforgeai/web typecheck
- pnpm local:verify:fast
