# CLAUDE

Claude should treat this file as the project-level adapter and use `AGENTS.md` as the canonical instruction source.

## Priority order
1. Follow `AGENTS.md` for engineering behavior, constraints, and validation.
2. Use `docs/` for domain truth (API, architecture, security, database, PRD).
3. Use `.claude/commands/*.md` as task launch templates.

## Quick boot sequence
1. `pnpm install`
2. `pnpm local:doctor`
3. `pnpm local:verify:fast`

## Command templates
- `/bootstrap` -> `.claude/commands/bootstrap.md`
- `/test` -> `.claude/commands/test.md`
- `/review` -> `.claude/commands/review.md`
- `/deploy` -> `.claude/commands/deploy.md`

## Important local defaults
- API: `http://localhost:4010`
- Web: `http://localhost:3020`
- Protected local API requests should include `x-user-id: user_dev`.
